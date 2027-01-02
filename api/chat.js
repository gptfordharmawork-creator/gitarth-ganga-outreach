import { getKey, ALLOWED_MODELS, maxTokensCap, MAX_BODY_BYTES, sameSite, rateLimit, accessOk, LEVELS, levelModels, setting, sourcesList, shape, clientIp, limitPerHour } from "./_util.js";
import { runtimeSettings, paywallModeOf, guestAskOf } from "./_settings.js";
import { checkRateLimit, sharedLimits } from "./_rate.js";
import { getAuthContext } from "./_auth.js";
import { dbConfigured, dbGet, dbSet } from "./_db.js";
import { checkEntitlement } from "./_entitlements.js";
import { hybridSearch, askedFor, MAX_QUERY, loadBooks, openBooks, contents } from "./_search.js";
import { everyPlace } from "./_all.js";
import { mind, sourcesOf, thinkPrompt } from "./_mind.js";
import { loadText } from "./_text.js";
import { keyOf, kept, keep } from "./_cache.js";

const OR_CHAT = "https://openrouter.ai/api/v1/chat/completions";

const DAILY_MEM = new Map();
function dailyMemCount(key, dateKey) {
  const k = `${key}|${dateKey}`;
  if (DAILY_MEM.size > 5000) DAILY_MEM.clear();
  return DAILY_MEM.get(k) || 0;
}
function dailyMemBump(key, dateKey) {
  const k = `${key}|${dateKey}`;
  DAILY_MEM.set(k, (DAILY_MEM.get(k) || 0) + 1);
}
async function bumpUsageDaily(authCtx) {
  if (!dbConfigured() || !authCtx || !authCtx.ok || authCtx.guest || !authCtx.uid) return;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const id = `${authCtx.uid}_${today}`;
    const uRes = await dbGet(`usage_daily/${id}`);
    const uDoc = uRes && uRes.ok ? uRes.data : null;
    const prev = uDoc && Number.isFinite(+(uDoc.count ?? uDoc.questions)) ? Math.max(0, Math.floor(+(uDoc.count ?? uDoc.questions))) : 0;
    await dbSet(`usage_daily/${id}`, {
      id,
      uid: authCtx.uid,
      clientId: authCtx.clientId || "public",
      date: today,
      count: prev + 1,
      updatedAt: new Date().toISOString()
    }, true);
  } catch (e) { /* non-blocking usage tracking */ }
}

export const config = { api: { bodyParser: false } };

async function readBody(req, cap) {
  const chunks = []; let n = 0;
  for await (const chunk of req) { n += chunk.length; if (n > cap) throw new Error("too-large"); chunks.push(chunk); }
  return Buffer.concat(chunks);
}

