import { sameSite, MAX_BODY_BYTES, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbGet, dbSet, dbUpdate, dbList, auditLog } from "../_db.js";
import { PLANS } from "../_plans.js";

const VALID_ROLES = ["super_admin", "client_admin", "member"];
const VALID_STATUSES = ["active", "suspended"];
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
    const roleFilter = text(queryParam(req, "accessRole"), 32);
    if (roleFilter && VALID_ROLES.includes(roleFilter)) filters.push({ field: "accessRole", op: "==", value: roleFilter });

    const out = await dbList("users", { filters, limit: Math.max(1, Math.min(500, Math.floor(+queryParam(req, "limit") || 200))) });
    if (out && out.ok === false) return res.status(500).json(out);
    const items = Array.isArray(out) ? out : ((out && (out.items || out.data)) || []);
    return res.status(200).json({ ok: true, items, total: items.length, dbConfigured: true });
  }

  let body;
  try { body = await readJson(req); }
  catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", "Invalid JSON"); }

  const now = new Date().toISOString();

  if (req.method === "POST") {
    const uid = text(body.uid || body.id, 128);
    const email = text(body.email, 160);
    if (!uid && !email) return fail(res, 400, "missing-fields", "User uid or email is required.");
    const docId = (uid || email.toLowerCase()).replace(/[^A-Za-z0-9._-]+/g, "_");
    if (!docId || docId.length > 128) return fail(res, 400, "bad-uid", "Invalid user id.");

    const requestedRole = text(body.accessRole, 32) || "member";
    if (!VALID_ROLES.includes(requestedRole)) return fail(res, 400, "bad-role", "Invalid accessRole.");
    if (!isSuper && requestedRole === "super_admin") {
      return fail(res, 403, "forbidden", "Client admins cannot create super admins.");
    }

    const clientId = isSuper ? (text(body.clientId, 64) || "public") : (auth.clientId || "public");
    const planId = Object.prototype.hasOwnProperty.call(PLANS, text(body.planId, 40)) ? text(body.planId, 40) : "free";

    const doc = {
      uid: docId,
      email,
      displayName: text(body.displayName, 120),
      inst: text(body.inst, 160),
      accessRole: requestedRole,
      clientId,
      planId,
      status: VALID_STATUSES.includes(text(body.status, 24)) ? text(body.status, 24) : "active",
      createdAt: now,
      updatedAt: now
    };
    const saved = await dbSet(`users/${docId}`, doc, true);
    if (saved && saved.ok === false) return res.status(500).json(saved);
    try { await auditLog(auth, "user.upsert", "users", docId, null, doc); } catch (e) {}
    return res.status(201).json({ ok: true, id: docId, item: doc });
  }

  if (req.method === "PATCH") {
    const uid = text(body.uid || body.id || queryParam(req, "uid"), 128);
    if (!uid || !/^[A-Za-z0-9._-]+$/.test(uid)) return fail(res, 400, "missing-uid", "Valid user uid is required.");

    const existingRes = await dbGet(`users/${uid}`);
    const existing = existingRes && existingRes.ok ? existingRes.data : existingRes;
    if (!existing) return fail(res, 404, "not-found", "User not found.");

    if (!isSuper && (existing.clientId || "public") !== (auth.clientId || "public")) {
      return fail(res, 403, "forbidden", "Cannot manage users outside your client account.");
    }

    const patch = { updatedAt: now };
    if (body.displayName != null) patch.displayName = text(body.displayName, 120);
    if (body.inst != null) patch.inst = text(body.inst, 160);
    if (body.status != null) {
      const s = text(body.status, 24);
      if (!VALID_STATUSES.includes(s)) return fail(res, 400, "bad-status", "Invalid status.");
      patch.status = s;
    }
    if (body.accessRole != null) {
      const r = text(body.accessRole, 32);
      if (!VALID_ROLES.includes(r)) return fail(res, 400, "bad-role", "Invalid accessRole.");
      if (!isSuper && (r === "super_admin" || existing.accessRole === "super_admin")) {
        return fail(res, 403, "forbidden", "Client admins cannot assign or alter super_admin role.");
      }
      patch.accessRole = r;
    }
    if (body.clientId != null) {
      if (!isSuper) return fail(res, 403, "forbidden", "Only super admins can reassign users between clients.");
      patch.clientId = text(body.clientId, 64) || "public";
    }
    if (body.planId != null) {
      if (!isSuper) return fail(res, 403, "forbidden", "Only super admins can override user plans.");
      const p = text(body.planId, 40);
      if (!Object.prototype.hasOwnProperty.call(PLANS, p)) return fail(res, 400, "bad-plan", "Unknown plan id.");
      patch.planId = p;
    }

    const updated = await dbUpdate(`users/${uid}`, patch);
    if (updated && updated.ok === false) return res.status(500).json(updated);
    try { await auditLog(auth, "user.update", "users", uid, existing, patch); } catch (e) {}
    return res.status(200).json({ ok: true, uid, updated: patch });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
