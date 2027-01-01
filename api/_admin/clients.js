import { sameSite, MAX_BODY_BYTES, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbGet, dbSet, dbUpdate, dbDelete, dbList, auditLog } from "../_db.js";
import { PLANS } from "../_plans.js";

const VALID_STATUSES = ["active", "suspended", "trial"];
const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const slug = v => text(v, 64).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");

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
    if (!isSuper) {
      const ownRes = await dbGet(`clients/${auth.clientId || "public"}`);
      const own = ownRes && ownRes.ok ? ownRes.data : ownRes;
      return res.status(200).json({ ok: true, items: own ? [own] : [], total: own ? 1 : 0, dbConfigured: true });
    }
    const out = await dbList("clients", { limit: 200 });
    if (out && out.ok === false) return res.status(500).json(out);
    const items = Array.isArray(out) ? out : ((out && (out.items || out.data)) || []);
    return res.status(200).json({ ok: true, items, total: items.length, dbConfigured: true });
  }

  // Mutations are super_admin only
  if (!isSuper) return fail(res, 403, "forbidden", "Only super admins can manage client accounts.");

  let body = {};
  if (req.method !== "DELETE") {
    try { body = await readJson(req); }
    catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", "Invalid JSON"); }
  }

  const now = new Date().toISOString();

  if (req.method === "POST") {
    const id = slug(body.id || body.slug || body.name);
    const name = text(body.name, 140);
    if (!id || !name) return fail(res, 400, "missing-fields", "Client id and name are required.");

    const planId = Object.prototype.hasOwnProperty.call(PLANS, text(body.planId, 40)) ? text(body.planId, 40) : "institutional";
    const status = VALID_STATUSES.includes(text(body.status, 24)) ? text(body.status, 24) : "active";

    const doc = {
      id,
      name,
      planId,
      status,
      domain: text(body.domain, 120),
      contactEmail: text(body.contactEmail, 160),
      notes: text(body.notes, 1000),
      maxUsers: body.maxUsers != null && Number.isFinite(+body.maxUsers) ? Math.max(1, Math.floor(+body.maxUsers)) : 50,
      createdAt: now,
      updatedAt: now
    };
    const saved = await dbSet(`clients/${id}`, doc, true);
    if (saved && saved.ok === false) return res.status(500).json(saved);
    try { await auditLog(auth, "client.create", "clients", id, null, doc); } catch (e) {}
    return res.status(201).json({ ok: true, id, item: doc });
  }

  if (req.method === "PATCH") {
    const id = slug(body.id || queryParam(req, "id"));
    if (!id) return fail(res, 400, "missing-id", "Client id is required.");

    const existingRes = await dbGet(`clients/${id}`);
    const existing = existingRes && existingRes.ok ? existingRes.data : existingRes;
    if (!existing) return fail(res, 404, "not-found", "Client not found.");

    const patch = { updatedAt: now };
    if (body.name != null) patch.name = text(body.name, 140);
    if (body.domain != null) patch.domain = text(body.domain, 120);
    if (body.contactEmail != null) patch.contactEmail = text(body.contactEmail, 160);
    if (body.notes != null) patch.notes = text(body.notes, 1000);
    if (body.maxUsers != null && Number.isFinite(+body.maxUsers)) patch.maxUsers = Math.max(1, Math.floor(+body.maxUsers));
    if (body.planId != null) {
      const p = text(body.planId, 40);
      if (!Object.prototype.hasOwnProperty.call(PLANS, p)) return fail(res, 400, "bad-plan", "Unknown plan id.");
      patch.planId = p;
    }
    if (body.status != null) {
      const s = text(body.status, 24);
      if (!VALID_STATUSES.includes(s)) return fail(res, 400, "bad-status", "Invalid status.");
      patch.status = s;
    }

    const updated = await dbUpdate(`clients/${id}`, patch);
    if (updated && updated.ok === false) return res.status(500).json(updated);
    try { await auditLog(auth, "client.update", "clients", id, existing, patch); } catch (e) {}
    return res.status(200).json({ ok: true, id, updated: patch });
  }

  if (req.method === "DELETE") {
    const id = slug(queryParam(req, "id"));
    if (!id) return fail(res, 400, "missing-id", "Client id is required.");
    if (id === "public") return fail(res, 400, "protected", "The default public tenant cannot be deleted.");

    const existingRes = await dbGet(`clients/${id}`);
    const existing = existingRes && existingRes.ok ? existingRes.data : existingRes;
    if (!existing) return fail(res, 404, "not-found", "Client not found.");

    const del = await dbDelete(`clients/${id}`);
    if (del && del.ok === false) return res.status(500).json(del);
    try { await auditLog(auth, "client.delete", "clients", id, existing, null); } catch (e) {}
    return res.status(200).json({ ok: true, id, deleted: true });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
