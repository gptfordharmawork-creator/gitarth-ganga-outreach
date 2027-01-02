// Cloud sync of a signed-in reader's own research: conversations, research notes, bookmarks, what was read.
// v44.75 (2 Jan 2027), written anew. What was wrong before:
//  - it wrote columns that supabase/schema.sql does not have (question, answer, body, href ...), so the database refused every row;
//  - a row was found by an id the BROWSER chose ("read-1.5", "ask-0"): two readers with the same id wrote over each other;
//  - a conversation came back without its answers, and a set of notes as plain text.
// Now:
//  - every row's id begins with the reader's own account id, put there by the server. A reader cannot name a row of somebody else;
//  - what the browser holds is kept whole (the conversation or the paper as an object in the jsonb column) and comes back whole;
//  - only the columns of supabase/schema.sql are written. No change of the database is needed;
//  - a reader can take a row of their own away (DELETE), so that a conversation deleted on the device does not come back.
// NEVER accepts usage_daily, accessRole, clientId, plan or planTier from the browser.
import { sameSite, writeLimit, apiError } from "./_util.js";
import { requireAuth } from "./_auth.js";
import { dbConfigured, dbGet, dbList, dbUpsertMany, dbDelete } from "./_db.js";

const MAX_SYNC_BYTES = 1500 * 1024;   // one request
const MAX_ITEM_BYTES = 600 * 1024;    // one conversation or one paper
const MAX_ITEMS_PER_SLICE = 60;
const MAX_REPLY_BYTES = 3500 * 1024;  // a reply stays under the platform's limit; the newest come first
const SLICES = ["conversations", "notes_papers", "bookmarks", "read_log"];
const ID_RE = /^[A-Za-z0-9._:-]{1,80}$/;

const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const todayKey = () => new Date().toISOString().slice(0, 10);
const isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
const iso = (v, now) => { const t = typeof v === "number" ? v : Date.parse(String(v || "")); return Number.isFinite(t) && t > 0 && t < Date.now() + 86400000 ? new Date(t).toISOString() : now; };
const sizeOf = x => { try { return Buffer.byteLength(JSON.stringify(x), "utf8"); } catch (e) { return Infinity; } };

async function readJson(req, cap = MAX_SYNC_BYTES) {
  if (req.body && typeof req.body === "object") {
    if (sizeOf(req.body) > cap) throw new Error("too-large");
    return req.body;
  }
  if (typeof req.body === "string") {
    if (Buffer.byteLength(req.body, "utf8") > cap) throw new Error("too-large");
    return JSON.parse(req.body || "{}");
  }
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > cap) throw new Error("too-large");
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

function fail(res, status, code, message) {
  if (typeof apiError === "function") return apiError(res, status, code, message);
  res.status(status).json({ ok: false, error: { code, message } });
}

function queryParam(req, name) {
  try {
    if (req.query && req.query[name] != null) return String(req.query[name]);
    return new URL(req.url || "/", "http://localhost").searchParams.get(name) || "";
  } catch (e) { return ""; }
}

/* the id the reader's browser knows a thing by, made safe; "" when it has none */
function ownId(raw) {
  const s = text(raw, 80).replace(/[^A-Za-z0-9._:-]+/g, "-");
  return ID_RE.test(s) ? s : "";
}
/* the row's id in the database: the account first. Only the server builds it. */
const rowId = (uid, id) => uid + "." + id;
const ownIdOf = (uid, stored) => String(stored || "").startsWith(uid + ".") ? String(stored).slice(uid.length + 1) : "";

