// Supabase Auth token verifier (zero npm dependencies).
// Supports:
//  1) Fast local HS256 verification when SUPABASE_JWT_SECRET is set.
//  2) Live verification via GET ${SUPABASE_URL}/auth/v1/user (works with ES256/RS256 asymmetric keys).
// Enriches accessRole / clientId / plan from Postgres `profiles` when DB is configured.
// Never trusts accessRole or clientId from request body, localStorage, or user_metadata.
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { apiError } from "./_util.js";
import { dbConfigured, dbGet } from "./_db.js";

const VALID_ROLES = new Set(["super_admin", "client_admin", "member"]);
const SAFE_ID_RE = /^[A-Za-z0-9._-]{1,64}$/;
const CACHE_TTL_MS = 60_000;
const CACHE_MAX = 200;

const verifyCache = new Map(); // sha256(token) -> { result, expiresAt }

function cfg() {
  return {
    url: (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, ""),
    anonKey: (process.env.SUPABASE_ANON_KEY || "").trim(),
    serviceKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim(),
    jwtSecret: (process.env.SUPABASE_JWT_SECRET || "").trim()
  };
}

function tokenKey(token) {
  return createHash("sha256").update(token).digest("hex");
}

function cacheGet(key) {
  const hit = verifyCache.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    verifyCache.delete(key);
    return null;
  }
  return hit.result;
}

function cacheSet(key, result) {
  if (verifyCache.size >= CACHE_MAX) {
    const firstKey = verifyCache.keys().next().value;
    if (firstKey !== undefined) verifyCache.delete(firstKey);
  }
  verifyCache.set(key, { result, expiresAt: Date.now() + CACHE_TTL_MS });
}

function b64urlDecode(str) {
  const norm = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm.length % 4 ? "=".repeat(4 - (norm.length % 4)) : "";
  return Buffer.from(norm + pad, "base64");
}

function b64urlEncode(buf) {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function verifyHs256Local(token, secret) {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return { ok: false, code: "malformed-token", message: "Malformed access token." };
  }
  let header, payload;
  try {
    header = JSON.parse(b64urlDecode(parts[0]).toString("utf8"));
    payload = JSON.parse(b64urlDecode(parts[1]).toString("utf8"));
  } catch {
    return { ok: false, code: "invalid-token", message: "Could not decode access token." };
  }
  if (header.alg !== "HS256") {
    return null; // Not HS256; fall back to /auth/v1/user
  }

  const signingInput = `${parts[0]}.${parts[1]}`;
  const expected = b64urlEncode(createHmac("sha256", secret).update(signingInput).digest());
  const a = Buffer.from(expected);
  const b = Buffer.from(parts[2]);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, code: "invalid-signature", message: "Token signature verification failed." };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128) {
    return { ok: false, code: "invalid-subject", message: "Token subject is invalid." };
  }
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) {
    return { ok: false, code: "token-expired", message: "Access token has expired." };
  }
  if (typeof payload.nbf === "number" && payload.nbf > nowSec + 60) {
    return { ok: false, code: "token-not-yet-valid", message: "Access token is not valid yet." };
  }
  if (typeof payload.iat === "number" && payload.iat > nowSec + 300) {
    return { ok: false, code: "invalid-iat", message: "Token issued-at time is invalid." };
  }

  return { ok: true, claims: payload };
}

async function verifyRemote(token, url, apiKey) {
  try {
    const r = await fetch(`${url}/auth/v1/user`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: apiKey
      }
    });
    if (!r.ok) {
      return { ok: false, code: r.status === 401 ? "invalid-token" : "auth-verify-failed", message: "Invalid or expired access token." };
    }
    const user = await r.json();
    if (!user || typeof user.id !== "string" || !user.id) {
      return { ok: false, code: "invalid-user", message: "Invalid Supabase user response." };
    }
    return {
      ok: true,
      claims: {
        sub: user.id,
        email: user.email || "",
        app_metadata: user.app_metadata || {},
        user_metadata: user.user_metadata || {},
        role: user.role || "authenticated"
      }
    };
  } catch {
    return { ok: false, code: "auth-unreachable", message: "Could not reach authentication service." };
  }
}