let BUILD = ""; const build = from => keyOf(BUILD ||= loadText().raw.stamp, thinkPrompt(from));   /* a new index or a new instruction makes the kept readings old */
/* a reply worth keeping: complete, and with an answer in it */
function whole(data, kind) {
  try { const c = JSON.parse(data).choices[0], t = String(c.message.content || ""); if (c.finish_reason !== "stop" || t.length < 2) return false; return kind !== "answer" || (/"points"\s*:\s*\[\s*\{/.test(t) && !/"fit"\s*:\s*"none"/.test(t)); } catch (e) { return false; }
}

/* G4-b (v39): the server, not the page, decides what reaches OpenRouter.
   - same-site only: other websites cannot spend the institute's credit
   - a per-visitor, per-hour rate limit bounds the worst case (v43: also per answer level)
   - v43 levels: the page sends only a level name (min / moderate / max) and the attempt number; the engine comes from
     levelModels(level) (levels.config). A model id from the page is honoured only when ALLOW_MODEL_PICK=1 (test copy).
   - a max_tokens cap: a tampered page cannot ask for an enormous answer
   - an engine's reply is never streamed to the page: nothing is shown before it is checked. Only the first passages found, the books' own words, go ahead (v44.49, kind: mind)
   - on the live build the reply carries no engine name */
async function logLlmTelemetry(req, authCtx, meta) {
  if (!dbConfigured()) return;
  try {
    const id = meta.generation_id || ("gen-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
    const country = String((req.headers && req.headers["x-vercel-ip-country"]) || "").slice(0, 8);
    const city = String((req.headers && req.headers["x-vercel-ip-city"]) || "").slice(0, 64);
    await dbSet(`activity_logs/${id}`, {
      id,
      parentId: meta.chatId || null,
      kind: "event",
      eventType: "llm_call",
      uid: (authCtx && authCtx.ok && !authCtx.guest) ? authCtx.uid : null,
      userEmail: (authCtx && authCtx.email) || null,
      clientId: (authCtx && authCtx.clientId) || "public",
      product: meta.kind || "chat",
      page: String(req.headers && req.headers.referer || "").slice(0, 180),
      title: meta.model_permaslug || meta.level || "llm_call",
      model: meta.model_permaslug || "",
      level: meta.level || "",
      meta: {
        generation_id: meta.generation_id || id,
        cost_total: meta.cost_total ?? null,
        cost_cache: meta.cost_cache ?? null,
        tokens_prompt: meta.tokens_prompt ?? 0,
        tokens_completion: meta.tokens_completion ?? 0,
        tokens_reasoning: meta.tokens_reasoning ?? 0,
        tokens_cached: meta.tokens_cached ?? 0,
        model_permaslug: meta.model_permaslug || "",
        provider_name: meta.provider_name || "",
        streamed: false,
        finish_reason_normalized: meta.finish_reason_normalized || "",
        generation_time_ms: meta.generation_time_ms ?? 0,
        country,
        city,
        app_name: "Gitarth Ganga - Arya Yug Vishay Kosh",
        kind: meta.kind || "chat"
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, true);
  } catch (e) {}
}

export default async function handler(req, res) {
  if (req.method !== "POST") { res.status(404).json({ error: { message: "not found" } }); return; }
  if (!sameSite(req)) { res.status(403).json({ error: { message: "This endpoint serves gitarthganga.com only." } }); return; }
  if (!accessOk(req)) { res.status(403).json({ error: { code: "access", message: "This copy of the Kosh is in testing; an access code is required." } }); return; }

  const authCtx = await getAuthContext(req);
  const saved = await runtimeSettings();   /* v44.75: what the admin console saved (paywall mode, guests, hourly limit, plan limits) is now in force */
  const allowGuest = guestAskOf(saved);
  if (!allowGuest && (!authCtx || authCtx.guest || !authCtx.uid)) {
    res.status(401).json({ error: { code: "auth-required", message: "Please sign in to ask questions." } });
    return;
  }
  if (authCtx && authCtx.suspended) {   /* v44.75: "suspended" in the admin console did nothing before */
    res.status(403).json({ error: { code: "account-suspended", message: "This account has been suspended. Please contact the institute." } });
    return;
  }
  const signedUid = authCtx && authCtx.ok && !authCtx.guest && authCtx.uid ? authCtx.uid : "";

  let payload;
  try { payload = JSON.parse((await readBody(req, MAX_BODY_BYTES)).toString("utf8")); }
  catch (e) { res.status(e.message === "too-large" ? 413 : 400).json({ error: { message: e.message === "too-large" ? "Request too large" : "Bad request" } }); return; }

  const route = payload.kind === "route";   /* v43 round 10: the routing call - always the Min engine, counted like a retry */
  const level = route ? (payload.level === "moderate" ? "moderate" : "min") : (LEVELS.includes(payload.level) ? payload.level : "min");   /* v43 round 13: the second reading of a question runs at Moderate */
  const attempt = Math.max(0, Math.min(3, Math.floor(+payload.attempt || 0)));
  /* v43 round 9: the Beyond-the-Kosh call (kind: beyond) is allowed only where WIDER_KNOWLEDGE=1 (web search: WEB_SEARCH=1 as well);
     it is counted like a retry, so it never uses up one of the hour's questions */
  const beyond = payload.kind === "beyond";
  if (beyond && setting("WIDER_KNOWLEDGE") !== 1) { res.status(403).json({ error: { code: "wider-off", message: "The wider-knowledge section is switched off on this server." } }); return; }
  const web = beyond && payload.web === true;
  if (web && setting("WEB_SEARCH") !== 1) { res.status(403).json({ error: { code: "web-off", message: "Web search is switched off on this server." } }); return; }
  const entOpts = { mode: paywallModeOf(saved), planOverrides: saved.planOverrides };
  if (entOpts.mode === "enforced") {
    const isSignedIn = Boolean(authCtx && authCtx.ok && !authCtx.guest && authCtx.uid);
    let activePlan = (authCtx && (authCtx.plan || authCtx.planId)) || "free";
    const today = new Date().toISOString().slice(0, 10);
    const visitorIp = clientIp(req);
    const usageKey = isSignedIn ? `u:${authCtx.uid}` : `ip:${visitorIp}`;

    if (dbConfigured() && isSignedIn) {
      try {
        const subRes = await dbGet(`subscriptions/${authCtx.uid}`);
        const sub = subRes && subRes.ok ? subRes.data : null;
        if (sub && sub.plan && sub.active !== false) activePlan = sub.plan;
      } catch (e) { /* keep token/default */ }
    }
    const baseCtx = { ...(authCtx || { accessRole: "guest", clientId: "public", guest: true }), plan: activePlan, planId: activePlan };
    if (!beyond && payload.kind !== "search" && payload.kind !== "all" && payload.kind !== "verify" && payload.kind !== "check" && attempt === 0) {
      // Never trust client-supplied dailyUsed to bypass limits when enforced.
      let usedToday = dailyMemCount(usageKey, today);
      if (dbConfigured() && isSignedIn) {
        try {
          const uRes = await dbGet(`usage_daily/${authCtx.uid}_${today}`);
          const uDoc = uRes && uRes.ok ? uRes.data : null;
          const dbCount = uDoc ? (uDoc.count ?? uDoc.questions) : null;
          if (dbCount != null && Number.isFinite(+dbCount)) usedToday = Math.max(usedToday, Math.floor(+dbCount));
        } catch (e) { /* fall back to memory counter */ }
      }
      const askEnt = checkEntitlement(baseCtx, "ask", { used: usedToday }, entOpts);
      if (askEnt && askEnt.allowed === false) {
        res.status(402).json({ error: { code: "paywall", feature: "ask", requiredTier: askEnt.requiredTier || "basic", message: "You have reached your daily question limit. Upgrade your plan to continue.", entitlement: askEnt } });
        return;
      }
      dailyMemBump(usageKey, today);
    }
    const entFeature = beyond ? "beyond" : (level === "max" ? "level:max" : null);
    if (entFeature) {
      const ent = checkEntitlement(baseCtx, entFeature, null, entOpts);
      if (ent && ent.allowed === false) {
        res.status(402).json({ error: { code: "paywall", feature: entFeature, requiredTier: ent.requiredTier || "basic", message: "This feature requires a higher plan.", entitlement: ent } });
        return;
      }
    }
  }
  const every = payload.kind === "all";   /* v44.45: every place of a word (api/_all.js): no engine, no cost; counted with the searches */
  const think = payload.kind === "mind";   /* v44.48: reads the question and searches (api/_mind.js); counted like the router's call */
  const search = every || payload.kind === "search";   /* v44.16: the meaning leg of the hybrid search - no text is generated; its own bucket, so it never uses up a question or a retry */
  const retryLike = (beyond || route || think) ? 1 : attempt;
  let rl = rateLimit(req, { level, attempt: retryLike, search, kal: payload.kind === "kal", verify: payload.kind === "verify" || payload.kind === "check", section: payload.kind === "article" && +payload.section > 0, uid: signedUid, overall: saved.rateLimitPerHour });
  /* v44.75: the count above lives in one function instance. Where a shared store is set up (KV_REST_API_URL / _TOKEN), the hour's count is also kept there,
     so that it holds however many instances answer. Without the store this does nothing. */
  if (rl.ok && sharedLimits() && !search) {
    const perHour = Number.isFinite(saved.rateLimitPerHour) ? saved.rateLimitPerHour : limitPerHour();
    if (perHour > 0) {
      const sh = await checkRateLimit((signedUid ? "u:" + signedUid : "ip:" + clientIp(req)) + (retryLike > 0 ? "|retry" : ""), perHour);
      if (!sh.ok) rl = { ok: false, remaining: 0, reset: Date.now() + sh.retryAfter * 1000, scope: "hour" };
    }
  }
  if (rl.remaining !== null) res.setHeader("X-RateLimit-Remaining", String(rl.remaining));
  res.setHeader("X-GG-Level", level);
  if (!rl.ok) {
    res.setHeader("Retry-After", String(Math.ceil((rl.reset - Date.now()) / 1000)));
    res.status(429).json({ error: rl.scope === "level"
      ? { code: "level-limit", level, message: "You have used this answer level's questions for this hour. Choose another level, or try again later." }
      : { code: 429, message: "You have asked the Kosh many questions in the last hour. Please try again in a little while." } });
    return;
  }
  if (every) { try { res.status(200).json(payload.contents ? contents(String(payload.contents).slice(0, 8), String(payload.head || "").slice(0, 400)) : everyPlace(payload, openBooks(loadBooks().books))); } catch (e) { console.error("[Kosh] all: " + (e && e.message)); res.status(200).json({ ok: false }); } return; }
  const key = getKey();
  if (!key) { res.status(500).json({ error: { message: "OPENROUTER_API_KEY is not set on the server" } }); return; }

  if (search) {
    const text = String(payload.q || "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY);
    if (!text) { res.status(400).json({ error: { message: "No question" } }); return; }
    res.status(200).json(await hybridSearch(text, key, askedFor(payload.from))); return;
  }

  if (think) {
    const q = String(payload.q || "").replace(/\s+/g, " ").trim().slice(0, 2000), from = sourcesOf(payload.from);
    if (!q || !from.length) { res.status(400).json({ error: { message: "No question" } }); return; }
    const L = levelModels(level), model = level === "min" ? L[0] : L.find(m => /sonnet/.test(m)) || L[0];   /* reading needs no Opus */
    const talk = String(payload.talk || "").slice(-9000), missing = String(payload.missing || "").slice(0, 600), anyway = payload.anyway === true;
    /* v44.49: when the page asks for it (stream), the first passages go out in a line of their own as soon as they are found; the last line is the whole reply */
    const live = payload.stream === true, line = o => res.write(JSON.stringify(o) + "\n"); if (live) { res.status(200); res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8"); res.setHeader("Cache-Control", "no-store, no-transform"); res.setHeader("X-Accel-Buffering", "no"); }
    const done = o => { if (live) res.end(JSON.stringify(o) + "\n"); else res.status(200).json(o); };
    let k = ""; try { k = talk ? "" : keyOf("mind", build(from), model, q, missing, from, anyway); } catch (e) { console.warn("[Kosh] mind, key: " + (e && e.message)); } const old = k && payload.fresh !== true ? await kept(k) : null; if (old) { done({ ...old, kept: true }); return; }
    try { const out = await mind({ q, talk, missing, from, key, model, anyway, spare: L.find(m => m !== model), onFirst: live ? f => { if (!res.writableEnded) line({ first: f }); } : null }); if (k && out.ok && (out.plan || missing) && (out.hits || out.kal || out.books || (out.plan && out.plan.outside && out.gate))) await keep(k, { ...out, ms: undefined }); done(out); }
    catch (e) { console.error("[Kosh] mind: " + (e && e.message)); done({ ok: false, why: "error" }); }
    return;
  }

  const pickAllowed = setting("ALLOW_MODEL_PICK") === 1;
  const list = levelModels(payload.kind === "check" ? "check" : level);   /* v44.48: the finished text is checked by an engine of its own, whatever the level */
  const forced = pickAllowed && typeof payload.model === "string" && ALLOWED_MODELS.includes(payload.model) && payload.model !== "openrouter/free" && !payload.model.endsWith(":free");
  const model = forced ? payload.model : list[Math.min(attempt, list.length - 1)];   /* never the free model */
  const clean = {
    model,
    messages: Array.isArray(payload.messages) ? (payload.messages.length > 24 ? [payload.messages[0], ...payload.messages.slice(-23)] : payload.messages).map(m => ({ role: ["system", "user", "assistant"].includes(m.role) ? m.role : "user", content: String(m.content || "").slice(0, 40000) })) : [],
    max_tokens: Math.min(+payload.max_tokens || maxTokensCap(), maxTokensCap()),   /* v43 Batch 1B: MAX_TOKENS from env / limits.config / default */
    temperature: typeof payload.temperature === "number" ? Math.max(0, Math.min(1, payload.temperature)) : 0.3,
    stream: false
  };
  if (web) {
    clean.plugins = [{ id: "web", max_results: 5 }];   /* OpenRouter web search; sources come back as message.annotations */
    /* v43 round 11: the first pass is limited to the approved sites (books/sources.json) when the page asks for it (approved: true),
       and every pass when SOURCES_FILE_ONLY=1 */
    if (setting("SOURCES_FILE_ONLY") === 1 || payload.approved === true) { const sl = sourcesList(); if (sl.domains.length) clean.plugins[0].include_domains = sl.domains; }
  }
  if (!clean.messages.length) { res.status(400).json({ error: { message: "No messages" } }); return; }

  const body = shape(clean, payload.kind), ck = payload.keep === true && !web && !forced && attempt === 0 ? keyOf("chat", payload.kind || "", body) : "";   /* v44.49: kept for a day (api/_cache.js) */
  if (ck && payload.fresh !== true) { const old = await kept(ck); if (old) { res.status(200); res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("X-GG-Kept", "1"); res.send(old); return; } }
  try {
    const fetchOnce = async () => fetch(OR_CHAT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key, "HTTP-Referer": "https://gitarthganga.com", "X-Title": "Gitarth Ganga - Arya Yug Vishay Kosh" },
      body: JSON.stringify(body)
    });
    const tStart = Date.now();
    let upstream = await fetchOnce();
    /* Demo load resilience: 1 jittered retry on transient OpenRouter rate-limit / 5xx spikes */
    if ([429, 502, 503, 504].includes(upstream.status)) {
      await new Promise((r) => setTimeout(r, 600 + Math.floor(Math.random() * 600)));
      try { upstream = await fetchOnce(); } catch (_) {}
    }
    const genMs = Date.now() - tStart;
    let data = await upstream.text();
    let parsedMeta = null;
    try {
      const jj = JSON.parse(data);
      const u = jj && jj.usage || {};
      const ch0 = (jj && jj.choices && jj.choices[0]) || {};
      parsedMeta = {
        generation_id: jj && jj.id || "",
        cost_total: (u.cost != null ? u.cost : (jj && jj.cost != null ? jj.cost : null)),
        cost_cache: (u.cost_details && u.cost_details.upstream_inference_prompt_cost != null ? u.cost_details.upstream_inference_prompt_cost : null),
        tokens_prompt: u.prompt_tokens || 0,
        tokens_completion: u.completion_tokens || 0,
        tokens_reasoning: (u.completion_tokens_details && u.completion_tokens_details.reasoning_tokens) || 0,
        tokens_cached: (u.prompt_tokens_details && u.prompt_tokens_details.cached_tokens) || 0,
        model_permaslug: (jj && jj.model) || model || "",
        provider_name: (jj && jj.provider) || "",
        finish_reason_normalized: ch0.finish_reason || "",
        generation_time_ms: genMs,
        level,
        kind: payload.kind || "chat"
      };
      if (!pickAllowed) {   /* visitors never see engine names */
        delete jj.model; delete jj.provider; jj.level = level; data = JSON.stringify(jj);
      }
    } catch (e) {}
    /* v44.75: an engine's name stays out of a failed reply too (OpenRouter names it in its error text) */
    if (!upstream.ok && !pickAllowed) for (const m of ALLOWED_MODELS) data = data.split(m).join("(engine)");
    if (!upstream.ok) { let why = ""; try { why = String(JSON.parse(data).error.message || "").replace(/sk-[\w-]+/g, "(key)").slice(0, 200); } catch (e) {} console.error("[Kosh] OpenRouter " + upstream.status + " | " + model + " | " + level + " " + (payload.kind || "") + " | " + why); }   /* v44.42: seen in Vercel > Logs; never a question, never a key */
    if (ck && upstream.ok && whole(data, payload.kind)) await keep(ck, data);
    if (upstream.ok && parsedMeta) {
      await logLlmTelemetry(req, authCtx, parsedMeta).catch(() => {});
    }
    if (upstream.ok && !beyond && !route && payload.kind !== "verify" && payload.kind !== "check" && attempt === 0) {
      /* Await before res.send so Vercel serverless does not freeze the request before usage_daily writes */
      await bumpUsageDaily(authCtx).catch(() => {});
    }
    if (upstream.status === 429 || upstream.status === 503) {
      res.status(upstream.status);
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Retry-After", "3");
      res.send(JSON.stringify({ error: { code: "busy", message: "Our AI is handling many questions right now — please retry in a few seconds." } }));
      return;
    }
    res.status(upstream.status);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.send(data);
  } catch (e) {
    res.status(503).json({ error: { code: "busy", message: "Our AI is temporarily busy — please retry in a few seconds." } });
  }
}
