// Clean non-functioning billing seam for future Stripe / Razorpay integration.
// NOTE: While BILLING_ENABLED === false, instant mock plan activation is handled
// directly in api/plan.js (when MOCK_PLAN_ACTIVATION is enabled).

export const BILLING_ENABLED = false;

const DISABLED_RESPONSE = {
  ok: false,
  code: "billing-disabled",
  billingEnabled: false,
  mock: true,
  message: "Live billing is not enabled yet. Instant mock plan activation is handled in api/plan.js."
};

export async function createCheckoutSession() {
  return { ...DISABLED_RESPONSE };
}

export async function handleWebhook() {
  return { ...DISABLED_RESPONSE };
}

export async function cancelSubscription() {
  return { ...DISABLED_RESPONSE };
}

export async function syncEntitlement() {
  return { ...DISABLED_RESPONSE };
}
