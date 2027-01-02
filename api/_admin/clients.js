import { sameSite, MAX_BODY_BYTES, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbGet, dbSet, dbUpdate, dbDelete, dbList, auditLog } from "../_db.js";
import { PLANS, LEGACY_PLAN_ALIASES } from "../_plans.js";

/* v44.75: written to the columns the table clients has (supabase/schema.sql): plan_tier, seat_limit, domains (a list), slug, settings.
   Before, this sent plan_id, max_users, domain, contact_email and notes, and no slug: the database refused every new client.
   The admin page still sends and reads planId, maxUsers and domain; they are read here and given back under both names. */
const VALID_STATUSES = ["active", "suspended"];
const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const slug = v => text(v, 64).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
const statusOf = v => { let s = text(v, 24); if (s === "trial") s = "active"; if (s === "disabled") s = "suspended"; return VALID_STATUSES.includes(s) ? s : ""; };
const planOf = v => { const k = text(v, 40).toLowerCase(); return PLANS[k] ? k : (LEGACY_PLAN_ALIASES[k] || ""); };
const seatsOf = (v, d) => (v != null && Number.isFinite(+v) ? Math.max(0, Math.min(100000, Math.floor(+v))) : d);
const domainsOf = v => (Array.isArray(v) ? v : String(v == null ? "" : v).split(/[\s,;]+/)).map(x => text(x, 120).toLowerCase()).filter(x => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(x)).slice(0, 20);
const forPage = c => {
  if (!c) return c;
  const set = c.settings && typeof c.settings === "object" ? c.settings : {}, doms = Array.isArray(c.domains) ? c.domains : [];
  return { ...c, planId: c.planTier || "free", maxUsers: c.seatLimit != null ? c.seatLimit : 0, domain: doms.join(", "), contactEmail: set.contactEmail || "", notes: set.notes || "" };
};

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
      const own = ownRes && ownRes.ok ? ownRes.data : null;
      return res.status(200).json({ ok: true, items: own ? [forPage(own)] : [], total: own ? 1 : 0, dbConfigured: true });
    }
    const out = await dbList("clients", { limit: 200 });
    if (out && out.ok === false) return res.status(500).json(out);
    const items = (Array.isArray(out) ? out : ((out && (out.items || out.data)) || [])).map(forPage);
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

    /* v44.75: a client is only CREATED here. Before, this wrote over a client that stood there already (also "public"). */
    const there = await dbGet(`clients/${id}`);
    if (there && there.ok === false) return res.status(500).json(there);
    if (there && there.data) return fail(res, 409, "exists", "A client account with this id exists already.");

    const st = statusOf(body.status);
    if (body.status != null && !st) return fail(res, 400, "bad-status", "Invalid status.");
    const doc = {
      id,
      slug: id,
      name,
      planTier: planOf(body.planTier != null ? body.planTier : body.planId) || "free",
      status: st || "active",
      domains: domainsOf(body.domains != null ? body.domains : body.domain),
      seatLimit: seatsOf(body.seatLimit != null ? body.seatLimit : body.maxUsers, 50),
      settings: { contactEmail: text(body.contactEmail, 160), notes: text(body.notes, 1000) },
      createdAt: now,
      updatedAt: now
    };
    const saved = await dbSet(`clients/${id}`, doc, true);
    if (saved && saved.ok === false) return res.status(500).json(saved);
    try { await auditLog(auth, "client.create", "clients", id, null, doc); } catch (e) {}
    return res.status(201).json({ ok: true, id, item: forPage(doc) });
  }

  if (req.method === "PATCH") {
    const id = slug(body.id || queryParam(req, "id"));
    if (!id) return fail(res, 400, "missing-id", "Client id is required.");

    const existingRes = await dbGet(`clients/${id}`);
    const existing = existingRes && existingRes.ok ? existingRes.data : null;
    if (!existing) return fail(res, 404, "not-found", "Client not found.");

    const patch = { updatedAt: now };
    if (body.name != null && text(body.name, 140)) patch.name = text(body.name, 140);
    if (body.domains != null || body.domain != null) patch.domains = domainsOf(body.domains != null ? body.domains : body.domain);
    if (body.contactEmail != null || body.notes != null) {
      const prev = existing.settings && typeof existing.settings === "object" ? existing.settings : {};
      patch.settings = { ...prev };
      if (body.contactEmail != null) patch.settings.contactEmail = text(body.contactEmail, 160);
      if (body.notes != null) patch.settings.notes = text(body.notes, 1000);
    }
    const seats = body.seatLimit != null ? body.seatLimit : body.maxUsers;
    if (seats != null && Number.isFinite(+seats)) patch.seatLimit = seatsOf(seats, 50);
    const wantPlan = body.planTier != null ? body.planTier : body.planId;
    if (wantPlan != null) {
      const p = planOf(wantPlan);
      if (!p) return fail(res, 400, "bad-plan", "Unknown plan id.");
      patch.planTier = p;
    }
    if (body.status != null) {
      const st = statusOf(body.status);
      if (!st) return fail(res, 400, "bad-status", "Invalid status.");
      if (st === "suspended" && id === "public") return fail(res, 400, "protected", "The default public tenant cannot be suspended.");
      patch.status = st;
    }

    const updated = await dbUpdate(`clients/${id}`, patch);
    if (updated && updated.ok === false) return res.status(500).json(updated);
    try { await auditLog(auth, "client.update", "clients", id, existing, patch); } catch (e) {}
    return res.status(200).json({ ok: true, id, updated: patch, item: forPage({ ...existing, ...patch }) });
  }

  if (req.method === "DELETE") {
    const id = slug(queryParam(req, "id"));
    if (!id) return fail(res, 400, "missing-id", "Client id is required.");
    if (id === "public") return fail(res, 400, "protected", "The default public tenant cannot be deleted.");

    const existingRes = await dbGet(`clients/${id}`);
    const existing = existingRes && existingRes.ok ? existingRes.data : null;
    if (!existing) return fail(res, 404, "not-found", "Client not found.");

    /* v44.75: profiles, reviews and synced research point at their client. A client that still has users is not deleted (the database would refuse it anyway) */
    const members = await dbList("users", { filters: [{ field: "clientId", op: "==", value: id }], limit: 1 });
    if (members && members.ok && members.items.length) return fail(res, 409, "in-use", "This client still has users. Move them to another client first.");

    const del = await dbDelete(`clients/${id}`);
    if (del && del.ok === false) return fail(res, 409, "in-use", "This client is still referred to by stored records and cannot be deleted. Suspend it instead.");
    try { await auditLog(auth, "client.delete", "clients", id, existing, null); } catch (e) {}
    return res.status(200).json({ ok: true, id, deleted: true });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
