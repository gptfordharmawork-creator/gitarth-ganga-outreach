import { sameSite, writeLimit, MAX_BODY_BYTES, apiError } from "./_util.js";
import { runtimeSettings, paywallModeOf } from "./_settings.js";
import { getAuthContext } from "./_auth.js";
import { dbConfigured, dbAdd, dbGet, dbSet, dbUpdate, auditLog } from "./_db.js";
import { PLANS, PLAN_ORDER, getPlan } from "./_plans.js";
import { checkEntitlement } from "./_entitlements.js";

const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const VALID_PLAN_IDS = new Set(["free", "basic", "unlimited"]);
const LEGACY_PLAN_MAP = {
  tiny: "basic",
  individual: "basic",
  institutional: "unlimited",
  partner: "unlimited"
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

async function resolveActivePlanId(auth) {
  const uid = auth && !auth.guest ? auth.uid : null;
  const clientId = (auth && auth.clientId) || "public";
  let planId = (auth && (auth.plan || auth.planId)) || "free";

  if (dbConfigured() && uid) {
    try {
      const subRes = await dbGet(`subscriptions/${uid}`);
      const sub = subRes && subRes.ok ? subRes.data : null;
      if (sub && sub.plan && sub.active !== false) {
        return sub.plan;
      }
      const uRes = await dbGet(`users/${uid}`);
      const uData = uRes && uRes.ok ? uRes.data : null;
      if (uData && (uData.planTier || uData.planId || uData.plan)) {
        return uData.planTier || uData.planId || uData.plan;
      }
      if (clientId && clientId !== "public") {
        const cRes = await dbGet(`clients/${clientId}`);
        const cData = cRes && cRes.ok ? cRes.data : null;
        if (cData && (cData.planTier || cData.planId || cData.plan)) {
          return cData.planTier || cData.planId || cData.plan;
        }
      }
    } catch (e) { /* default to free */ }
  }
  return planId;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  if (req.method === "GET") {
    const auth = await getAuthContext(req);
    const uid = auth && !auth.guest ? auth.uid : null;
    const clientId = (auth && auth.clientId) || "public";
    const accessRole = (auth && auth.accessRole) || "guest";
    const rawPlanId = await resolveActivePlanId(auth);
    const currentPlan = getPlan(rawPlanId);
    const planId = (currentPlan && currentPlan.id) || "free";

    const entCtx = { uid, accessRole, clientId, planId, plan: planId, guest: !uid };
    const saved = await runtimeSettings(), mode = paywallModeOf(saved), eo = { mode, planOverrides: saved.planOverrides };   /* v44.75: what the admin console saved */
    const entitlements = {
      tier: planId,
      dailyQuestionsLimit: dailyLimitOf(currentPlan),
      mode,
      billingEnabled: false,
      mockActivation: true,
      features: {
        ask: checkEntitlement(entCtx, "ask", { used: 0 }, eo),
        maxLevel: checkEntitlement(entCtx, "level:max", null, eo),
        beyond: checkEntitlement(entCtx, "beyond", null, eo),
        article: checkEntitlement(entCtx, "article", null, eo),
        research: checkEntitlement(entCtx, "research", null, eo),
        exports: checkEntitlement(entCtx, "exports", null, eo),
        crossBook: checkEntitlement(entCtx, "crossBook", null, eo)
      }
    };

    return res.status(200).json({
      ok: true,
      mode,
      billingEnabled: false,
      mockActivation: true,
      plans: PLANS,
      order: PLAN_ORDER,
      currentPlan,
      dailyQuestionsLimit: dailyLimitOf(currentPlan),
      entitlements
    });
  }

  if (req.method === "POST") {
    const auth = await getAuthContext(req);
    const isGuest = !auth || !auth.ok || auth.guest || !auth.uid;
    const wl = writeLimit(req, "PLAN", isGuest ? "" : auth.uid);   /* v44.75: every call writes a row; counted on its own, also when the limits on questions are off */
    if (!wl.ok) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((wl.reset - Date.now()) / 1000))));
      return fail(res, 429, "rate-limit", "Too many requests. Please try again later.");
    }
    if (!isGuest && auth.suspended) return fail(res, 403, "account-suspended", "This account has been suspended. Please contact the institute.");
    if (process.env.ALLOW_GUEST_ASK === "0" && isGuest) {
      return fail(res, 401, "auth-required", "Please sign in to activate a plan.");
    }

    let body;
    try { body = await readJson(req); }
    catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", e.message === "too-large" ? "Request too large" : "Invalid JSON"); }

    const rawRequested = text(body.plan || body.planId || "", 40).toLowerCase();
    const planId = VALID_PLAN_IDS.has(rawRequested) ? rawRequested : (LEGACY_PLAN_MAP[rawRequested] || "");
    if (!planId) {
      return fail(res, 400, "invalid-plan", "Please choose a valid plan: free, basic, or unlimited.");
    }

    const planInfo = getPlan(planId);
    const note = text(body.note || "", 1000);
    const currency = text(body.currency || "USD", 12);
    const now = new Date().toISOString();

    if (dbConfigured() && !isGuest) {
      const clientId = auth.clientId || "public";
      const subDoc = {
        scopeType: "user",
        scopeId: auth.uid,
        clientId,
        plan: planId,
        active: true,
        trial: false,
        billingMode: "mock",
        startedAt: now,
        updatedAt: now
      };
      try {
        await dbSet(`subscriptions/${auth.uid}`, subDoc, true);
        const uRes = await dbGet(`users/${auth.uid}`);
        if (uRes && uRes.ok && uRes.data) {
          await dbUpdate(`users/${auth.uid}`, { planTier: planId, updatedAt: now });
        } else {
          await dbSet(`users/${auth.uid}`, {   /* v44.75: no field "uid" - the table has no such column (its id IS the account) and refused the row */
            email: auth.email || "",
            accessRole: auth.accessRole || "member",
            clientId,
            planTier: planId,
            status: "active",
            createdAt: now,
            updatedAt: now
          }, true);
        }
        await dbAdd("reviews", {
          type: "plan_event",
          status: "new",
          uid: auth.uid,
          userEmail: auth.email || "",
          clientId,
          product: "plans",
          page: "/plans",
          note: note || `Activated plan: ${planId}`,
          meta: {
            plan: planId,
            currency,
            action: "mock_activate",
            billingMode: "mock"
          },
          createdAt: now,
          updatedAt: now
        });
        await auditLog(auth, "plan.activate", "subscriptions", auth.uid, null, { plan: planId, billingMode: "mock" });
      } catch (e) {
        console.error("[plan] db activation failed:", e && e.message);
      }
    } else if (dbConfigured() && isGuest) {
      try {
        await dbAdd("reviews", {
          type: "plan_event",
          status: "new",
          uid: null,
          userEmail: "",
          clientId: "public",
          product: "plans",
          page: "/plans",
          note: note || `Guest activated preview plan: ${planId}`,
          meta: { plan: planId, currency, action: "mock_activate_guest", billingMode: "mock" },
          createdAt: now,
          updatedAt: now
        });
      } catch (e) { /* non-blocking */ }
    } else {
      console.log("[plan-activate]", JSON.stringify({
        plan: planId,
        uid: isGuest ? null : auth.uid,
        clientId: isGuest ? "public" : (auth.clientId || "public"),
        billingMode: "mock",
        at: now
      }));
    }

    return res.status(200).json({
      ok: true,
      activated: true,
      plan: planId,
      planInfo,
      dailyQuestionsLimit: dailyLimitOf(planInfo),
      mock: true,
      billingEnabled: false,
      message: "Plan activated!"
    });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
