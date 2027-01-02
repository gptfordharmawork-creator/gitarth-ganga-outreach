import { sameSite, MAX_BODY_BYTES, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbGet, dbUpdate, dbDelete, dbList, auditLog } from "../_db.js";

const VALID_TYPES = ["answer_report", "rating", "feedback", "contribution", "plan_event"];
const VALID_STATUSES = ["new", "reviewed", "resolved", "archived"];
const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > MAX_BODY_BYTES) throw new Error("too-large");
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
    const u = new URL(req.url || "/", "http://localhost");
    return u.searchParams.get(name) || "";
  } catch (e) { return ""; }
}

/* v44.75: a cell that begins with = + - @ would be run as a formula when the file is opened in a spreadsheet; a reader can type such a note.
   An apostrophe before it makes it text. */
function csvCell(v) {
  let s = String(v == null ? "" : v).replace(/\r?\n/g, " ");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  const auth = await requireAuth(req, res, { roles: ["super_admin", "client_admin"] });
  if (!auth || auth.ok === false) return;

  if (!dbConfigured()) {
    return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false, items: [] });
  }

  const isSuper = auth.accessRole === "super_admin";

  if (req.method === "GET") {
    const filters = [];
    if (isSuper) {
      const cid = text(queryParam(req, "clientId"), 64);
      if (cid) filters.push({ field: "clientId", op: "==", value: cid });
    } else {
      filters.push({ field: "clientId", op: "==", value: auth.clientId || "public" });
    }
    const typeFilter = text(queryParam(req, "type"), 40);
    const statusFilter = text(queryParam(req, "status"), 24);
    const ratingFilter = queryParam(req, "rating") ? +queryParam(req, "rating") : null;
    const qFilter = text(queryParam(req, "q"), 120).toLowerCase();
    const limit = Math.max(1, Math.min(500, Math.floor(+queryParam(req, "limit") || 200)));

    if (typeFilter && VALID_TYPES.includes(typeFilter)) filters.push({ field: "type", op: "==", value: typeFilter });
    if (statusFilter && VALID_STATUSES.includes(statusFilter)) filters.push({ field: "status", op: "==", value: statusFilter });

    const out = await dbList("reviews", { filters, orderBy: { field: "createdAt", direction: "DESC" }, limit });
    if (out && out.ok === false) return res.status(500).json(out);
    let items = Array.isArray(out) ? out : ((out && (out.items || out.data)) || []);
    if (ratingFilter !== null && Number.isFinite(ratingFilter)) items = items.filter(it => Number(it.rating) === ratingFilter);
    if (qFilter) {
      items = items.filter(it =>
        String(it.note || "").toLowerCase().includes(qFilter) ||
        String(it.question || "").toLowerCase().includes(qFilter) ||
        String(it.product || "").toLowerCase().includes(qFilter) ||
        String(it.userEmail || "").toLowerCase().includes(qFilter)
      );
    }

    if (queryParam(req, "format").toLowerCase() === "csv") {
      const headers = ["id", "createdAt", "type", "status", "rating", "verdict", "clientId", "userEmail", "product", "page", "question", "note"];
      const rows = [headers.join(",")];
      for (const it of items) {
        rows.push(headers.map(h => csvCell(it[h])).join(","));
      }
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="gg-reviews.csv"');
      return res.status(200).send(rows.join("\n"));
    }

    return res.status(200).json({ ok: true, items, total: items.length, dbConfigured: true });
  }

  if (req.method === "PATCH") {
    let body;
    try { body = await readJson(req); }
    catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", "Invalid JSON"); }

    const ids = Array.isArray(body.ids) ? body.ids.slice(0, 50).map(x => text(x, 120)).filter(Boolean)
      : (text(body.id || queryParam(req, "id"), 120) ? [text(body.id || queryParam(req, "id"), 120)] : []);
    if (!ids.length) return fail(res, 400, "missing-id", "Review id or ids[] required.");

    const now = new Date().toISOString();
    const statusVal = body.status != null ? text(body.status, 24) : null;
    if (statusVal && !VALID_STATUSES.includes(statusVal)) return fail(res, 400, "bad-status", "Invalid review status.");
    const noteText = body.adminNote || body.reply ? text(body.adminNote || body.reply, 2000) : "";

    const updatedIds = [];
    for (const id of ids) {
      const existingRes = await dbGet(`reviews/${id}`);
      const existing = existingRes && existingRes.ok ? existingRes.data : existingRes;
      if (!existing) continue;
      if (!isSuper && (existing.clientId || "public") !== (auth.clientId || "public")) continue;

      const patch = { updatedAt: now };
      if (statusVal) patch.status = statusVal;
      if (noteText) {
        const notes = Array.isArray(existing.adminNotes) ? existing.adminNotes.slice() : [];
        notes.push({ text: noteText, by: auth.uid, byEmail: auth.email || "", at: now });
        patch.adminNotes = notes;
      }
      const resUp = await dbUpdate(`reviews/${id}`, patch);
      if (!(resUp && resUp.ok === false)) {
        updatedIds.push(id);
        try { await auditLog(auth, "review.moderate", "reviews", id, { status: existing.status }, patch); } catch (e) {}
      }
    }

    return res.status(200).json({ ok: true, updatedIds, count: updatedIds.length });
  }

  if (req.method === "DELETE") {
    const id = text(queryParam(req, "id"), 120);
    if (!id) return fail(res, 400, "missing-id", "Review id is required.");

    const existingRes = await dbGet(`reviews/${id}`);
    const existing = existingRes && existingRes.ok ? existingRes.data : existingRes;
    if (!existing) return fail(res, 404, "not-found", "Review not found.");
    if (!isSuper && (existing.clientId || "public") !== (auth.clientId || "public")) {
      return fail(res, 403, "forbidden", "Cannot delete reviews outside your client account.");
    }

    const del = await dbDelete(`reviews/${id}`);
    if (del && del.ok === false) return res.status(500).json(del);
    try { await auditLog(auth, "review.delete", "reviews", id, existing, null); } catch (e) {}
    return res.status(200).json({ ok: true, id, deleted: true });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
