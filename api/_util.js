// Shared helpers for the OpenRouter proxy functions (v39: G4-b).
export function getKey() {
  return (process.env.OPENROUTER_API_KEY || "").trim();
}

/* ---------- v43 Batch 1A: limits from their own file ----------
   Order: an environment variable of the same name (Vercel / system) if set, then limits.config in the site folder
   (plain text, NAME=number per line, no name may start with .env), then the built-in default. The file is read on
   every call (it is tiny) so a change is seen at once, without a restart. On Vercel the file is normally absent
   (it is never zipped), so the environment variable or the default applies. */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const SITE_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
/* v44.75 (2 Jan 2027): the limits are ON by default. Before, every one was 0, and /api/chat answered anybody, as often as they liked, with the strongest
   engine on the institute's credit (a request without Origin passes the same-site check, so that check alone never stopped a script).
   The numbers are far above what a reader needs (one question makes about six calls; 600 an hour is a question every 36 seconds, all hour), so no reader
   meets them; they bound what ONE caller can spend. A signed-in reader is counted by account, everybody else by address. 0 still means "no limit":
   set the variable of the same name in Vercel (or limits.config beside server.py) to change one. */
const DEFAULTS = { RATE_LIMIT_PER_HOUR: 600, RATE_LIMIT_MIN: 0, RATE_LIMIT_MODERATE: 300, RATE_LIMIT_MAX: 120, MAX_TOKENS: 9000, ALLOW_MODEL_PICK: 0,
  WIDER_KNOWLEDGE: 0, WEB_SEARCH: 0, WHY_LINE: 0, SOURCES_FILE_ONLY: 0, RATE_LIMIT_ARTICLE: 600, RATE_LIMIT_KAL: 600, RATE_LIMIT_VERIFY: 600,
  /* what is WRITTEN for a visitor in an hour: reports and feedback, the activity log, plan changes, cloud sync */
  WRITE_LIMIT_FEEDBACK: 40, WRITE_LIMIT_EVENTS: 900, WRITE_LIMIT_PLAN: 30, WRITE_LIMIT_SYNC: 240 };
function fileSettings() {
  const out = {};
  for (const dir of [SITE_DIR, process.cwd()]) {
    let txt = "";
    try { txt = readFileSync(join(dir, "limits.config"), "utf8"); } catch (e) { continue; }
    for (const raw of txt.split(/\r?\n/)) {
      const line = raw.replace(/^\uFEFF/, "").trim();
      if (!line || line.startsWith("#")) continue;
      const m = line.match(/^([A-Z_][A-Z0-9_]*)\s*=\s*(\d+)\s*$/);
      if (m && !m[1].startsWith("ENV")) out[m[1]] = +m[2];
    }
    break;
  }
  return out;
}
export function setting(name) {
  const env = (process.env[name] || "").trim();
  if (/^\d+$/.test(env)) return +env;
  const f = fileSettings();
  if (name in f) return f[name];
  return DEFAULTS[name];
}
export function settingSource(name) {
  if (/^\d+$/.test((process.env[name] || "").trim())) return "environment";
  return (name in fileSettings()) ? "limits.config" : "default";
}
export function limitPerHour() { return setting("RATE_LIMIT_PER_HOUR"); }

/* ---------- v43 round 11: the approved sites for the web section ----------
   books/sources.json (editable), else books/sources.default.json (shipped). A malformed file is ignored (malformed: true is
   reported by /api/health). The domains go to the web plugin as include_domains on the first search pass. */
function validSite(x) { return !!x && typeof x === "object" && typeof x.domain === "string" && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(x.domain) && (x.use === "answer" || x.use === "verify") && (x.path == null || (typeof x.path === "string" && x.path.startsWith("/"))); }
export function sourcesList(dir = SITE_DIR) {
  let malformed = false;
  for (const name of ["sources.json", "sources.default.json"]) {
    let txt; try { txt = readFileSync(join(dir, "books", name), "utf8"); } catch (e) { continue; }
    try { const o = JSON.parse(txt.replace(/^\uFEFF/, "")); if (o && Array.isArray(o.sites) && o.sites.length && o.sites.every(validSite)) return { domains: o.sites.map(s => s.domain.toLowerCase().replace(/^www\./, "") + (s.path || "")), from: name, malformed, n: o.sites.length }; } catch (e) {}
    if (name === "sources.json") malformed = true;
  }
  return { domains: [], from: "none", malformed, n: 0 };
}
export function maxTokensCap() { return setting("MAX_TOKENS"); }