export async function verifyIdToken(token) {
  if (typeof token !== "string" || !token.trim()) {
    return { ok: false, code: "missing-token", message: "Missing bearer token." };
  }
  const clean = token.trim();
  const cKey = tokenKey(clean);
  const cached = cacheGet(cKey);
  if (cached) return cached;

  const { url, anonKey, serviceKey, jwtSecret } = cfg();
  if (jwtSecret) {
    const localRes = verifyHs256Local(clean, jwtSecret);
    if (localRes !== null) {
      if (localRes.ok) cacheSet(cKey, localRes);
      return localRes;
    }
  }

  const apiKey = anonKey || serviceKey;
  if (!url || !apiKey) {
    return { ok: false, code: "auth-not-configured", message: "Supabase Auth is not configured on this server." };
  }

  const remoteRes = await verifyRemote(clean, url, apiKey);
  if (remoteRes.ok) cacheSet(cKey, remoteRes);
  return remoteRes;
}

function extractBearer(req) {
  const h = String(req.headers?.authorization || req.headers?.Authorization || "").trim();
  if (!h) return "";
  const m = h.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : "";
}

function sanitizeClientId(raw) {
  const s = String(raw || "").trim();
  return SAFE_ID_RE.test(s) ? s : "public";
}

export async function getAuthContext(req) {
  const token = extractBearer(req);
  if (!token) {
    return {
      ok: true,
      uid: null,
      email: "",
      name: "",
      accessRole: "guest",
      clientId: "public",
      homeClientId: "public",
      plan: "free",
      guest: true,
      claims: {}
    };
  }

  const verified = await verifyIdToken(token);
  if (!verified.ok) {
    return {
      ok: false,
      code: verified.code,
      message: verified.message,
      uid: null,
      email: "",
      name: "",
      accessRole: "guest",
      clientId: "public",
      homeClientId: "public",
      plan: "free",
      guest: true,
      claims: {}
    };
  }

  const c = verified.claims;
  const uid = c.sub;
  const appMeta = c.app_metadata && typeof c.app_metadata === "object" ? c.app_metadata : {};
  const userMeta = c.user_metadata && typeof c.user_metadata === "object" ? c.user_metadata : {};

  // Fallback strictly from server-controlled app_metadata (NEVER user_metadata or request body).
  let accessRole = VALID_ROLES.has(appMeta.access_role) ? appMeta.access_role : "member";
  let homeClientId = sanitizeClientId(appMeta.client_id || "public");
  let plan = "free";
  let name = String(userMeta.full_name || userMeta.name || "").slice(0, 120);
  let suspended = false;

  if (dbConfigured()) {
    const profRes = await dbGet(`users/${uid}`);
    if (profRes.ok && profRes.exists && profRes.data) {
      const p = profRes.data;
      suspended = p.status === "suspended";   /* set in the admin console; before v44.75 nothing read it */
      if (VALID_ROLES.has(p.accessRole)) accessRole = p.accessRole;
      if (p.clientId) homeClientId = sanitizeClientId(p.clientId);
      if (p.planTier) plan = String(p.planTier).toLowerCase();
      if (p.displayName) name = String(p.displayName).slice(0, 120);
    }
  }

  let clientId = homeClientId;
  if (accessRole === "super_admin") {
    const requested = req.headers?.["x-gg-client-id"];
    if (requested && SAFE_ID_RE.test(String(requested).trim())) {
      clientId = String(requested).trim();
    }
  }

  return {
    ok: true,
    uid,
    email: String(c.email || "").toLowerCase(),
    name,
    accessRole,
    clientId,
    homeClientId,
    plan,
    guest: false,
    suspended,
    claims: c
  };
}

export async function requireAuth(req, res, opts = {}) {
  const { roles = null, allowGuest = false } = opts;
  const ctx = await getAuthContext(req);

  if (!ctx.ok) {
    apiError(res, 401, ctx.code || "unauthorized", ctx.message || "Invalid authentication token.");
    return null;
  }

  if (ctx.guest && !allowGuest) {
    apiError(res, 401, "auth-required", "Authentication is required.");
    return null;
  }

  if (ctx.suspended) {
    apiError(res, 403, "account-suspended", "This account has been suspended. Please contact the institute.");
    return null;
  }

  if (Array.isArray(roles) && roles.length > 0 && !roles.includes(ctx.accessRole)) {
    apiError(res, 403, "forbidden", "You do not have permission for this action.");
    return null;
  }

  return ctx;
}