/* one thing of the browser -> one row with the columns of supabase/schema.sql, or a reason why not */
function toRow(slice, item, uid, clientId, now) {
  if (!isObj(item)) return { skip: "not-an-object" };

  if (slice === "conversations") {
    const id = ownId(item.id), conv = item.conv;
    if (!id) return { skip: "no-id" };
    if (!isObj(conv) || !Array.isArray(conv.msgs)) return { skip: "no-conversation" };
    if (sizeOf(conv) > MAX_ITEM_BYTES) return { skip: "too-large" };
    return { row: { id: rowId(uid, id), uid, clientId, product: text(item.product, 60), title: text(item.title, 300),
      messages: { ggv: 2, store: item.store === "chats" ? "chats" : "asks", conv }, updatedAt: iso(item.updatedAt, now) } };
  }

  if (slice === "notes_papers") {
    const id = ownId(item.id), paper = item.paper;
    if (!id) return { skip: "no-id" };
    if (!isObj(paper)) return { skip: "no-paper" };
    if (sizeOf(paper) > MAX_ITEM_BYTES) return { skip: "too-large" };
    return { row: { id: rowId(uid, id), uid, clientId, title: text(item.title || paper.title, 300), items: { ggv: 2, paper }, updatedAt: iso(item.updatedAt, now) } };
  }

  if (slice === "bookmarks") {
    const id = ownId(item.id);
    if (!id) return { skip: "no-id" };
    return { row: { id: rowId(uid, id), uid, clientId, subSubjectNo: text(item.subSubjectNo || item.ref || item.no, 40), granth: text(item.granth, 300),
      snippet: text(item.snippet || item.text, 1000), tags: Array.isArray(item.tags) ? item.tags.slice(0, 20).map(t => text(t, 40)) : [], updatedAt: iso(item.updatedAt, now) } };
  }

  // read_log: one row for each sub-subject that was read
  const no = text(item.subSubjectNo || item.ref || item.no, 40), id = ownId("read-" + no);
  if (!no || !id) return { skip: "no-sub-subject" };
  return { row: { id: rowId(uid, id), uid, clientId, subSubjectNo: no, lastReadAt: iso(item.at || item.lastReadAt, now), updatedAt: now } };
}

