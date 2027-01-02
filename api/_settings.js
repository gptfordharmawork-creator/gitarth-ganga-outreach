// What the admin console saved under Settings (the row "runtime" of the table settings, in its column data).
// Read at most once a minute for each function instance, so that a question never waits on it twice.
// Without a database, or without a saved row, everything comes from the environment as before.
import { dbConfigured, dbGet } from "./_db.js";
import { PAYWALL_MODE } from "./_plans.js";

const TTL_MS = 60_000;
const MODES = ["off", "preview", "enforced"];
let cached = null, cachedAt = 0, pending = null;

function clean(raw) {
  const d = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const out = {};
  if (MODES.includes(d.paywallMode)) out.paywallMode = d.paywallMode;
  if (typeof d.allowGuestAsk === "boolean") out.allowGuestAsk = d.allowGuestAsk;
  if (d.rateLimitPerHour != null && Number.isFinite(+d.rateLimitPerHour) && +d.rateLimitPerHour >= 0) out.rateLimitPerHour = Math.floor(+d.rateLimitPerHour);
  if (d.planOverrides && typeof d.planOverrides === "object" && !Array.isArray(d.planOverrides)) out.planOverrides = d.planOverrides;
  return out;
}

/* the saved settings, or {} */
export async function runtimeSettings() {
  if (!dbConfigured()) return {};
  const now = Date.now();
  if (cached && now - cachedAt < TTL_MS) return cached;
  if (!pending) {
    pending = dbGet("settings/runtime")
      .then(r => { cached = r && r.ok ? clean(r.data && r.data.data) : (cached || {}); cachedAt = Date.now(); return cached; })
      .catch(() => (cached || {}))
      .finally(() => { pending = null; });
  }
  return pending;
}
/* after the admin saved: this instance reads again at once (the others within a minute) */
export function forgetRuntimeSettings() { cached = null; cachedAt = 0; }

/* the paywall mode in force: what the admin saved, else PAYWALL_MODE of the environment */
export function paywallModeOf(settings) { return (settings && settings.paywallMode) || PAYWALL_MODE; }
/* may somebody ask without an account: what the admin saved, else ALLOW_GUEST_ASK of the environment (on unless "0") */
export function guestAskOf(settings) { return settings && typeof settings.allowGuestAsk === "boolean" ? settings.allowGuestAsk : process.env.ALLOW_GUEST_ASK !== "0"; }
