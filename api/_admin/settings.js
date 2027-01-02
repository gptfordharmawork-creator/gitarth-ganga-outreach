import { sameSite, MAX_BODY_BYTES, apiError, setting, limitPerHour, maxTokensCap, LEVELS, smallObject } from "../_util.js";
import { forgetRuntimeSettings } from "../_settings.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbGet, dbSet, auditLog } from "../_db.js";
import { PLANS, PLAN_ORDER, PAYWALL_MODE, BILLING_ENABLED } from "../_plans.js";

const DOC_PATH = "settings/runtime";
/* a plan as the admin page edits it: questions a day (0 = no limit), the highest level, and its switches */
const forPage = p => ({ displayName: p.displayName, priceLabel: p.priceLabel,
  limits: { dailyQuestions: p.limits.dailyQuestions == null ? 0 : p.limits.dailyQuestions, maxLevel: p.limits.maxLevel },
  features: { exports: !!p.limits.exports, researchMode: !!p.limits.researchMode, articleMode: !!p.limits.articleMode, crossBook: !!p.limits.crossBook } });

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

  /* v44.75: the saved settings stand in the column "data" of the row "runtime" (the table settings has id, data, updated_by, updated_at).
     Before, each setting was sent as a column of its own, which the table does not have, so nothing was ever saved; and nothing read it.
     Now api/chat.js, api/me.js and api/plan.js read it (api/_settings.js): the paywall mode, whether guests may ask, the hourly limit,
     and for each plan the questions a day and the highest level. Plans stay a demo: no billing (BILLING_ENABLED is false). */
  const load = async () => {
    const sRes = await dbGet(DOC_PATH);
    const d = sRes && sRes.ok && sRes.data ? sRes.data.data : null;
    return d && typeof d === "object" && !Array.isArray(d) ? d : {};
  };

  if (req.method === "GET") {
    const hasDb = Boolean(dbConfigured());
    const overrides = hasDb ? await load() : {};
    const has = Object.keys(overrides).length > 0;
    return res.status(200).json({
      ok: true,
      dbConfigured: hasDb,
      canEdit: isSuper,
      paywallMode: overrides.paywallMode || envDefaults.paywallMode,
      billingEnabled: BILLING_ENABLED,
      envDefaults,
      plans: Object.fromEntries(PLAN_ORDER.map(t => [t, forPage(PLANS[t])])),
      planOrder: PLAN_ORDER,
      overrides: has ? overrides : null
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

    const prev = await load();
    const now = new Date().toISOString();

    const patch = {};
    if (body.paywallMode != null) {
      if (!["off", "preview", "enforced"].includes(String(body.paywallMode))) return fail(res, 400, "bad-mode", "Invalid paywall mode.");
      patch.paywallMode = String(body.paywallMode);
    }
    if (typeof body.allowGuestAsk === "boolean") patch.allowGuestAsk = body.allowGuestAsk;
    if (body.rateLimitPerHour != null && Number.isFinite(+body.rateLimitPerHour)) {
      patch.rateLimitPerHour = Math.max(0, Math.min(100000, Math.floor(+body.rateLimitPerHour)));
    }
    if (body.featureFlags && typeof body.featureFlags === "object") patch.featureFlags = smallObject(body.featureFlags, 4000);
    const plans = body.planOverrides && typeof body.planOverrides === "object" ? body.planOverrides : (body.plans && typeof body.plans === "object" ? body.plans : null);
    if (plans) {
      const clean = {};
      for (const tier of PLAN_ORDER) {
        const p = plans[tier]; if (!p || typeof p !== "object") continue;
        const lim = p.limits && typeof p.limits === "object" ? p.limits : {}, feats = p.features && typeof p.features === "object" && !Array.isArray(p.features) ? p.features : {};
        clean[tier] = {
          displayName: String(p.displayName || PLANS[tier].displayName).trim().slice(0, 40),
          priceLabel: String(p.priceLabel == null ? PLANS[tier].priceLabel : p.priceLabel).trim().slice(0, 24),
          limits: {
            dailyQuestions: Number.isFinite(+lim.dailyQuestions) && +lim.dailyQuestions >= 0 ? Math.min(100000, Math.floor(+lim.dailyQuestions)) : 0,   /* 0 = no limit */
            maxLevel: LEVELS.includes(lim.maxLevel) ? lim.maxLevel : PLANS[tier].limits.maxLevel
          },
          features: Object.fromEntries(Object.entries(feats).slice(0, 12).map(([k, v]) => [String(k).slice(0, 40), !!v]))
        };
      }
      patch.planOverrides = clean;
    }
    if (typeof body.noticeText === "string") patch.noticeText = body.noticeText.trim().slice(0, 500);

    const next = { ...prev, ...patch, updatedAt: now, updatedByUid: auth.uid };
    const saved = await dbSet(DOC_PATH, { data: next, updatedBy: auth.email || auth.uid, updatedAt: now }, true);
    if (saved && saved.ok === false) return res.status(500).json(saved);
    forgetRuntimeSettings();
    try { await auditLog(auth, "settings.update", "settings", "runtime", prev, patch); } catch (e) {}
    return res.status(200).json({ ok: true, updated: patch, dbConfigured: true });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
