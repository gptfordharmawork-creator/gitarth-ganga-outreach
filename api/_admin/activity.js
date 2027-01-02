// Admin Activity Logs endpoint (mounted in api/admin.js as /api/admin/activity).
// Supports parent-child chat inspection, per-user history, event filtering, and summary counts.
import { sameSite, apiError } from "../_util.js";
import { requireAuth } from "../_auth.js";
import { dbConfigured, dbGet, dbList } from "../_db.js";

const VALID_KINDS = new Set(["chat", "qa", "event"]);
const VALID_EVENTS = new Set(["share", "cite", "whatsapp"]);
const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

function fail(res, status, code, message) {
  if (typeof apiError === "function") return apiError(res, status, code, message);
  res.status(status).json({ ok: false, error: { code, message } });
}

function queryParam(req, name) {
  try {
    if (req.query && req.query[name] != null) return String(req.query[name]);
    const u = new URL(req.url || "/", "http://localhost");
    return u.searchParams.get(name) || "";
  } catch (e) { return ""; }
}

/* v44.75: the admin page reads a row by the database's names (parent_id, event_type, turn_count ...), this file by the other spelling.
   Every row goes out with both, so that the counts and dates on the page are no longer empty. */
const SNAKE = { parentId: "parent_id", eventType: "event_type", userEmail: "user_email", clientId: "client_id", answerText: "answer_text",
  turnCount: "turn_count", eventCount: "event_count", createdAt: "created_at", updatedAt: "updated_at" };
const both = row => { if (!row || typeof row !== "object") return row; const o = { ...row }; for (const k in SNAKE) if (k in row) o[SNAKE[k]] = row[k]; return o; };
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
      items: [],
      summary: { totalChats: 0, totalTurns: 0, shareCount: 0, citeCount: 0, whatsappCount: 0 }
    });
  }

  const isSuper = auth.accessRole === "super_admin";
  const clientFilter = isSuper ? text(queryParam(req, "clientId"), 64) : (auth.clientId || "public");
  const parentId = text(queryParam(req, "parentId"), 120);
  const uidFilter = text(queryParam(req, "uid"), 128);
  const kindFilter = text(queryParam(req, "kind"), 16).toLowerCase();
  const eventTypeFilter = text(queryParam(req, "eventType"), 24).toLowerCase();
  const qFilter = text(queryParam(req, "q"), 120).toLowerCase();
  const limit = Math.max(1, Math.min(500, Math.floor(+queryParam(req, "limit") || 150)));

  // Parent-child drill-down: return one chat parent + all child qa/event rows ascending
  if (parentId) {
    const parentRes = await dbGet(`activity_logs/${parentId}`);
    const parent = parentRes && parentRes.ok ? parentRes.data : null;
    if (!parent) return fail(res, 404, "not-found", "Chat thread not found.");
    if (!isSuper && (parent.clientId || "public") !== (auth.clientId || "public")) {
      return fail(res, 403, "forbidden", "Cannot view activity outside your client account.");
    }

    const childFilters = [{ field: "parentId", op: "==", value: parentId }];
    if (!isSuper) childFilters.push({ field: "clientId", op: "==", value: auth.clientId || "public" });
    const childrenOut = await dbList("activity_logs", {
      filters: childFilters,
      orderBy: { field: "createdAt", direction: "ASC" },
      limit: 500
    });
    if (childrenOut && childrenOut.ok === false) return res.status(500).json(childrenOut);
    const children = asItems(childrenOut);

    return res.status(200).json({
      ok: true,
      dbConfigured: true,
      parent: both(parent),
      children: children.map(both),
      total: children.length
    });
  }

  // Build summary counts across scoped activity
  const summaryFilters = [];
  if (clientFilter) summaryFilters.push({ field: "clientId", op: "==", value: clientFilter });
  if (uidFilter) summaryFilters.push({ field: "uid", op: "==", value: uidFilter });
  const allOut = await dbList("activity_logs", {
    filters: summaryFilters,
    orderBy: { field: "updatedAt", direction: "DESC" },
    limit: 500
  });
  if (allOut && allOut.ok === false) return res.status(500).json(allOut);
  const allRows = asItems(allOut);

  let totalChats = 0;
  let totalTurns = 0;
  let shareCount = 0;
  let citeCount = 0;
  let whatsappCount = 0;

  for (const row of allRows) {
    if (row.kind === "chat") {
      totalChats++;
      totalTurns += Number(row.turnCount) || 0;
    } else if (row.kind === "event") {
      if (row.eventType === "share") shareCount++;
      else if (row.eventType === "cite") citeCount++;
      else if (row.eventType === "whatsapp") whatsappCount++;
    }
  }

  // Default list: parent chats + standalone events (or filtered by kind / eventType)
  let items;
  if (kindFilter && VALID_KINDS.has(kindFilter)) {
    items = allRows.filter(r => r.kind === kindFilter);
  } else if (eventTypeFilter && VALID_EVENTS.has(eventTypeFilter)) {
    items = allRows.filter(r => r.kind === "event" && r.eventType === eventTypeFilter);
  } else {
    items = allRows.filter(r => !r.parentId && (r.kind === "chat" || r.kind === "event"));
  }

  if (eventTypeFilter && VALID_EVENTS.has(eventTypeFilter)) {
    items = items.filter(r => r.eventType === eventTypeFilter);
  }
  if (qFilter) {
    items = items.filter(r =>
      String(r.title || "").toLowerCase().includes(qFilter) ||
      String(r.question || "").toLowerCase().includes(qFilter) ||
      String(r.userEmail || "").toLowerCase().includes(qFilter) ||
      String(r.product || "").toLowerCase().includes(qFilter) ||
      String(r.page || "").toLowerCase().includes(qFilter)
    );
  }

  items = items.slice(0, limit);

  return res.status(200).json({
    ok: true,
    dbConfigured: true,
    scope: isSuper ? (clientFilter || "all") : auth.clientId,
    summary: { totalChats, totalTurns, shareCount, citeCount, whatsappCount },
    items: items.map(both),
    total: items.length
  });
}
