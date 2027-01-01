import { sameSite, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbList } from "../_db.js";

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

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return fail(res, 405, "method-not-allowed", "Method not allowed");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  const auth = await requireAuth(req, res, { roles: ["super_admin", "client_admin"] });
  if (!auth || auth.ok === false) return;

  if (!dbConfigured()) {
    return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false, items: [], logs: [] });
  }

  const isSuper = auth.accessRole === "super_admin";
  const filters = [];
  if (!isSuper) {
    filters.push({ field: "actor_client_id", op: "==", value: auth.clientId || "public" });
  } else {
    const cid = String(queryParam(req, "clientId") || "").trim();
    if (cid) filters.push({ field: "actor_client_id", op: "==", value: cid });
  }

  const limit = Math.max(1, Math.min(200, Math.floor(+queryParam(req, "limit") || 100)));
  const out = await dbList("admin_logs", { filters, orderBy: { field: "created_at", direction: "DESC" }, limit });
  if (out && out.ok === false) return res.status(500).json(out);
  const items = Array.isArray(out) ? out : ((out && (out.items || out.data)) || []);

  return res.status(200).json({ ok: true, items, logs: items, total: items.length, dbConfigured: true });
}
