import { sameSite, MAX_BODY_BYTES, apiError } from "./_util.js";
import { getAuthContext, requireAuth } from "./_auth.js";
import { dbConfigured, dbGet, dbSet, dbUpdate } from "./_db.js";
import { getPlan, BILLING_ENABLED } from "./_plans.js";
import { runtimeSettings, paywallModeOf } from "./_settings.js";
import { checkEntitlement } from "./_entitlements.js";

const SAFE_FIELDS = ["displayName", "inst", "field", "lang", "readerRole"];
const READER_ROLES = ["student", "teacher", "researcher"];   /* the only three the table takes */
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

function dailyLimitOf(plan) {
  if (!plan) return 3;
  if (plan.dailyQuestions === null) return null;
  if (typeof plan.dailyQuestions === "number") return plan.dailyQuestions;
  if (plan.limits && plan.limits.dailyQuestions === null) return null;
  if (plan.limits && typeof plan.limits.dailyQuestions === "number") return plan.limits.dailyQuestions;
  if (plan.id === "unlimited") return null;
  if (plan.id === "basic") return 10;
  return 3;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  const hasDb = Boolean(dbConfigured());

  if (req.method === "GET") {
    const auth = await getAuthContext(req);
    const uid = auth && !auth.guest ? auth.uid : null;
    const accessRole = (auth && auth.accessRole) || "guest";
    const clientId = (auth && auth.clientId) || "public";

    let profile = null;
    let client = null;
    let planId = "free";

    if (hasDb && uid) {
      try {
        const uRes = await dbGet(`users/${uid}`);
        if (uRes && uRes.ok && uRes.data) profile = uRes.data;
        else if (uRes && !("ok" in uRes) && uRes) profile = uRes;
      } catch (e) { /* return token-derived profile */ }
    }

    if (hasDb && clientId) {
      try {
        const cRes = await dbGet(`clients/${clientId}`);
        /* v44.75: the page gets the tenant's name and plan, not the whole row (its settings hold the admin's notes and contact) */
        if (cRes && cRes.ok && cRes.data) { const c = cRes.data; client = { id: c.id, name: c.name, slug: c.slug, status: c.status, planTier: c.planTier, planId: c.planTier }; }
      } catch (e) { /* optional */ }
    }

    if (hasDb && uid) {
      try {
        const sRes = await dbGet(`subscriptions/${uid}`);
        const sub = sRes && sRes.ok ? sRes.data : null;
        if (sub && sub.plan && sub.active !== false) planId = sub.plan;
      } catch (e) { /* optional */ }
    }

    if (planId === "free") {
      if (profile && (profile.planTier || profile.planId || profile.plan)) {
        planId = profile.planTier || profile.planId || profile.plan;
      } else if (client && (client.planTier || client.planId || client.plan)) {
        planId = client.planTier || client.planId || client.plan;
      } else if (auth && (auth.plan || auth.planId)) {
        planId = auth.plan || auth.planId;
      }
    }

    const plan = getPlan(planId);
    const resolvedPlanId = (plan && plan.id) || "free";
    const dailyQuestionsLimit = dailyLimitOf(plan);

    const user = uid ? {
      uid,
      email: (profile && profile.email) || (auth && auth.email) || "",
      displayName: (profile && profile.displayName) || (auth && auth.displayName) || "",
      inst: (profile && profile.inst) || "",
      field: (profile && profile.field) || "",
      lang: (profile && profile.lang) || "en",
      readerRole: (profile && profile.readerRole) || "",
      accessRole,
      clientId,
      plan: resolvedPlanId,
      planTier: resolvedPlanId,
      status: (profile && profile.status) || "active",
      suspended: Boolean(auth && auth.suspended)
    } : {
      uid: null,
      email: "",
      displayName: "",
      accessRole: "guest",
      clientId: "public",
      plan: resolvedPlanId,
      guest: true
    };

    const entCtx = {
      uid,
      accessRole,
      clientId,
      planId: resolvedPlanId,
      plan: resolvedPlanId,
      guest: !uid
    };
    const saved = await runtimeSettings(), eo = { mode: paywallModeOf(saved), planOverrides: saved.planOverrides };   /* v44.75: what the admin console saved */
    const entitlements = {
      planId: resolvedPlanId,
      plan,
      dailyQuestionsLimit,
      mode: eo.mode,
      billingEnabled: BILLING_ENABLED,
      checks: {
        ask: checkEntitlement(entCtx, "ask", { used: 0 }, eo),
        maxLevel: checkEntitlement(entCtx, "level:max", null, eo),
        beyond: checkEntitlement(entCtx, "beyond", null, eo),
        article: checkEntitlement(entCtx, "article", null, eo),
        research: checkEntitlement(entCtx, "research", null, eo),
        exports: checkEntitlement(entCtx, "exports", null, eo)
      }
    };

    return res.status(200).json({
      ok: true,
      user,
      client,
      plan: resolvedPlanId,
      planInfo: plan,
      dailyQuestionsLimit,
      entitlements,
      dbConfigured: hasDb
    });
  }

  if (req.method === "PATCH") {
    const auth = await requireAuth(req, res, { allowGuest: false });
    if (!auth || auth.ok === false) return;

    let body;
    try { body = await readJson(req); }
    catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", e.message === "too-large" ? "Request too large" : "Invalid JSON"); }

    const patch = {};
    for (const k of SAFE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(body, k)) {
        const cap = k === "displayName" ? 120 : k === "inst" ? 160 : k === "field" ? 120 : k === "lang" ? 16 : 60;
        patch[k] = text(body[k], cap);
      }
    }
    /* v44.75: the table takes three reading roles and a language that is never empty; anything else made the whole update fail */
    if ("readerRole" in patch && !READER_ROLES.includes(patch.readerRole)) delete patch.readerRole;
    if ("lang" in patch && !/^[A-Za-z-]{2,16}$/.test(patch.lang)) delete patch.lang;
    if (!Object.keys(patch).length) return fail(res, 400, "empty-update", "No updatable profile fields provided.");
    patch.updatedAt = new Date().toISOString();

    if (!hasDb) {
      return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false, message: "Database is not configured yet (set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)." });
    }

    const existing = await dbGet(`users/${auth.uid}`);
    const hasDoc = existing && (existing.ok ? Boolean(existing.data) : Boolean(existing));
    const result = hasDoc
      ? await dbUpdate(`users/${auth.uid}`, patch)
      : await dbSet(`users/${auth.uid}`, {   /* v44.75: no field "uid" - the table has no such column */
          email: auth.email || "",
          accessRole: auth.accessRole || "member",
          clientId: auth.clientId || "public",
          status: "active",
          createdAt: patch.updatedAt,
          ...patch
        }, true);

    if (result && result.ok === false) {
      return res.status(result.code === "db-not-configured" ? 503 : 500).json(result);
    }
    return res.status(200).json({ ok: true, updated: patch, dbConfigured: true });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
