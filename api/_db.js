// Lightweight Supabase PostgREST client (zero npm dependencies).
// Uses SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (server-side only, never exposed to browser).
// Gracefully returns { ok: false, code: 'db-not-configured' } when env vars are absent.
import { randomUUID } from "node:crypto";

export const TABLE_MAP = {
  users: "profiles",
  profiles: "profiles",
  clients: "clients",
  subscriptions: "subscriptions",
  reviews: "reviews",
  admin_logs: "admin_logs",
  settings: "settings",
  conversations: "conversations",
  notes_papers: "notes_papers",
  bookmarks: "bookmarks",
  read_log: "read_log",
  usage_daily: "usage_daily",
  activity_logs: "activity_logs"
};

const FIELD_TO_DB = {
  accessRole: "access_role",
  clientId: "client_id",
  readerRole: "reader_role",
  planTier: "plan_tier",
  displayName: "display_name",
  lastSeenAt: "last_seen_at",
  createdAt: "created_at",
  updatedAt: "updated_at",
  updatedBy: "updated_by",
  seatLimit: "seat_limit",
  scopeType: "scope_type",
  scopeId: "scope_id",
  billingMode: "billing_mode",
  receiptEmail: "receipt_email",
  startedAt: "started_at",
  expiresAt: "expires_at",
  userEmail: "user_email",
  answerSnippet: "answer_snippet",
  citedSources: "cited_sources",
  wrongRefs: "wrong_refs",
  suggestedRef: "suggested_ref",
  sumRole: "sum_role",
  adminNotes: "admin_notes",
  actorUid: "actor_uid",
  actorEmail: "actor_email",
  actorRole: "actor_role",
  targetType: "target_type",
  targetId: "target_id",
  before: "before_data",
  after: "after_data",
  parentId: "parent_id",
  eventType: "event_type",
  answerText: "answer_text",
  turnCount: "turn_count",
  eventCount: "event_count"
};

const FIELD_FROM_DB = Object.fromEntries(
  Object.entries(FIELD_TO_DB).map(([camel, snake]) => [snake, camel])
);

function camelToSnake(key) {
  if (FIELD_TO_DB[key]) return FIELD_TO_DB[key];
  return String(key).replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
}

function snakeToCamel(key) {
  if (FIELD_FROM_DB[key]) return FIELD_FROM_DB[key];
  return String(key).replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function toDbObj(table, obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (v === undefined) continue;
    let col = camelToSnake(k);
    if (table === "admin_logs") {
      if (k === "clientId" || k === "actorClientId") col = "actor_client_id";
      else if (k === "at") col = "created_at";
    }
    out[col] = v;
  }
  return out;
}

function fromDbObj(table, row) {
  if (!row || typeof row !== "object") return null;
  const out = {};
  for (const [col, v] of Object.entries(row)) {
    let key = snakeToCamel(col);
    if (table === "admin_logs") {
      if (col === "actor_client_id") key = "clientId";
      else if (col === "created_at") key = "at";
    }
    out[key] = v;
  }
  return out;
}

function env() {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  return { url, key };
}

export function dbConfigured() {
  const { url, key } = env();
  return Boolean(url && key);
}

function notConfigured() {
  return {
    ok: false,
    code: "db-not-configured",
    dbConfigured: false,
    message: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel."
  };
}

function resolveTable(name) {
  const key = String(name || "").trim().replace(/^\/+|\/+$/g, "");
  return TABLE_MAP[key] || null;
}

function parsePath(path) {
  const parts = String(path || "").replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
  if (parts.length < 2) return null;
  const table = resolveTable(parts[0]);
  if (!table) return null;
  const id = parts.slice(1).join("/");
  return { table, id };
}

function restHeaders(key, extra = {}) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    ...extra
  };
}

async function sbFetch(url, options = {}) {
  const r = await fetch(url, options);
  const text = await r.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = null; }
  return { ok: r.ok, status: r.status, data: json, raw: text };
}