/* ---------- Which models the server will call on the institute's credit ----------
   Anything not on this list is replaced by the first entry, so a tampered page
   cannot pick an expensive model. Keep this in step with AI.primary / MODELS in
   kosh.js (the client lists are a menu; this list is the law). */
export const ALLOWED_MODELS = [
  // the page's paid chain (billed to the key's credit), in the order the page tries them
  "anthropic/claude-haiku-5.5", "anthropic/claude-haiku-4.5", "anthropic/claude-sonnet-5.6", "anthropic/claude-opus-5.6",   // v44.44: Claude at every level (owner's word of 31 Dec 2026)
  "openai/gpt-4.1-mini", "google/gemini-2.5-flash",
  "anthropic/claude-sonnet-5.5",   // v43 Batch 1C (test copy): the stronger engine of the picker / Compare engines; $2 / $10 per million tokens
  // paid open-weight models: no request cap, a few paise per question (diagnose.html tests them; drop any that 404 there)
  "deepseek/deepseek-chat-v3-0324", "deepseek/deepseek-chat-v3.2", "minimax/minimax-m2", "minimax/minimax-m2.5",
  "qwen/qwen3-235b-a22b-2507", "qwen/qwen3-30b-a3b",
  // free fallbacks (request-capped per account) - KEEP IN STEP with kosh.js: a model the page sends that is not here is silently swapped
  "openrouter/free"
];
export const MAX_TOKENS_CAP = 9000;      // v43 Batch 1B: the built-in default; the cap in force is maxTokensCap() (env MAX_TOKENS, then limits.config, then this)
export const MAX_BODY_BYTES = 120 * 1024; // the prompt + retrieved passages fit comfortably

/* ---------- Same-site check ----------
   Browsers send Origin on cross-site POSTs and on same-site POSTs; curl sends
   none. We accept requests that carry our own origin (or none at all — some
   privacy extensions strip it) and refuse any other site. This stops other
   websites from using /api/chat as a free OpenRouter proxy on our bill. The
   site's own hosts: the production domain, this project's own vercel.app addresses, localhost. */
export function sameSite(req) {
  const origin = req.headers.origin || "";
  if (!origin) {
    const ref = req.headers.referer || "";
    if (!ref) return true;                       // no browser signal at all: let the rate limit handle it
    return allowedHost(hostOf(ref));
  }
  return allowedHost(hostOf(origin));
}
function hostOf(u) { try { return new URL(u).host; } catch (e) { return ""; } }
/* v44.14: anyone can have a *.vercel.app address, so only this project's own are accepted: the public one, and the addresses
   Vercel itself gives this deployment (its preview links). Another address of the owner's goes into ALLOWED_ORIGINS. */
