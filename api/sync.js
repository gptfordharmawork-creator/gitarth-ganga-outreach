// Phase 4: Cloud sync for authenticated users' research data.
// Scoped strictly to verified auth.uid and auth.clientId.
// NEVER accepts client writes to usage_daily, accessRole, clientId, plan, or planTier.
import { sameSite, rateLimit, apiError } from "./_util.js";
import { requireAuth } from "./_auth.js";
import { dbConfigured, dbGet, dbSet, dbList } from "./_db.js";

const MAX_SYNC_BYTES = 500 * 1024; // 500 KB total payload cap
const MAX_ITEMS_PER_SLICE = 50;
const SLICES = ["conversations", "notes_papers", "bookmarks", "read_log"];
const SAFE_ID_RE = /^[A-Za-z0-9._:-]{1,120}$/;

const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const todayKey = () => new Date().toISOString().slice(0, 10);

async function readJson(req, cap = MAX_SYNC_BYTES) {
  if (req.body && typeof req.body === "object") {
    const raw = JSON.stringify(req.body);
    if (Buffer.byteLength(raw, "utf8") > cap) throw new Error("too-large");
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

function safeItemId(raw, fallbackPrefix, idx) {
  const s = text(raw, 120).replace(/[^A-Za-z0-9._:-]+/g, "-");
  return SAFE_ID_RE.test(s) ? s : `${fallbackPrefix}-${Date.now()}-${idx}`;
}

function sanitizeSliceItem(slice, item, uid, clientId, idx, now) {
  if (!item || typeof item !== "object") return null;
  const id = safeItemId(item.id || item.key, slice, idx);
  const base = {
    id,
    uid,
    clientId,
    updatedAt: text(item.updatedAt || item.at, 40) || now
  };

  if (slice === "conversations") {
    return {
      ...base,
      title: text(item.title || item.q || item.question, 300),
      product: text(item.product || item.in, 60),
      messages: Array.isArray(item.messages)
        ? item.messages.slice(-40).map(m => ({
            role: ["user", "assistant"].includes(m && m.role) ? m.role : "user",
            content: text(m && (m.content || m.text), 4000),
            at: text(m && m.at, 40) || now
          }))
        : [],
      question: text(item.question || item.q, 1500),
      answer: text(item.answer || item.a, 8000),
      createdAt: text(item.createdAt || item.at, 40) || now
    };
  }

  if (slice === "notes_papers") {
    return {
      ...base,
      title: text(item.title, 300),
      body: text(item.body || item.text || item.note, 10000),
      product: text(item.product, 60),
      refs: Array.isArray(item.refs) ? item.refs.slice(0, 30).map(r => text(r, 300)) : [],
      tags: Array.isArray(item.tags) ? item.tags.slice(0, 20).map(t => text(t, 40)) : [],
      createdAt: text(item.createdAt || item.at, 40) || now
    };
  }

  if (slice === "bookmarks") {
    return {
      ...base,
      title: text(item.title, 300),
      href: text(item.href || item.url, 500),
      ref: text(item.ref || item.loc, 300),
      snippet: text(item.snippet || item.text, 1000),
      product: text(item.product, 60),
      createdAt: text(item.createdAt || item.at, 40) || now
    };
  }

  // read_log
  return {
    ...base,
    title: text(item.title, 300),
    href: text(item.href || item.url || item.page, 500),
    ref: text(item.ref || item.loc, 300),
    product: text(item.product, 60),
    at: text(item.at || item.readAt, 40) || now
  };
}

function asItems(out) {
  if (Array.isArray(out)) return out;
  return (out && (out.items || out.data)) || [];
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
  const clientId = auth.clientId || "public";
  const today = todayKey();

  if (req.method === "GET") {
    try {
      const filters = [
        { field: "uid", op: "==", value: uid },
        { field: "clientId", op: "==", value: clientId }
      ];
      const [convOut, notesOut, bmOut, readOut, usageOut] = await Promise.all([
        dbList("conversations", { filters, orderBy: { field: "updatedAt", direction: "DESC" }, limit: 100 }),
        dbList("notes_papers", { filters, orderBy: { field: "updatedAt", direction: "DESC" }, limit: 100 }),
        dbList("bookmarks", { filters, orderBy: { field: "updatedAt", direction: "DESC" }, limit: 100 }),
        dbList("read_log", { filters, orderBy: { field: "at", direction: "DESC" }, limit: 100 }),
        dbGet(`usage_daily/${uid}_${today}`)
      ]);

      const usage = usageOut && usageOut.ok && usageOut.data ? usageOut.data : { date: today, questions: 0 };

      return res.status(200).json({
        ok: true,
        dbConfigured: true,
        uid,
        clientId,
        syncedAt: new Date().toISOString(),
        data: {
          conversations: asItems(convOut),
          notes_papers: asItems(notesOut),
          bookmarks: asItems(bmOut),
          read_log: asItems(readOut),
          usage_daily: usage
        }
      });
    } catch (e) {
      return fail(res, 500, "sync-read-failed", String((e && e.message) || "Could not load cloud data."));
    }
  }

  if (req.method === "POST") {
    const rl = rateLimit(req, { level: "min", attempt: 1 });
    if (!rl.ok) {
      res.setHeader("Retry-After", String(Math.ceil((rl.reset - Date.now()) / 1000)));
      return fail(res, 429, "rate-limit", "Too many sync requests. Please wait a moment.");
    }

    let body;
    try { body = await readJson(req, MAX_SYNC_BYTES); }
    catch (e) {
      return fail(
        res,
        e && e.message === "too-large" ? 413 : 400,
        e && e.message === "too-large" ? "payload-too-large" : "bad-request",
        e && e.message === "too-large" ? "Sync payload exceeds 500 KB limit." : "Invalid JSON"
      );
    }

    // Explicitly reject/ignore forbidden fields (usage_daily, accessRole, clientId, plan, planTier)
    const now = new Date().toISOString();
    const saved = {};
    const errors = [];

    for (const slice of SLICES) {
      if (!Object.prototype.hasOwnProperty.call(body, slice)) continue;
      if (!Array.isArray(body[slice])) {
        errors.push(`${slice}: must be an array`);
        continue;
      }
      const batch = body[slice].slice(0, MAX_ITEMS_PER_SLICE);
      let count = 0;
      for (let i = 0; i < batch.length; i++) {
        const doc = sanitizeSliceItem(slice, batch[i], uid, clientId, i, now);
        if (!doc) continue;
        try {
          const r = await dbSet(`${slice}/${doc.id}`, doc, true);
          if (r && r.ok === false) {
            errors.push(`${slice}/${doc.id}: ${r.code || "write-failed"}`);
          } else {
            count++;
          }
        } catch (e) {
          errors.push(`${slice}/${doc.id}: ${String((e && e.message) || e)}`);
        }
      }
      saved[slice] = count;
    }

    if (!Object.keys(saved).length && !errors.length) {
      return fail(res, 400, "empty-sync", "No valid sync slices provided (conversations, notes_papers, bookmarks, read_log).");
    }

    return res.status(200).json({
      ok: true,
      dbConfigured: true,
      syncedAt: now,
      saved,
      warnings: errors.length ? errors.slice(0, 10) : undefined
    });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