export async function dbGet(path) {
  if (!dbConfigured()) return notConfigured();
  const parsed = parsePath(path);
  if (!parsed) return { ok: false, code: "invalid-path", message: "Invalid database path." };
  const { url, key } = env();
  const { table, id } = parsed;
  try {
    const qs = `id=eq.${encodeURIComponent(id)}&limit=1`;
    const r = await sbFetch(`${url}/rest/v1/${table}?${qs}`, {
      method: "GET",
      headers: restHeaders(key)
    });
    if (!r.ok) {
      return { ok: false, code: `db-error-${r.status}`, message: r.data?.message || "Database read failed." };
    }
    const rows = Array.isArray(r.data) ? r.data : [];
    if (!rows.length) return { ok: true, exists: false, data: null };
    return { ok: true, exists: true, data: fromDbObj(table, rows[0]) };
  } catch (e) {
    return { ok: false, code: "db-error", message: String(e?.message || e) };
  }
}

export async function dbSet(path, data, merge = false) {
  if (!dbConfigured()) return notConfigured();
  const parsed = parsePath(path);
  if (!parsed) return { ok: false, code: "invalid-path", message: "Invalid database path." };
  const { url, key } = env();
  const { table, id } = parsed;
  try {
    const payload = { ...toDbObj(table, data), id };
    const r = await sbFetch(`${url}/rest/v1/${table}?on_conflict=id`, {
      method: "POST",
      /* an upsert on the primary key: the columns sent replace the stored ones, the others stay (the flag "merge" is kept for the callers; both ways did this already) */
      headers: restHeaders(key, { Prefer: "resolution=merge-duplicates,return=representation" }),
      body: JSON.stringify(payload)
    });
    if (!r.ok) {
      return { ok: false, code: `db-error-${r.status}`, message: r.data?.message || "Database write failed." };
    }
    const row = Array.isArray(r.data) ? r.data[0] : r.data;
    return { ok: true, data: row ? fromDbObj(table, row) : { id, ...data } };
  } catch (e) {
    return { ok: false, code: "db-error", message: String(e?.message || e) };
  }
}

/* Many rows of one table in one request (cloud sync). Every row must carry the same fields (PostgREST asks for that) and its own id.
   Rows that exist are replaced in the columns sent. Nothing comes back but how it went. */