/* one row -> what the browser gets back; null for a row of the time before v44.75 (it never held a whole conversation) */
function fromRow(slice, row, uid) {
  const id = ownIdOf(uid, row.id);
  if (!id) return null;
  if (slice === "conversations") {
    const m = row.messages;
    if (!isObj(m) || m.ggv !== 2 || !isObj(m.conv)) return null;
    return { id, store: m.store === "chats" ? "chats" : "asks", title: row.title || "", product: row.product || "", updatedAt: row.updatedAt, conv: m.conv };
  }
  if (slice === "notes_papers") {
    const it = row.items;
    if (!isObj(it) || it.ggv !== 2 || !isObj(it.paper)) return null;
    return { id, title: row.title || "", updatedAt: row.updatedAt, paper: it.paper };
  }
  if (slice === "bookmarks") return { id, subSubjectNo: row.subSubjectNo || "", granth: row.granth || "", snippet: row.snippet || "", tags: Array.isArray(row.tags) ? row.tags : [], updatedAt: row.updatedAt };
  return { id, ref: row.subSubjectNo || "", at: row.lastReadAt || row.updatedAt };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  const auth = await requireAuth(req, res, { allowGuest: false });
  if (!auth || auth.ok === false) return;

  if (!dbConfigured()) {
    return res.status(200).json({
      ok: false,
      code: "db-not-configured",
      dbConfigured: false,
      message: "Cloud sync requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server."
    });
  }

  const uid = auth.uid;
  const clientId = auth.homeClientId || auth.clientId || "public";   /* a reader's own research belongs to their own tenant, also while a super admin looks at another one */
  const today = todayKey();

  if (req.method === "GET") {
    try {
      const filters = [{ field: "uid", op: "==", value: uid }];
      const byNew = { field: "updatedAt", direction: "DESC" };
      const [convOut, notesOut, bmOut, readOut, usageOut] = await Promise.all([
        dbList("conversations", { filters, orderBy: byNew, limit: MAX_ITEMS_PER_SLICE }),
        dbList("notes_papers", { filters, orderBy: byNew, limit: MAX_ITEMS_PER_SLICE }),
        dbList("bookmarks", { filters, orderBy: byNew, limit: 200 }),
        dbList("read_log", { filters, orderBy: { field: "lastReadAt", direction: "DESC" }, limit: 500 }),
        dbGet(`usage_daily/${uid}_${today}`)
      ]);
      const failed = [convOut, notesOut, bmOut, readOut].find(o => !o || o.ok === false);
      if (failed) return fail(res, 502, "sync-read-failed", "Could not load cloud data.");

      /* small things first, then papers, then conversations, newest first, as long as the reply has room */
      let room = MAX_REPLY_BYTES; const data = {};
      for (const [slice, out] of [["read_log", readOut], ["bookmarks", bmOut], ["notes_papers", notesOut], ["conversations", convOut]]) {
        data[slice] = [];
        for (const row of out.items || []) {
          const item = fromRow(slice, row, uid);
          if (!item) continue;
          const n = sizeOf(item);
          if (n > room) continue;
          room -= n; data[slice].push(item);
        }
      }
      data.usage_daily = usageOut && usageOut.ok && usageOut.data ? usageOut.data : { date: today, count: 0 };

      return res.status(200).json({ ok: true, dbConfigured: true, v: 2, uid, clientId, syncedAt: new Date().toISOString(), data });
    } catch (e) {
      return fail(res, 500, "sync-read-failed", "Could not load cloud data.");
    }
  }

  if (req.method === "POST") {
    const rl = writeLimit(req, "SYNC", uid);
    if (!rl.ok) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((rl.reset - Date.now()) / 1000))));
      return fail(res, 429, "rate-limit", "Too many sync requests. Please wait a moment.");
    }

    let body;
    try { body = await readJson(req, MAX_SYNC_BYTES); }
    catch (e) {
      const big = e && e.message === "too-large";
      return fail(res, big ? 413 : 400, big ? "payload-too-large" : "bad-request", big ? "Sync payload is too large." : "Invalid JSON");
    }
    if (!isObj(body)) return fail(res, 400, "bad-request", "Invalid JSON");

    const now = new Date().toISOString();
    const saved = {}, errors = [];
    let named = false;

    for (const slice of SLICES) {
      if (!Object.prototype.hasOwnProperty.call(body, slice)) continue;
      named = true;
      if (!Array.isArray(body[slice])) { errors.push(`${slice}: must be an array`); continue; }
      const rows = [], ids = new Set();
      for (const item of body[slice].slice(0, MAX_ITEMS_PER_SLICE * (slice === "read_log" ? 10 : 1))) {
        const r = toRow(slice, item, uid, clientId, now);
        if (!r.row) { errors.push(`${slice}: ${r.skip}`); continue; }
        if (ids.has(r.row.id)) continue;   /* the same thing twice in one request: the first stands */
        ids.add(r.row.id); rows.push(r.row);
      }
      const out = await dbUpsertMany(slice, rows);
      if (out && out.ok === false) { errors.push(`${slice}: ${out.code || "write-failed"}`); saved[slice] = 0; }
      else saved[slice] = rows.length;
    }

    if (!named) return fail(res, 400, "empty-sync", "No valid sync slices provided (conversations, notes_papers, bookmarks, read_log).");
    const wrote = Object.values(saved).some(n => n > 0), failedAll = errors.length && !wrote && errors.some(e => /db-error|write-failed/.test(e));
    if (failedAll) return res.status(502).json({ ok: false, error: { code: "sync-write-failed", message: "Could not save to the cloud." }, warnings: errors.slice(0, 10) });

    return res.status(200).json({ ok: true, dbConfigured: true, v: 2, syncedAt: now, saved, warnings: errors.length ? errors.slice(0, 10) : undefined });
  }

  /* DELETE /api/sync?slice=conversations&id=a1b2c3 : a row of the reader's own. The id is the browser's; the account is put before it here. */
  if (req.method === "DELETE") {
    const rl = writeLimit(req, "SYNC", uid);
    if (!rl.ok) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((rl.reset - Date.now()) / 1000))));
      return fail(res, 429, "rate-limit", "Too many sync requests. Please wait a moment.");
    }
    const slice = text(queryParam(req, "slice"), 24), id = ownId(queryParam(req, "id"));
    if (!SLICES.includes(slice) || !id) return fail(res, 400, "bad-request", "A slice and an id are required.");
    const out = await dbDelete(`${slice}/${rowId(uid, id)}`);
    if (out && out.ok === false) return fail(res, 502, "sync-delete-failed", "Could not delete from the cloud.");
    return res.status(200).json({ ok: true, deleted: true, slice, id });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
