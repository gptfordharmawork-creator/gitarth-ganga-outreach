// Tests of api/ against a stand-in database that enforces supabase/schema.sql (fake-supabase.mjs) and a stand-in for OpenRouter.
// No key, no network, no cost:   node _source/api-test/run.mjs      (npm test runs it with the other suites)
// What it guards: every row the functions write fits the schema; a reader reaches only their own rows; the limits hold; the admin's settings are in force.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { startFake } from "./fake-supabase.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const db = await startFake(path.join(ROOT, "supabase", "schema.sql"));
process.env.SUPABASE_URL = db.url; process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-test"; process.env.SUPABASE_ANON_KEY = "anon-test";
process.env.OPENROUTER_API_KEY = "sk-or-test-not-a-key";
for (const k of ["RATE_LIMIT_PER_HOUR", "PAYWALL_MODE", "ALLOW_GUEST_ASK", "ACCESS_CODES", "KV_REST_API_URL", "UPSTASH_REDIS_REST_URL", "SUPABASE_JWT_SECRET"]) delete process.env[k];

/* OpenRouter: one canned reply; every call is remembered */
const engineCalls = [], realFetch = globalThis.fetch;
globalThis.fetch = async (url, opts) => {
  if (!String(url).startsWith("https://openrouter.ai/")) return realFetch(url, opts);
  const body = JSON.parse(opts.body); engineCalls.push(body);
  if (body.messages && body.messages.some(m => /make-it-fail/.test(m.content))) return new Response(JSON.stringify({ error: { message: "No endpoints found for " + body.model } }), { status: 404 });
  return new Response(JSON.stringify({ id: "gen-" + engineCalls.length, model: body.model, provider: "Test", choices: [{ finish_reason: "stop", message: { role: "assistant", content: "ok" } }], usage: { prompt_tokens: 5, completion_tokens: 1, cost: 0.0001 } }), { status: 200 });
};

const load = async f => (await import(pathToFileURL(path.join(ROOT, "api", f)))).default;
const [chat, health, feedback, reviews, events, plan, me, sync, admin] = await Promise.all(["chat.js", "health.js", "feedback.js", "reviews.js", "events.js", "plan.js", "me.js", "sync.js", "admin.js"].map(load));

let ipN = 0; const newIp = () => "10.0." + (++ipN >> 8) + "." + (ipN & 255);
function call(handler, { method = "GET", url = "/", token = "", body, ip, query = {}, raw = false } = {}) {
  return new Promise(resolve => {
    const headers = { origin: "http://localhost:8200", "x-real-ip": ip || newIp() }; if (token) headers.authorization = "Bearer " + token;
    const text = body === undefined ? "" : JSON.stringify(body);
    const req = { method, url, headers, query, socket: {}, [Symbol.asyncIterator]: async function* () { if (text) yield Buffer.from(text); } };
    if (!raw && body !== undefined) req.body = body;
    const out = { status: 200, headers: {}, text: "" }, done = () => { try { out.json = JSON.parse(out.text); } catch (e) { out.json = null; } resolve(out); };
    const res = { statusCode: 200, writableEnded: false, status(c) { out.status = c; return res; }, setHeader(k, v) { out.headers[k.toLowerCase()] = v; return res; },
      json(o) { out.text = JSON.stringify(o); res.writableEnded = true; done(); }, send(x) { out.text = String(x == null ? "" : x); res.writableEnded = true; done(); },
      write(x) { out.text += x; }, end(x) { if (x) out.text += x; res.writableEnded = true; done(); } };
    Promise.resolve(handler(req, res)).catch(e => { out.status = 599; out.text = JSON.stringify({ crash: String(e && e.stack || e) }); done(); });
  });
}
const adminCall = (resource, o = {}) => call(admin, { ...o, url: "/api/admin/" + resource, query: { resource, ...(o.query || {}) } });

let passed = 0, failed = 0;
function ok(cond, name, detail) { if (cond) { passed++; } else { failed++; console.log("FAIL  " + name + (detail !== undefined ? "\n      " + (typeof detail === "string" ? detail : JSON.stringify(detail)).slice(0, 600) : "")); } }
const eq = (a, b, name) => ok(a === b, name, { got: a, want: b });