export async function dbUpsertMany(collection, rows) {
  if (!dbConfigured()) return notConfigured();
  const table = resolveTable(collection);
  if (!table) return { ok: false, code: "invalid-collection", message: "Unknown database collection." };
  const list = (Array.isArray(rows) ? rows : []).map(r => toDbObj(table, r)).filter(r => r && r.id);
  if (!list.length) return { ok: true, count: 0 };
  const { url, key } = env();
  try {
    const r = await sbFetch(`${url}/rest/v1/${table}?on_conflict=id`, {
      method: "POST",
      headers: restHeaders(key, { Prefer: "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify(list)
    });
    if (!r.ok) return { ok: false, code: `db-error-${r.status}`, message: r.data?.message || "Database write failed." };
    return { ok: true, count: list.length };
  } catch (e) {
    return { ok: false, code: "db-error", message: String(e?.message || e) };
  }
}

export async function dbAdd(collection, data) {
  if (!dbConfigured()) return notConfigured();
  const table = resolveTable(collection);
  if (!table) return { ok: false, code: "invalid-collection", message: "Unknown database collection." };
  const { url, key } = env();
  try {
    const dbData = toDbObj(table, data);
    if (!dbData.id && table !== "profiles") {
      dbData.id = randomUUID();
    }
    const r = await sbFetch(`${url}/rest/v1/${table}`, {
      method: "POST",
      headers: restHeaders(key, { Prefer: "return=representation" }),
      body: JSON.stringify(dbData)
    });
    if (!r.ok) {
      return { ok: false, code: `db-error-${r.status}`, message: r.data?.message || "Database create failed." };
    }
    const row = Array.isArray(r.data) ? r.data[0] : r.data;
    return { ok: true, data: row ? fromDbObj(table, row) : fromDbObj(table, dbData) };
  } catch (e) {
    return { ok: false, code: "db-error", message: String(e?.message || e) };
  }
}

export async function dbUpdate(path, data) {
  if (!dbConfigured()) return notConfigured();
  const parsed = parsePath(path);
  if (!parsed) return { ok: false, code: "invalid-path", message: "Invalid database path." };
  const { url, key } = env();
  const { table, id } = parsed;
  try {
    const payload = toDbObj(table, data);
    delete payload.id;
    const r = await sbFetch(`${url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: restHeaders(key, { Prefer: "return=representation" }),
      body: JSON.stringify(payload)
    });
    if (!r.ok) {
      return { ok: false, code: `db-error-${r.status}`, message: r.data?.message || "Database update failed." };
    }
    const row = Array.isArray(r.data) ? r.data[0] : r.data;
    if (!row) return { ok: false, code: "not-found", message: "Record not found." };
    return { ok: true, data: fromDbObj(table, row) };
  } catch (e) {
    return { ok: false, code: "db-error", message: String(e?.message || e) };
  }
}

export async function dbDelete(path) {
  if (!dbConfigured()) return notConfigured();
  const parsed = parsePath(path);
  if (!parsed) return { ok: false, code: "invalid-path", message: "Invalid database path." };
  const { url, key } = env();
  const { table, id } = parsed;
  try {
    const r = await sbFetch(`${url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: restHeaders(key)
    });
    if (!r.ok && r.status !== 404) {
      return { ok: false, code: `db-error-${r.status}`, message: r.data?.message || "Database delete failed." };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, code: "db-error", message: String(e?.message || e) };
  }
}

const OP_MAP = {
  "==": "eq",
  "!=": "neq",
  "<": "lt",
  "<=": "lte",
  ">": "gt",
  ">=": "gte",
  in: "in",
  is: "is"
};

export async function dbList(collection, opts = {}) {
  if (!dbConfigured()) return notConfigured();
  const table = resolveTable(collection);
  if (!table) return { ok: false, code: "invalid-collection", message: "Unknown database collection." };
  const { filters = [], orderBy = null, limit = 100 } = opts;
  const { url, key } = env();
  try {
    const params = new URLSearchParams();
    params.set("select", "*");
    const capped = Math.max(1, Math.min(500, Math.floor(Number(limit) || 100)));
    params.set("limit", String(capped));

    for (const f of Array.isArray(filters) ? filters : []) {
      if (!f || !f.field || !OP_MAP[f.op]) continue;
      let col = camelToSnake(f.field);
      if (table === "admin_logs") {
        if (f.field === "clientId" || f.field === "actorClientId") col = "actor_client_id";
        else if (f.field === "at") col = "created_at";
      }
      if (f.op === "is" && (f.value === null || f.value === "null")) {
        params.append(col, "is.null");
      } else if (f.op === "in" && Array.isArray(f.value)) {
        const vals = f.value.map(v => String(v).replace(/[(),]/g, "")).join(",");
        params.append(col, `in.(${vals})`);
      } else {
        params.append(col, `${OP_MAP[f.op]}.${String(f.value)}`);
      }
    }

    if (orderBy && orderBy.field) {
      let col = camelToSnake(orderBy.field);
      if (table === "admin_logs" && orderBy.field === "at") col = "created_at";
      const dir = String(orderBy.direction || "DESC").toUpperCase() === "ASC" ? "asc" : "desc";
      params.set("order", `${col}.${dir}`);
    }

    const r = await sbFetch(`${url}/rest/v1/${table}?${params.toString()}`, {
      method: "GET",
      headers: restHeaders(key)
    });
    if (!r.ok) {
      return { ok: false, code: `db-error-${r.status}`, message: r.data?.message || "Database query failed." };
    }
    const rows = Array.isArray(r.data) ? r.data : [];
    return { ok: true, items: rows.map(row => fromDbObj(table, row)).filter(Boolean) };
  } catch (e) {
    return { ok: false, code: "db-error", message: String(e?.message || e) };
  }
}

export async function auditLog(ctx, action, targetType, targetId, before = null, after = null) {
  if (!dbConfigured()) return notConfigured();
  const entry = {
    id: randomUUID(),
    actorUid: ctx?.uid || "system",
    actorEmail: ctx?.email || "",
    actorRole: ctx?.accessRole || "guest",
    clientId: ctx?.clientId || "public",
    action: String(action || "unknown").slice(0, 80),
    targetType: String(targetType || "unknown").slice(0, 60),
    targetId: String(targetId || "").slice(0, 128),
    before: before ?? null,
    after: after ?? null,
    at: new Date().toISOString()
  };
  return dbAdd("admin_logs", entry);
}
