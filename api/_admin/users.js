import { sameSite, MAX_BODY_BYTES, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbGet, dbSet, dbUpdate, dbList, auditLog } from "../_db.js";
import { normalizePlanId, LEGACY_PLAN_ALIASES } from "../_plans.js";

const VALID_ROLES = ["super_admin", "client_admin", "member"];
const VALID_STATUSES = ["active", "suspended"];
const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;   /* a profile's id is the account's id at Supabase Auth */
/* what the admin page reads: the account id also as uid, the plan also as planId */
const forPage = u => u ? { ...u, uid: u.id, planId: u.planTier || "free" } : u;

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
    const items = (Array.isArray(out) ? out : ((out && (out.items || out.data)) || [])).map(forPage);
    return res.status(200).json({ ok: true, items, total: items.length, dbConfigured: true });
  }

  if (req.method !== "POST" && req.method !== "PATCH") return fail(res, 405, "method-not-allowed", "Method not allowed");

  let body;
  try { body = await readJson(req); }
  catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", "Invalid JSON"); }

  /* v44.75: POST and PATCH do the same, with the same checks. Before, POST wrote a profile over whatever stood there without looking:
     an admin of one client could take a user of another client into their own, or make a super admin a member. It also wrote
     columns the table does not have (uid, plan_id), so it never worked as meant. An account is made when a person signs up
     (Supabase Auth; the trigger handle_new_user makes the profile); here an existing one is changed. */
  const now = new Date().toISOString();
  const uid = text(body.uid || body.id || queryParam(req, "uid"), 128);
  if (!UUID_RE.test(uid)) return fail(res, 400, "missing-uid", "A valid user id is required. Accounts are created when a person signs up.");

  const existingRes = await dbGet(`users/${uid}`);
  if (existingRes && existingRes.ok === false) return res.status(500).json(existingRes);
  const existing = existingRes && existingRes.data;
  if (!existing) return fail(res, 404, "not-found", "User not found. Accounts are created when a person signs up.");

  if (!isSuper && (existing.clientId || "public") !== (auth.clientId || "public")) {
    return fail(res, 403, "forbidden", "Cannot manage users outside your client account.");
  }
  if (!isSuper && existing.accessRole === "super_admin") {
    return fail(res, 403, "forbidden", "Client admins cannot change a super admin.");
  }

  const patch = { updatedAt: now };
  if (body.displayName != null) patch.displayName = text(body.displayName, 120);
  if (body.inst != null) patch.inst = text(body.inst, 160);
  if (body.status != null) {
    let st = text(body.status, 24);
    if (st === "disabled") st = "suspended";   /* the word an older page sent */
    if (!VALID_STATUSES.includes(st)) return fail(res, 400, "bad-status", "Invalid status.");
    if (st === "suspended" && uid === auth.uid) return fail(res, 400, "self-suspend", "You cannot suspend your own account.");
    patch.status = st;
  }
  if (body.accessRole != null) {
    const r = text(body.accessRole, 32);
    if (!VALID_ROLES.includes(r)) return fail(res, 400, "bad-role", "Invalid accessRole.");
    if (!isSuper && r === "super_admin") return fail(res, 403, "forbidden", "Client admins cannot assign the super_admin role.");
    if (r !== existing.accessRole && uid === auth.uid) return fail(res, 400, "self-role", "You cannot change your own role.");
    patch.accessRole = r;
  }
  if (body.clientId != null && (text(body.clientId, 64) || "public") !== (existing.clientId || "public")) {
    if (!isSuper) return fail(res, 403, "forbidden", "Only super admins can reassign users between clients.");
    const cid = text(body.clientId, 64) || "public";
    const cRes = await dbGet(`clients/${cid}`);
    if (!cRes || !cRes.ok || !cRes.data) return fail(res, 400, "bad-client", "Unknown client account.");
    patch.clientId = cid;
  }
  const wantPlan = body.planTier != null ? body.planTier : body.planId;
  let newPlan = null;
  if (wantPlan != null) {
    if (!isSuper) return fail(res, 403, "forbidden", "Only super admins can override user plans.");
    const p = normalizePlanId(text(wantPlan, 40));
    if (p !== text(wantPlan, 40).toLowerCase() && !LEGACY_PLAN_ALIASES[text(wantPlan, 40).toLowerCase()]) return fail(res, 400, "bad-plan", "Unknown plan id.");
    patch.planTier = newPlan = p;
  }

  const updated = await dbUpdate(`users/${uid}`, patch);
  if (updated && updated.ok === false) return res.status(500).json(updated);
  /* the plan in force is read from subscriptions first (api/chat.js), so an override is written there too */
  if (newPlan) {
    await dbSet(`subscriptions/${uid}`, { scopeType: "user", scopeId: uid, clientId: patch.clientId || existing.clientId || "public", plan: newPlan, active: true, trial: false,
      billingMode: "manual", updatedBy: auth.email || auth.uid, updatedAt: now }, true);
  }
  try { await auditLog(auth, "user.update", "users", uid, { accessRole: existing.accessRole, clientId: existing.clientId, status: existing.status, planTier: existing.planTier }, patch); } catch (e) {}
  return res.status(200).json({ ok: true, uid, id: uid, updated: patch, item: forPage({ ...existing, ...patch }) });
}