const A = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222", C = "33333333-3333-4333-8333-333333333333", S = "44444444-4444-4444-8444-444444444444", Z = "55555555-5555-4555-8555-555555555555";
db.rows.clients.set("acme", { ...db.rows.clients.get("public"), id: "acme", name: "Acme", slug: "acme" });
db.addUser("tok-a", A, "a@example.org");
db.addUser("tok-b", B, "b@example.org");
db.addUser("tok-c", C, "c@example.org", { access_role: "client_admin", client_id: "acme" });
db.addUser("tok-s", S, "s@example.org", { access_role: "super_admin" });
db.addUser("tok-z", Z, "z@example.org");
const ask = (extra = {}) => ({ messages: [{ role: "user", content: "a question" }], level: "min", ...extra });
let r;

/* ---- the AI address ---- */
r = await call(health); eq(r.json.limits.RATE_LIMIT_PER_HOUR, 600, "limits are on by default (600 an hour)");
ok(r.json.limits.levels.max === 120 && r.json.limits.levels.moderate === 300, "the stronger levels have their own default limit", r.json.limits);
r = await call(chat, { method: "POST", raw: true, body: ask({ level: "max" }) });
eq(r.status, 200, "a guest's question is answered"); ok(!("model" in r.json) && !("provider" in r.json) && r.json.level === "max", "the reply carries the level, not the engine", r.json);
eq(engineCalls.at(-1).model, "anthropic/claude-opus-5.6", "Max is answered by the engine of the level list");
r = await call(chat, { method: "POST", raw: true, body: ask({ model: "openai/gpt-4.1-mini" }) }); eq(engineCalls.at(-1).model, "anthropic/claude-haiku-5.5", "a model named by the page is not honoured");
r = await call(chat, { method: "POST", raw: true, body: ask({ messages: [{ role: "user", content: "make-it-fail" }] }) });
ok(r.status === 404 && !/anthropic\//.test(r.text) && /\(engine\)/.test(r.text), "a failed reply does not name the engine", r.text);
ok([...db.rows.activity_logs.values()].some(x => x.event_type === "llm_call"), "an answered call is written to the activity log");
{ const ip = newIp(); process.env.RATE_LIMIT_PER_HOUR = "3"; let codes = []; for (let i = 0; i < 5; i++) codes.push((await call(chat, { method: "POST", raw: true, ip, body: ask() })).status); delete process.env.RATE_LIMIT_PER_HOUR;
  eq(codes.join(), "200,200,200,429,429", "the hourly limit stops the fourth call of one address"); }
{ const ip = newIp(); process.env.RATE_LIMIT_PER_HOUR = "2"; const c = []; for (const t of ["tok-a", "tok-a", "tok-a", "tok-b"]) c.push((await call(chat, { method: "POST", raw: true, ip, token: t, body: ask() })).status); delete process.env.RATE_LIMIT_PER_HOUR;
  eq(c.join(), "200,200,429,200", "signed-in readers are counted by account, not by their shared address"); }
ok(db.rows.usage_daily.size >= 1 && [...db.rows.usage_daily.values()].every(u => u.count >= 1), "a signed-in reader's questions of the day are counted");
{ const req = await call(chat, { method: "POST", raw: true, body: ask() }); eq(req.status, 200, "still answering after the limit tests"); }
{ const o = await new Promise(res => { const out = {}; chat({ method: "POST", url: "/", headers: { origin: "https://evil.example" }, socket: {}, [Symbol.asyncIterator]: async function* () {} }, { status(c) { out.status = c; return this; }, json(x) { out.json = x; res(out); }, setHeader() {} }); }); eq(o.status, 403, "another website is refused"); }

/* ---- feedback and reports ---- */
r = await call(feedback, { method: "POST", body: { k: "feedback", text: "thank you" } }); ok(r.json.ok && r.json.stored === true, "plain feedback of a guest is stored", r.json);
r = await call(feedback, { method: "POST", token: "tok-a", body: { k: "answer", verdict: "maybe", q: "q?", direct: "a", shown: ["x"], note: "=HYPERLINK(\"http://x\")" } });
ok(r.json.stored === true, "a report on an answer is stored", r.json);
{ const row = [...db.rows.reviews.values()].find(x => x.type === "answer_report"); ok(row && row.verdict === null && row.user_email === "" && row.uid === A, "a report carries no email address and only up or down", row); }
r = await call(reviews, { method: "POST", token: "tok-a", body: { type: "rating", rating: 9, note: "fine", answerId: "ans-1", meta: { from: "test" } } }); ok(r.status === 201 && r.json.stored === true, "a rating through /api/reviews is stored", r.json);
{ const row = [...db.rows.reviews.values()].find(x => x.type === "rating"); ok(row && row.rating === 5 && row.meta.answerId === "ans-1", "the rating is 1 to 5 and the answer's id is kept", row); }
r = await call(reviews, { method: "POST", body: { type: "feedback", note: "x", meta: { big: "y".repeat(9000) } } }); ok(r.json.stored === true && JSON.stringify([...db.rows.reviews.values()].at(-1).meta) === "{}", "an oversized meta is left out, the feedback is kept", r.json);
r = await call(reviews, { token: "tok-b" }); ok(r.json.ok && r.json.items.length === 0, "a reader sees only their own reports", r.json.items);
{ const ip = newIp(); let last; for (let i = 0; i < 42; i++) last = await call(feedback, { method: "POST", ip, body: { text: "spam " + i } }); eq(last.status, 429, "feedback from one address is limited (40 an hour)"); }

/* ---- the activity log ---- */
r = await call(events, { method: "POST", token: "tok-a", body: { kind: "qa", chatId: "chat-1", question: "what?", answerText: "this.", meta: { sources: [] } } }); ok(r.json.ok && r.json.chatId === "chat-1", "a question and its answer are logged under their chat", r.json);
r = await call(events, { method: "POST", token: "tok-b", body: { kind: "event", eventType: "share", chatId: "chat-1", question: "mine now" } }); ok(r.json.ok && r.json.chatId === null, "another account cannot join or change that chat", r.json);
eq(db.rows.activity_logs.get("chat-1").uid, A, "the chat still belongs to its owner"); eq(db.rows.activity_logs.get("chat-1").event_count, 0, "and its counts were not touched");

/* ---- plans: the demo stays ---- */
r = await call(plan, { method: "POST", token: "tok-a", body: { plan: "unlimited" } }); ok(r.json.ok && r.json.activated && r.json.mock === true && r.json.billingEnabled === false, "a plan is activated at once, without payment (demo)", r.json);
eq(db.rows.subscriptions.get(A) && db.rows.subscriptions.get(A).plan, "unlimited", "the subscription is stored"); eq(db.rows.profiles.get(A).plan_tier, "unlimited", "and the profile shows it");
r = await call(plan, { token: "tok-a" }); eq(r.json.currentPlan.id, "unlimited", "the plan is read back");
r = await call(plan, { method: "POST", body: { plan: "basic" } }); ok(r.json.ok && r.json.activated, "a guest can try a plan too (demo)", r.json);

/* ---- the profile ---- */
r = await call(me, { token: "tok-a" }); ok(r.json.user.uid === A && r.json.plan === "unlimited" && r.json.client && !("settings" in r.json.client), "the profile is read, without the tenant's internal settings", r.json);
r = await call(me, { method: "PATCH", token: "tok-a", body: { displayName: "Reader A", readerRole: "teacher", accessRole: "super_admin", planTier: "unlimited" } }); ok(r.json.ok, "the profile is changed", r.json);
ok(db.rows.profiles.get(A).reader_role === "teacher" && db.rows.profiles.get(A).access_role === "member", "only the safe fields are taken; the role cannot be raised");
r = await call(me, { method: "PATCH", token: "tok-a", body: { displayName: "Reader A2", readerRole: "wizard" } }); ok(r.json.ok && db.rows.profiles.get(A).reader_role === "teacher" && db.rows.profiles.get(A).display_name === "Reader A2", "an unknown reading role is ignored, the rest is saved", r.json);

/* ---- cloud sync ---- */
const conv = n => ({ id: "x1", in: "", title: "T" + n, t: 1, msgs: [{ q: "question " + n, v: { direct: "answer " + n, points: [{ text: "p", proofs: [] }] }, t: 1767312000000 }] });
r = await call(sync, { method: "POST", token: "tok-a", body: { conversations: [{ id: "x1", store: "asks", title: "TA", product: "all", updatedAt: "2027-01-02T00:00:00Z", conv: conv("A") }],
  notes_papers: [{ id: "p1", title: "Paper", paper: { id: "p1", title: "Paper", html: "<p>note</p>", items: [{ k: "text", text: "note" }], t: 1, u: 2 } }], read_log: [{ ref: "1.5", at: 1767312000000 }, { ref: "2.3", at: "2027-01-01T10:00:00Z" }] } });
ok(r.json.ok && r.json.saved.conversations === 1 && r.json.saved.notes_papers === 1 && r.json.saved.read_log === 2 && !r.json.warnings, "research is saved to the cloud", r.json);
r = await call(sync, { method: "POST", token: "tok-b", body: { conversations: [{ id: "x1", store: "asks", title: "TB", conv: conv("B") }], read_log: [{ ref: "1.5", at: 1767312000000 }] } }); ok(r.json.ok && r.json.saved.conversations === 1, "another reader saves a conversation with the SAME id", r.json);
eq(db.rows.conversations.size, 2, "both conversations exist side by side"); eq(db.rows.read_log.size, 3, "and both reading lists");
r = await call(sync, { token: "tok-a" });
ok(r.json.ok && r.json.data.conversations.length === 1 && r.json.data.conversations[0].id === "x1" && r.json.data.conversations[0].conv.msgs[0].v.direct === "answer A", "a reader gets their own conversation back whole, with its answer", r.json.data && r.json.data.conversations);
ok(r.json.data.notes_papers[0].paper.html === "<p>note</p>" && r.json.data.read_log.length === 2 && r.json.data.read_log.some(x => x.ref === "1.5"), "notes and the reading list come back whole", r.json.data);
r = await call(sync, { method: "POST", token: "tok-a", body: { conversations: [{ id: B + ".x1", store: "asks", conv: conv("evil") }, { id: "../x", conv: conv("e2") }] } });
ok([...db.rows.conversations.values()].filter(c => c.uid === B).every(c => c.messages.conv.title === "TB"), "naming another reader's row does not reach it", [...db.rows.conversations.keys()]);
r = await call(sync, { method: "DELETE", token: "tok-a", query: { slice: "conversations", id: "x1" } }); ok(r.json.ok && !db.rows.conversations.has(A + ".x1") && db.rows.conversations.has(B + ".x1"), "a reader deletes their own row; the other reader's stays", [...db.rows.conversations.keys()]);
r = await call(sync, {}); eq(r.status, 401, "sync needs an account");
r = await call(sync, { method: "POST", token: "tok-a", body: { conversations: [{ id: "big", conv: { msgs: [{ q: "x".repeat(650 * 1024) }] } }] } }); ok(r.json.ok && r.json.saved.conversations === 0 && /too-large/.test(String(r.json.warnings)), "one oversized conversation is named, not stored", r.json);

/* ---- admin: users ---- */
r = await adminCall("users", { token: "tok-a" }); eq(r.status, 403, "a member is not let into the admin addresses");
r = await adminCall("users", { token: "tok-c" }); ok(r.json.ok && r.json.items.length === 1 && r.json.items[0].uid === C, "a client admin sees only their own client's users", r.json.items);
r = await adminCall("users", { method: "POST", token: "tok-c", body: { uid: A, accessRole: "member" } }); eq(r.status, 403, "a client admin cannot take over a user of another client (POST)");
r = await adminCall("users", { method: "POST", token: "tok-c", body: { uid: S, accessRole: "member" } }); eq(r.status, 403, "a client admin cannot demote a super admin (POST)");
eq(db.rows.profiles.get(S).access_role, "super_admin", "the super admin is unchanged"); eq(db.rows.profiles.get(A).client_id, "public", "the other client's user is unchanged");
r = await adminCall("users", { method: "PATCH", token: "tok-c", body: { uid: C, accessRole: "super_admin" } }); eq(r.status, 403, "a client admin cannot make a super admin");
r = await adminCall("users", { method: "POST", token: "tok-s", body: { email: "new@example.org", accessRole: "member" } }); eq(r.status, 400, "an account cannot be invented from the admin page");
r = await adminCall("users", { method: "PATCH", token: "tok-s", body: { uid: B, planId: "basic", clientId: "acme" } }); ok(r.json.ok && db.rows.profiles.get(B).plan_tier === "basic" && db.rows.profiles.get(B).client_id === "acme" && db.rows.subscriptions.get(B).plan === "basic", "a super admin sets a plan and a client", r.json);
r = await adminCall("users", { method: "PATCH", token: "tok-s", body: { uid: B, clientId: "nowhere" } }); eq(r.status, 400, "an unknown client is refused");
r = await adminCall("users", { method: "PATCH", token: "tok-s", body: { uid: Z, status: "disabled" } }); ok(r.json.ok && db.rows.profiles.get(Z).status === "suspended", "suspending a user works (also with the older word)", r.json);
await new Promise(x => setTimeout(x, 5));
r = await call(sync, { token: "tok-z" }); eq(r.status, 403, "a suspended account is refused by sync");
r = await call(chat, { method: "POST", raw: true, token: "tok-z", body: ask() }); eq(r.status, 403, "and by the AI address");
r = await adminCall("users", { method: "PATCH", token: "tok-s", body: { uid: S, status: "suspended" } }); eq(r.status, 400, "an admin cannot suspend themselves");

/* ---- admin: clients ---- */
r = await adminCall("clients", { method: "POST", token: "tok-s", body: { id: "newco", name: "New Co", status: "active", planId: "basic", maxUsers: 10, domain: "newco.org, lab.newco.org" } });
ok(r.status === 201 && db.rows.clients.get("newco").seat_limit === 10 && db.rows.clients.get("newco").plan_tier === "basic" && db.rows.clients.get("newco").domains.length === 2, "a client account is created", r.json);
r = await adminCall("clients", { method: "POST", token: "tok-s", body: { id: "public", name: "Hijack" } }); eq(r.status, 409, "creating does not write over a client that exists");
r = await adminCall("clients", { token: "tok-s" }); ok(r.json.items.some(c => c.id === "newco" && c.maxUsers === 10 && c.planId === "basic" && /newco\.org/.test(c.domain)), "the list carries the fields the admin page reads", r.json.items);
r = await adminCall("clients", { method: "PATCH", token: "tok-s", body: { id: "newco", name: "New Co 2", planId: "unlimited", maxUsers: 20, status: "suspended", notes: "internal" } }); ok(r.json.ok && db.rows.clients.get("newco").seat_limit === 20 && db.rows.clients.get("newco").settings.notes === "internal", "a client account is changed", r.json);
r = await adminCall("clients", { method: "PATCH", token: "tok-c", body: { id: "acme", planId: "unlimited" } }); eq(r.status, 403, "a client admin cannot change a client account");
r = await adminCall("clients", { method: "DELETE", token: "tok-s", query: { id: "acme" } }); eq(r.status, 409, "a client that still has users is not deleted");
r = await adminCall("clients", { method: "DELETE", token: "tok-s", query: { id: "newco" } }); ok(r.json.ok && !db.rows.clients.has("newco"), "an empty client is deleted", r.json);

/* ---- admin: reviews, activity, logs, overview, usage, prompts ---- */
r = await adminCall("reviews", { token: "tok-s" }); ok(r.json.ok && r.json.items.length >= 4, "the admin reads the reports", r.json.total);
r = await adminCall("reviews", { token: "tok-s", query: { format: "csv" } }); ok(/"'=HYPERLINK/.test(r.text), "a note that begins like a formula is text in the export", r.text.slice(0, 300));
{ const id = [...db.rows.reviews.keys()][0]; r = await adminCall("reviews", { method: "PATCH", token: "tok-s", body: { id, status: "reviewed", adminNote: "seen" } }); ok(r.json.ok && db.rows.reviews.get(id).status === "reviewed" && db.rows.reviews.get(id).admin_notes.length === 1, "a report is moderated", r.json); }
r = await adminCall("activity", { token: "tok-s" }); ok(r.json.ok && r.json.items.some(x => x.id === "chat-1" && x.turn_count === 1 && x.turnCount === 1 && "created_at" in x), "the activity list carries both spellings of its fields", r.json.items && r.json.items[0]);
r = await adminCall("activity", { token: "tok-s", query: { parentId: "chat-1" } }); ok(r.json.ok && r.json.children.length === 1 && r.json.children[0].answer_text === "this.", "a chat opens with its turns", r.json);
for (const res of ["logs", "overview", "usage", "prompts"]) { r = await adminCall(res, { token: "tok-s" }); ok(r.status === 200 && r.json.ok, "admin " + res + " answers", r.json); }
r = await adminCall("logs", { token: "tok-s" }); ok(r.json.items.some(l => l.action === "user.update") && r.json.items.some(l => l.action === "client.create"), "changes are in the audit log", r.json.items.map(l => l.action));
r = await adminCall("prompts", { method: "PATCH", token: "tok-s", body: { prompts: { student: "Explain simply." } } }); ok(r.json.ok, "the role prompts are saved", r.json);

/* ---- admin: settings are in force ---- */
r = await adminCall("settings", { token: "tok-s" }); ok(r.json.ok && r.json.overrides === null && r.json.paywallMode === "preview" && r.json.plans.unlimited.limits.dailyQuestions === 0 && typeof r.json.plans.free.features.exports === "boolean", "settings are read (nothing saved yet, plans as the page edits them)", r.json);
r = await call(chat, { method: "POST", raw: true, token: "tok-b", body: ask({ level: "max" }) }); eq(r.status, 200, "in preview a Basic reader still gets Max");
r = await adminCall("settings", { method: "PATCH", token: "tok-s", body: { paywallMode: "enforced", planOverrides: { free: { displayName: "Free", priceLabel: "$0", limits: { dailyQuestions: 1, maxLevel: "min" }, features: {} } } } });
ok(r.json.ok && db.rows.settings.get("runtime").data.paywallMode === "enforced", "settings are saved", r.json);
r = await adminCall("settings", { token: "tok-s" }); ok(r.json.overrides && r.json.overrides.paywallMode === "enforced" && r.json.overrides.planOverrides.free.limits.dailyQuestions === 1, "and read back", r.json.overrides);
r = await call(chat, { method: "POST", raw: true, token: "tok-b", body: ask({ level: "max" }) }); ok(r.status === 402 && r.json.error.feature === "level:max", "enforced: a Basic reader is told Max needs a higher plan", r.json);
{ const ip = newIp(); const c = [(await call(chat, { method: "POST", raw: true, ip, body: ask() })).status, (await call(chat, { method: "POST", raw: true, ip, body: ask() })).status]; eq(c.join(), "200,402", "enforced: the admin's one question a day for Free holds"); }
r = await call(chat, { method: "POST", raw: true, token: "tok-a", body: ask({ level: "max" }) }); eq(r.status, 200, "enforced: the reader who activated Unlimited (demo) gets Max");
r = await adminCall("settings", { method: "PATCH", token: "tok-s", body: { paywallMode: "preview", allowGuestAsk: false } });
r = await call(chat, { method: "POST", raw: true, body: ask() }); eq(r.status, 401, "the admin can close questions to guests");
r = await call(chat, { method: "POST", raw: true, token: "tok-b", body: ask() }); eq(r.status, 200, "signed-in readers still ask");
r = await adminCall("settings", { method: "PATCH", token: "tok-c", body: { paywallMode: "off" } }); eq(r.status, 403, "a client admin cannot change the settings");

/* ---- nothing the functions wrote was refused by the schema ---- */
ok(db.log.length === 0, "the database refused nothing", db.log);

await db.close(); globalThis.fetch = realFetch;
console.log((failed ? "FAILED " : "ok     ") + passed + " checks passed" + (failed ? ", " + failed + " failed" : ""));
process.exit(failed ? 1 : 0);