function ownVercelHosts() {
  return ["gitarth-ganga-outreach.vercel.app", process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL].filter(Boolean);
}
function allowedHost(host) {
  if (!host) return false;
  /* v44.75: an entry may be written as a host ("kosh.example.org") or as an address ("https://kosh.example.org"), as README-DEPLOY.md shows it; the second never matched before */
  const extra = (process.env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")).filter(Boolean);
  if (extra.some(h => host === h || host.endsWith("." + h))) return true;
  return host === "gitarthganga.com" || host.endsWith(".gitarthganga.com") ||
         ownVercelHosts().includes(host) || /^localhost(:\d+)?$/.test(host) || /^127\.0\.0\.1(:\d+)?$/.test(host);
}

/* ---------- Rate limit, per visitor ----------
   Two keys: the caller's IP, and a visitor id the page sends (a random id kept
   in its browser). Counts live in this function instance's memory — Vercel may
   run several instances, so this is a soft limit (each instance counts its own
   share). It bounds the worst case; it is not accounting. For a hard, shared
   limit use Upstash Redis (see the v39 security document). */
const WINDOW_MS = 60 * 60 * 1000;
const buckets = new Map();
function hit(key, limit, now) {
  let b = buckets.get(key);
  if (!b || b.reset <= now) { b = { n: 0, reset: now + WINDOW_MS }; buckets.set(key, b); }
  b.n++;
  return { over: b.n > limit, remaining: Math.max(0, limit - b.n), reset: b.reset };
}
/* v43 levels: counts per visitor id and per IP, overall (RATE_LIMIT_PER_HOUR) and per answer level (RATE_LIMIT_MIN /
   MODERATE / MAX). A second attempt at the same question (attempt >= 1) is counted in its own bucket of the same size,
   so a retry never uses up a question. All limits are read on every request (environment, then limits.config, then default). */
/* the caller's address: Vercel writes x-real-ip itself; x-forwarded-for is the fallback (its first entry) */
export function clientIp(req) {
  const h = (req && req.headers) || {};
  return String(h["x-real-ip"] || h["x-forwarded-for"] || req?.socket?.remoteAddress || "?").split(",")[0].trim().slice(0, 64) || "?";
}
/* opts.uid: a signed-in reader is counted by account, so that a classroom behind one address does not share one count.
   opts.overall: the hourly limit the admin saved (api/_settings.js), when there is one. */
export function rateLimit(req, opts) {
  opts = opts || {};
  const now = Date.now();
  const ip = clientIp(req);
  const vid = String(req.headers["x-gg-visitor"] || "").slice(0, 64);
  const who = opts.uid ? ["u:" + String(opts.uid).slice(0, 64)] : ["ip:" + ip].concat(vid ? ["v:" + vid] : []);
  const level = LEVELS.includes(opts.level) ? opts.level : null;
  const retry = (+opts.attempt || 0) > 0;
  const overall = Number.isFinite(opts.overall) && opts.overall >= 0 ? Math.floor(opts.overall) : limitPerHour();
  const checks = [];
  for (const w of who) {
    if (opts.search) { checks.push([w + "|search", overall * 3, "hour"]); continue; }   /* v44.16: up to three meaning searches for each question of the hour */
    if (opts.verify) { checks.push([w + "|verify", setting("RATE_LIMIT_VERIFY"), "verify"]); continue; }   /* v44.25: the second check of an answer; when it is used up the answer is shown without it */
    if (opts.kal) { checks.push([w + "|kal", setting("RATE_LIMIT_KAL"), "kal"]); continue; }   /* v44.17: the Aagam Kalanidhan part of an answer */
    if (opts.section) { checks.push([w + "|article", setting("RATE_LIMIT_ARTICLE"), "article"]); continue; }   /* v44.16: an article counts as one question (its outline); its sections have their own bucket */
    checks.push([w + (retry ? "|retry" : ""), overall, "hour"]);
    if (level && !retry) checks.push([w + "|L:" + level, setting("RATE_LIMIT_" + level.toUpperCase()), "level"]);
  }
  let worst = { ok: true, remaining: Infinity, reset: now + WINDOW_MS, scope: "" };
  for (const [k, lim, scope] of checks) {
    if (!lim) continue;   /* v44.32: 0 = no limit */
    const r = hit(k, lim, now);
    if (r.over && (worst.ok || scope === "hour")) worst = { ok: false, remaining: 0, reset: r.reset, scope };   /* the hour wins: another level would not help */
    else if (worst.ok && r.remaining < worst.remaining) worst = { ok: true, remaining: r.remaining, reset: r.reset, scope };
  }
  if (worst.remaining === Infinity) worst.remaining = null;
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
  return worst;
}

/* What one visitor may WRITE in an hour (reports, activity log, plan changes, cloud sync). These addresses take a post from anybody, so without a count
   a script could fill the database. Apart from the limits on questions: switching those off leaves these on. name = FEEDBACK | EVENTS | PLAN | SYNC. */
export function writeLimit(req, name, uid) {
  const lim = setting("WRITE_LIMIT_" + name);
  if (!lim) return { ok: true, reset: 0 };
  const now = Date.now(), r = hit((uid ? "u:" + String(uid).slice(0, 64) : "ip:" + clientIp(req)) + "|w:" + name, lim, now);
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
  return { ok: !r.over, reset: r.reset };
}
/* a small object of the page's own (meta): kept only when it is an object and short; else {} */
export function smallObject(x, max = 4000) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return {};
  try { return JSON.stringify(x).length <= max ? x : {}; } catch (e) { return {}; }
}

