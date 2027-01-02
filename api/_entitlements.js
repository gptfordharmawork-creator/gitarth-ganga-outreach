// Entitlement check seam for the 3-tier plan catalog (free / basic / unlimited).
// Uses PAYWALL_MODE from api/_plans.js ('preview' | 'enforced' | 'off').
// Billing is strictly disabled; instant mock activation lives in api/plan.js.
import { PLANS, PLAN_ORDER, PAYWALL_MODE, BILLING_ENABLED, MOCK_PLAN_ACTIVATION, getPlan, normalizePlanId } from "./_plans.js";

const LEVEL_RANK = { min: 0, moderate: 1, max: 2 };

const FEATURE_REQUIREMENTS = {
  ask: "free",
  dailyQuestions: "free",
  "level:min": "free",
  "level:moderate": "basic",
  "level:max": "unlimited",
  beyond: "basic",
  researchMode: "free",
  articleMode: "free",
  exports: "free",
  crossBook: "free"
};

function tierFromContext(ctx) {
  if (!ctx) return "free";
  if (ctx.accessRole === "super_admin") return "unlimited";
  return normalizePlanId(ctx.plan || "free");
}

function requiredTierFor(feature) {
  return FEATURE_REQUIREMENTS[feature] || "free";
}

/* what the admin changed for a plan in the console (Settings > plans): questions a day (0 = no limit) and the highest answer level.
   Names and prices shown there are for the page only. Anything else in the saved object is ignored. */
function withOverrides(plan, overrides) {
  const o = overrides && typeof overrides === "object" ? overrides[plan.id] : null;
  const lim = o && o.limits && typeof o.limits === "object" ? o.limits : null;
  if (!lim) return plan;
  const limits = { ...plan.limits };
  if (lim.dailyQuestions != null && Number.isFinite(+lim.dailyQuestions) && +lim.dailyQuestions >= 0) limits.dailyQuestions = Math.floor(+lim.dailyQuestions) || null;
  if (Object.prototype.hasOwnProperty.call(LEVEL_RANK, lim.maxLevel)) limits.maxLevel = lim.maxLevel;
  return { ...plan, limits };
}

/* opts.mode: the paywall mode in force (api/_settings.js), else PAYWALL_MODE. opts.planOverrides: see withOverrides. */
export function checkEntitlement(ctx, feature, usage = null, opts = null) {
  const tier = tierFromContext(ctx);
  const plan = withOverrides(getPlan(tier), opts && opts.planOverrides);
  const requiredTier = requiredTierFor(feature);
  const reqPlan = getPlan(requiredTier);
  const mode = (opts && ["off", "preview", "enforced"].includes(opts.mode)) ? opts.mode : PAYWALL_MODE;

  let eligible = true;
  let limit = plan.limits.dailyQuestions;
  let used = null;
  let reason = "";

  if (feature === "ask" || feature === "dailyQuestions") {
    limit = plan.limits.dailyQuestions; // 3 for free, 10 for basic, null for unlimited
    const rawUsed = typeof usage === "number"
      ? usage
      : (usage && typeof usage.used === "number"
        ? usage.used
        : (usage && typeof usage.dailyQuestions === "number" ? usage.dailyQuestions : 0));
    used = Number.isFinite(rawUsed) && rawUsed >= 0 ? Math.floor(rawUsed) : 0;

    if (limit !== null && used >= limit) {
      eligible = false;
      const nextIdx = Math.min(PLAN_ORDER.length - 1, plan.rank + 1);
      const nextTier = PLAN_ORDER[nextIdx];
      const nextPlan = getPlan(nextTier);
      reason = `Daily question limit (${limit}) reached for the ${plan.displayName} plan. Activate ${nextPlan.displayName} (${nextPlan.priceLabel}) to continue.`;
      return formatResult({
        eligible,
        mode,
        tier,
        requiredTier: nextTier,
        limit,
        used,
        reason
      });
    }
    return formatResult({ eligible: true, mode, tier, requiredTier: tier, limit, used, reason: "" });
  }

  if (feature === "level:moderate" || feature === "level:max" || feature === "level:min") {
    const want = feature.split(":")[1];
    const have = plan.limits.maxLevel || "min";
    if ((LEVEL_RANK[want] ?? 0) > (LEVEL_RANK[have] ?? 0)) {
      eligible = false;
      reason = `The ${want} answer level requires the ${reqPlan.displayName} plan (${reqPlan.priceLabel}) or higher.`;
    }
  } else if (feature in plan.limits && typeof plan.limits[feature] === "boolean") {
    if (!plan.limits[feature]) {
      eligible = false;
      reason = `This feature requires the ${reqPlan.displayName} plan (${reqPlan.priceLabel}) or higher.`;
    }
  } else if (feature === "beyond") {
    if (plan.rank < reqPlan.rank) {
      eligible = false;
      reason = `Wider-knowledge mode requires the ${reqPlan.displayName} plan (${reqPlan.priceLabel}) or higher.`;
    }
  }

  return formatResult({ eligible, mode, tier, requiredTier, limit, used, reason });
}

function formatResult({ eligible, mode, tier, requiredTier, limit, used, reason }) {
  const isOff = mode === "off";
  const isPreview = mode === "preview";
  const allowed = isOff || isPreview ? true : eligible;
  const previewLocked = isPreview ? !eligible : false;

  return {
    allowed,
    previewLocked,
    reason: eligible ? "" : (reason || "Upgrade required for this feature."),
    tier,
    requiredTier: eligible ? tier : requiredTier,
    limit,
    used,
    mode,
    billingEnabled: BILLING_ENABLED,
    mockActivation: MOCK_PLAN_ACTIVATION,
    mock: true
  };
}
