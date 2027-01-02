import { sameSite, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbList } from "../_db.js";
import { PAYWALL_MODE, BILLING_ENABLED } from "../_plans.js";
import { runtimeSettings, paywallModeOf } from "../_settings.js";

function fail(res, status, code, message) {
  if (typeof apiError === "function") return apiError(res, status, code, message);
  res.status(status).json({ ok: false, error: { code, message } });
}

function asItems(out) {
  if (Array.isArray(out)) return out;
  return (out && (out.items || out.data)) || [];
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return fail(res, 405, "method-not-allowed", "Method not allowed");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  const auth = await requireAuth(req, res, { roles: ["super_admin", "client_admin"] });
  if (!auth || auth.ok === false) return;

  if (!dbConfigured()) {
    return res.status(200).json({
      ok: false,
      code: "db-not-configured",
      dbConfigured: false,
      paywallMode: PAYWALL_MODE,
      billingEnabled: BILLING_ENABLED,
      kpis: null
    });
  }

  const isSuper = auth.accessRole === "super_admin";
  const scopeFilter = isSuper ? [] : [{ field: "clientId", op: "==", value: auth.clientId || "public" }];

  const [usersOut, clientsOut, reviewsOut, activityOut] = await Promise.all([
    dbList("users", { filters: scopeFilter, limit: 500 }),
    isSuper ? dbList("clients", { limit: 200 }) : Promise.resolve({ ok: true, items: [] }),
    dbList("reviews", { filters: scopeFilter, orderBy: { field: "createdAt", direction: "DESC" }, limit: 500 }),
    dbList("activity_logs", { filters: scopeFilter, limit: 500 })
  ]);

  const users = asItems(usersOut);
  const clients = asItems(clientsOut);
  const reviews = asItems(reviewsOut);
  const activity = asItems(activityOut);

  let chatsTotal = 0, qaTurnsTotal = 0, shareTotal = 0, citeTotal = 0, waTotal = 0;
  for (const a of activity) {
    if (a.kind === "chat") chatsTotal++;
    else if (a.kind === "qa") qaTurnsTotal++;
    else if (a.kind === "event") {
      if (a.eventType === "share") shareTotal++;
      else if (a.eventType === "cite") citeTotal++;
      else if (a.eventType === "whatsapp") waTotal++;
    }
  }

  const byStatus = { new: 0, reviewed: 0, resolved: 0, archived: 0 };
  const byType = { answer_report: 0, rating: 0, feedback: 0, contribution: 0, plan_event: 0 };
  let ratingSum = 0;
  let ratingCount = 0;

  for (const r of reviews) {
    const s = r.status || "new";
    if (Object.prototype.hasOwnProperty.call(byStatus, s)) byStatus[s]++;
    const t = r.type || "feedback";
    if (Object.prototype.hasOwnProperty.call(byType, t)) byType[t]++;
    if (r.rating != null && Number.isFinite(+r.rating)) {
      ratingSum += +r.rating;
      ratingCount++;
    }
  }

  return res.status(200).json({
    ok: true,
    dbConfigured: true,
    scope: isSuper ? "all" : auth.clientId,
    paywallMode: paywallModeOf(await runtimeSettings()),
    billingEnabled: BILLING_ENABLED,
    kpis: {
      usersTotal: users.length,
      usersActive: users.filter(u => (u.status || "active") === "active").length,
      clientsTotal: isSuper ? clients.length : 1,
      chatsTotal,
      questionsTotal: qaTurnsTotal,
      shareTotal,
      citeTotal,
      whatsappTotal: waTotal,
      reviewsTotal: reviews.length,
      reviewsNew: byStatus.new,
      reviewsByStatus: byStatus,
      reviewsByType: byType,
      avgRating: ratingCount ? Math.round((ratingSum / ratingCount) * 100) / 100 : null,
      ratingCount
    },
    recentReviews: reviews.slice(0, 10)
  });
}
