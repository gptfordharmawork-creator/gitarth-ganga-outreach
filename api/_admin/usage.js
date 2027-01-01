import { sameSite, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbList } from "../_db.js";

function fail(res, status, code, message) {
  if (typeof apiError === "function") return apiError(res, status, code, message);
  res.status(status).json({ ok: false, error: { code, message } });
}

function asItems(out) {
  if (Array.isArray(out)) return out;
  return (out && (out.items || out.data)) || [];
}

function queryParam(req, name) {
  try {
    if (req.query && req.query[name] != null) return String(req.query[name]);
    const u = new URL(req.url || "/", "http://localhost");
    return u.searchParams.get(name) || "";
  } catch (e) { return ""; }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return fail(res, 405, "method-not-allowed", "Method not allowed");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  const auth = await requireAuth(req, res, { roles: ["super_admin", "client_admin"] });
  if (!auth || auth.ok === false) return;

  if (!dbConfigured()) {
    return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false, usage: null });
  }

  const isSuper = auth.accessRole === "super_admin";
  const clientFilter = isSuper ? String(queryParam(req, "clientId") || "").trim() : (auth.clientId || "public");
  const filters = clientFilter ? [{ field: "clientId", op: "==", value: clientFilter }] : [];

  const [reviewsOut, usersOut] = await Promise.all([
    dbList("reviews", { filters, orderBy: { field: "createdAt", direction: "DESC" }, limit: 500 }),
    dbList("users", { filters, limit: 500 })
  ]);

  const reviews = asItems(reviewsOut);
  const users = asItems(usersOut);

  const byClient = {};
  const byLevel = {};
  const byProduct = {};

  for (const u of users) {
    const cid = u.clientId || "public";
    if (!byClient[cid]) byClient[cid] = { clientId: cid, users: 0, reviews: 0, planEvents: 0 };
    byClient[cid].users++;
  }
  for (const r of reviews) {
    const cid = r.clientId || "public";
    if (!byClient[cid]) byClient[cid] = { clientId: cid, users: 0, reviews: 0, planEvents: 0 };
    byClient[cid].reviews++;
    if (r.type === "plan_event") byClient[cid].planEvents++;
    const lvl = r.level || "unknown";
    byLevel[lvl] = (byLevel[lvl] || 0) + 1;
    const prod = r.product || "general";
    byProduct[prod] = (byProduct[prod] || 0) + 1;
  }

  return res.status(200).json({
    ok: true,
    dbConfigured: true,
    scope: isSuper ? (clientFilter || "all") : auth.clientId,
    usage: {
      totalUsers: users.length,
      totalReviews: reviews.length,
      byClient: Object.values(byClient),
      byLevel,
      byProduct
    }
  });
}