/* ---------- v41 (N5): testing mode ----------
   When ACCESS_CODES is set (comma-separated), every /api/chat call must carry one of the codes in
   X-GG-Access. One level for every tester; nothing to tamper with in the browser. */
export const ACCESS_CODES = (process.env.ACCESS_CODES || "").split(",").map(s => s.trim()).filter(Boolean);
export function accessOk(req){ if (!ACCESS_CODES.length) return true; const c = String(req.headers["x-gg-access"] || "").trim(); return !!c && ACCESS_CODES.includes(c); }


/* ---------- v43 levels: which engines answer at each level ----------
   Environment variable LEVEL_MIN / LEVEL_MODERATE / LEVEL_MAX (comma-separated engine ids) first, then levels.config in
   the site folder, then the defaults below. Only engines on ALLOWED_MODELS are used, never the free model. */
export const LEVELS = ["min", "moderate", "max"];
const LEVEL_DEFAULTS = {
  min: ["anthropic/claude-haiku-5.5", "anthropic/claude-haiku-4.5", "anthropic/claude-sonnet-5.6"],   // v44.44: the first; the next on each further attempt
  moderate: ["anthropic/claude-sonnet-5.6", "anthropic/claude-haiku-5.5"],
  max: ["anthropic/claude-opus-5.6", "anthropic/claude-sonnet-5.6"],
  check: ["anthropic/claude-sonnet-5.6"]   // v44.48: no level of the page; the engine that checks the finished text (kind "check")
};
function levelsFile() {
  const out = {};
  for (const dir of [SITE_DIR, process.cwd()]) {
    let txt = "";
    try { txt = readFileSync(join(dir, "levels.config"), "utf8"); } catch (e) { continue; }
    for (const raw of txt.split(/\r?\n/)) {
      const line = raw.replace(/^﻿/, "").trim();
      const m = line.match(/^(LEVEL_[A-Z]+)\s*=\s*(.+)$/);
      if (m) out[m[1]] = m[2];
    }
    break;
  }
  return out;
}
/* v44.44: what a Claude engine takes. It refuses a temperature, and from 5 on it thinks before it writes; the thinking counts in max_tokens, so a short
   call would come back empty. It is kept low, and room for it is added to what the page asked. Other engines are sent what they were sent before. The same in server.py */
export function shape(body, kind) {
  if (!/^anthropic\//.test(body.model)) return body;
  delete body.temperature;
  if (/claude-(haiku|sonnet|opus)-5/.test(body.model)) {
    const deep = /haiku/.test(body.model) && !/^(route|verify|beyond|answer|check)$/.test(kind || "");   /* v44.48: answer = by the numbers of the sentences (gg-mind.js): short, so little thinking is enough */
    body.reasoning = { effort: deep ? "medium" : "low", exclude: true };
    body.max_tokens += deep ? 6000 : 3000;
  }
  return body;
}
export function apiError(res, status, code, message, extra = {}) {
  res.status(status).json({ ok: false, error: { code, message, ...extra } });
}

export function levelModels(level) {
  if (!LEVELS.includes(level) && level !== "check") level = "min";
  const name = "LEVEL_" + level.toUpperCase();
  const raw = (process.env[name] || "").trim() || levelsFile()[name] || "";
  let list = raw ? raw.split(",").map(x => x.trim()).filter(Boolean) : LEVEL_DEFAULTS[level].slice();
  list = list.filter(m => ALLOWED_MODELS.includes(m) && m !== "openrouter/free" && !m.endsWith(":free"));
  return list.length ? list : LEVEL_DEFAULTS[level].slice();
}
