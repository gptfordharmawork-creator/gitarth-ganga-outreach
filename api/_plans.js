// Canonical 3-tier static plan catalog (server-side source of truth).
// Mirrors browser-side plans-config.js, index.html, gg-tools.js, gg-profile.js, gg-admin.js.
// Billing is strictly DISABLED; instant mock activation is enabled by default.

export const PAYWALL_MODE = ["preview", "enforced", "off"].includes((process.env.PAYWALL_MODE || "").trim())
  ? (process.env.PAYWALL_MODE || "").trim()
  : "preview";

export const BILLING_ENABLED = false;
export const MOCK_PLAN_ACTIVATION = process.env.MOCK_PLAN_ACTIVATION !== "0";

export const PLAN_ORDER = ["free", "basic", "unlimited"];

export const LEGACY_PLAN_ALIASES = {
  tiny: "basic",
  individual: "basic",
  institutional: "unlimited",
  partner: "unlimited"
};

export const PLANS = {
  free: {
    id: "free",
    displayName: "Free",
    rank: 0,
    priceUsd: 0,
    priceLabel: "$0",
    dailyQuestions: 3,
    limits: {
      dailyQuestions: 3,
      maxLevel: "min",
      exports: true,
      researchMode: true,
      articleMode: true,
      verifyPasses: 1,
      crossBook: true
    },
    features: [
      "3 AI questions per day",
      "Full Kosh search & Browse",
      "Standard scripture citations"
    ]
  },
  basic: {
    id: "basic",
    displayName: "Basic",
    rank: 1,
    priceUsd: 1,
    priceLabel: "$1",
    dailyQuestions: 10,
    limits: {
      dailyQuestions: 10,
      maxLevel: "moderate",
      exports: true,
      researchMode: true,
      articleMode: true,
      verifyPasses: 2,
      crossBook: true
    },
    features: [
      "10 AI questions per day",
      "Min & Moderate answer levels",
      "Cross-book search & exports"
    ]
  },
  unlimited: {
    id: "unlimited",
    displayName: "Unlimited",
    rank: 2,
    priceUsd: 8,
    priceLabel: "$8",
    dailyQuestions: null,
    limits: {
      dailyQuestions: null,
      maxLevel: "max",
      exports: true,
      researchMode: true,
      articleMode: true,
      verifyPasses: 5,
      crossBook: true
    },
    features: [
      "Unlimited AI questions per day",
      "All answer levels including Max",
      "Full research mode, exports & priority access"
    ]
  }
};

export function normalizePlanId(id) {
  const key = String(id || "free").trim().toLowerCase();
  if (PLANS[key]) return key;
  if (LEGACY_PLAN_ALIASES[key]) return LEGACY_PLAN_ALIASES[key];
  return "free";
}

export function getPlan(id) {
  return PLANS[normalizePlanId(id)] || PLANS.free;
}
