import { sameSite, MAX_BODY_BYTES, apiError, setting, limitPerHour, maxTokensCap, LEVELS } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbGet, dbSet, auditLog } from "../_db.js";
import { PLANS, PLAN_ORDER, PAYWALL_MODE, BILLING_ENABLED } from "../_plans.js";

const DOC_PATH = "settings/runtime";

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

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  const auth = await requireAuth(req, res, { roles: ["super_admin", "client_admin"] });
  if (!auth || auth.ok === false) return;

  const isSuper = auth.accessRole === "super_admin";
  const envDefaults = {
    paywallMode: PAYWALL_MODE,
    billingEnabled: BILLING_ENABLED,
    allowGuestAsk: process.env.ALLOW_GUEST_ASK !== "0",
    widerKnowledge: setting("WIDER_KNOWLEDGE") === 1,
    webSearch: setting("WEB_SEARCH") === 1,
    rateLimitPerHour: limitPerHour(),
    maxTokens: maxTokensCap(),
    levels: Object.fromEntries(LEVELS.map(l => [l, setting("RATE_LIMIT_" + l.toUpperCase())]))
  };

  if (req.method === "GET") {
    let overrides = null;
    const hasDb = Boolean(dbConfigured());
    if (hasDb) {
      const sRes = await dbGet(DOC_PATH);
      overrides = sRes && sRes.ok ? sRes.data : sRes;
    }
    return res.status(200).json({
      ok: true,
      dbConfigured: hasDb,
      canEdit: isSuper,
      paywallMode: (overrides && overrides.paywallMode) || envDefaults.paywallMode,
      billingEnabled: BILLING_ENABLED,
      envDefaults,
      plans: (overrides && overrides.plans) || PLANS,
      planOrder: PLAN_ORDER,
      overrides: overrides || null
    });
  }

  if (req.method === "PATCH") {
    if (!isSuper) return fail(res, 403, "forbidden", "Only super admins can update settings.");
    if (!dbConfigured()) {
      return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false });
    }

    let body;
    try { body = await readJson(req); }
    catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", "Invalid JSON"); }

    const prevRes = await dbGet(DOC_PATH);
    const prev = (prevRes && prevRes.ok ? prevRes.data : prevRes) || {};
    const now = new Date().toISOString();

    const patch = {
      updatedAt: now,
      updatedBy: auth.uid,
      updatedByEmail: auth.email || ""
    };
    if (body.paywallMode && ["off", "preview", "enforced"].includes(String(body.paywallMode))) {
      patch.paywallMode = String(body.paywallMode);
    }
    if (typeof body.allowGuestAsk === "boolean") patch.allowGuestAsk = body.allowGuestAsk;
    if (body.rateLimitPerHour != null && Number.isFinite(+body.rateLimitPerHour)) {
      patch.rateLimitPerHour = Math.max(0, Math.floor(+body.rateLimitPerHour));
    }
    if (body.featureFlags && typeof body.featureFlags === "object") patch.featureFlags = body.featureFlags;
    if (body.plans && typeof body.plans === "object") patch.plans = body.plans;
    if (body.planOverrides && typeof body.planOverrides === "object") patch.planOverrides = body.planOverrides;
    if (typeof body.noticeText === "string") patch.noticeText = body.noticeText.trim().slice(0, 500);

    const saved = await dbSet(DOC_PATH, { ...prev, ...patch }, true);
    if (saved && saved.ok === false) return res.status(500).json(saved);
    try { await auditLog(auth, "settings.update", "settings", "runtime", prev, patch); } catch (e) {}
    return res.status(200).json({ ok: true, updated: patch, dbConfigured: true });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
