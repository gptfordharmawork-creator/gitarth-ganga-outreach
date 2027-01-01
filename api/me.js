import { sameSite, MAX_BODY_BYTES, apiError } from "./_util.js";
import { getAuthContext, requireAuth } from "./_auth.js";
import { dbConfigured, dbGet, dbSet, dbUpdate } from "./_db.js";
import { getPlan, PAYWALL_MODE, BILLING_ENABLED } from "./_plans.js";
import { checkEntitlement } from "./_entitlements.js";

const SAFE_FIELDS = ["displayName", "inst", "field", "lang", "readerRole"];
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
        if (cRes && cRes.ok && cRes.data) client = cRes.data;
        else if (cRes && !("ok" in cRes) && cRes) client = cRes;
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
      status: (profile && profile.status) || "active"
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
    const entitlements = {
      planId: resolvedPlanId,
      plan,
      dailyQuestionsLimit,
      mode: PAYWALL_MODE,
      billingEnabled: BILLING_ENABLED,
      checks: {
        ask: checkEntitlement(entCtx, "ask", { used: 0 }),
        maxLevel: checkEntitlement(entCtx, "level:max"),
        beyond: checkEntitlement(entCtx, "beyond"),
        article: checkEntitlement(entCtx, "article"),
        research: checkEntitlement(entCtx, "research"),
        exports: checkEntitlement(entCtx, "exports")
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
    if (!Object.keys(patch).length) return fail(res, 400, "empty-update", "No updatable profile fields provided.");
    patch.updatedAt = new Date().toISOString();

    if (!hasDb) {
      return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false, message: "Database is not configured yet (set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)." });
    }

    const existing = await dbGet(`users/${auth.uid}`);
    const hasDoc = existing && (existing.ok ? Boolean(existing.data) : Boolean(existing));
    const result = hasDoc
      ? await dbUpdate(`users/${auth.uid}`, patch)
      : await dbSet(`users/${auth.uid}`, {
          uid: auth.uid,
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
