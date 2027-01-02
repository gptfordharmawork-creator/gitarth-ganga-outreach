// Detailed parent-child activity logging: chats, Q&A turns, and Share/Cite/WhatsApp events.
// POST /api/events — keeps Vercel Hobby function count at 10/12.
import { randomUUID } from "node:crypto";
import { sameSite, writeLimit, smallObject, MAX_BODY_BYTES, apiError } from "./_util.js";
import { getAuthContext } from "./_auth.js";
import { dbConfigured, dbGet, dbSet, dbAdd, dbUpdate } from "./_db.js";

const VALID_KINDS = new Set(["qa", "event"]);
const VALID_EVENTS = new Set(["share", "cite", "whatsapp"]);
const SAFE_ID_RE = /^[A-Za-z0-9._:-]{1,120}$/;

const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > MAX_BODY_BYTES) throw new Error("too-large");
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

function fail(res, status, code, message) {
  if (typeof apiError === "function") return apiError(res, status, code, message);
  res.status(status).json({ ok: false, error: { code, message } });
}

function cleanChatId(raw) {
  const s = text(raw, 120).replace(/[^A-Za-z0-9._:-]+/g, "-");
  return s && SAFE_ID_RE.test(s) ? s : "";
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return fail(res, 405, "method-not-allowed", "Method not allowed");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  const wl = writeLimit(req, "EVENTS");   /* v44.75: anybody may post here, so it has a count of its own, on also when the limits on questions are off */
  if (!wl.ok) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil((wl.reset - Date.now()) / 1000))));
    return fail(res, 429, "rate-limit", "Too many events logged. Please try again later.");
  }

  let b;
  try { b = (await readJson(req)) || {}; }
  catch (e) { return fail(res, e && e.message === "too-large" ? 413 : 400, "bad-request", e && e.message === "too-large" ? "Request too large" : "Invalid JSON"); }

  if (!dbConfigured()) {
    return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false });
  }

  const auth = await getAuthContext(req);
  const isGuest = !auth || !auth.ok || auth.guest || !auth.uid;
  const uid = isGuest ? null : auth.uid;
  const userEmail = isGuest ? "" : (auth.email || "");
  const clientId = isGuest ? "public" : (auth.clientId || "public");

  const kind = VALID_KINDS.has(text(b.kind, 16)) ? text(b.kind, 16) : "event";
  const rawEventType = text(b.eventType || b.event_type, 24).toLowerCase();
  const eventType = kind === "event" && VALID_EVENTS.has(rawEventType) ? rawEventType : (kind === "qa" ? null : (VALID_EVENTS.has(rawEventType) ? rawEventType : null));

  const chatId = cleanChatId(b.chatId || b.parentId || b.parent_id);
  const product = text(b.product, 80);
  const page = text(b.page, 200);
  const question = text(b.question || b.q, 2000);
  const answerText = text(b.answerText || b.answer_text || b.answer, 16000);
  const model = text(b.model, 80);
  const level = text(b.level, 24);
  const meta = smallObject(b.meta, 8000);   /* v44.75: short, or left out */
  const now = new Date().toISOString();

  let parent = null, chatRef = chatId;
  if (chatId) {
    const existingRes = await dbGet(`activity_logs/${chatId}`);
    parent = existingRes && existingRes.ok ? existingRes.data : null;
    /* v44.75: a row that is no chat, or the chat of another account, is not joined and not changed: the entry then stands alone */
    if (parent && (parent.kind !== "chat" || (parent.uid && parent.uid !== uid))) { parent = null; chatRef = ""; }
  }
  if (chatRef) {

    if (!parent) {
      const parentDoc = {
        id: chatId,
        parentId: null,
        kind: "chat",
        eventType: null,
        uid,
        userEmail,
        clientId,
        product,
        page,
        title: (question || text(b.title, 120) || "Untitled chat").slice(0, 120),
        question: question ? question.slice(0, 500) : "",
        answerText: "",
        model,
        level,
        turnCount: 0,
        eventCount: 0,
        meta: {},
        createdAt: now,
        updatedAt: now
      };
      const up = await dbSet(`activity_logs/${chatId}`, parentDoc, true);
      if (up && up.ok === false) {
        return res.status(500).json({ ok: false, code: up.code || "parent-write-failed", message: up.message || "Could not create parent chat log." });
      }
      parent = (up && up.data) || parentDoc;
    }
  }

  const childId = "act-" + randomUUID();
  const childDoc = {
    id: childId,
    parentId: chatRef || null,
    kind,
    eventType,
    uid,
    userEmail,
    clientId,
    product,
    page,
    title: kind === "qa" ? (question || "Q&A").slice(0, 120) : (eventType ? `${eventType}` : "event"),
    question,
    answerText,
    model,
    level,
    turnCount: 0,
    eventCount: 0,
    meta,
    createdAt: now,
    updatedAt: now
  };

  const added = await dbAdd("activity_logs", childDoc);
  if (added && added.ok === false) {
    return res.status(500).json({ ok: false, code: added.code || "child-write-failed", message: added.message || "Could not log activity." });
  }

  if (chatRef && parent) {
    const nextTurnCount = (Number(parent.turnCount ?? parent.turn_count) || 0) + (kind === "qa" ? 1 : 0);
    const nextEventCount = (Number(parent.eventCount ?? parent.event_count) || 0) + (kind === "event" ? 1 : 0);
    const patch = {
      turnCount: nextTurnCount,
      eventCount: nextEventCount,
      updatedAt: now
    };
    if (!parent.title && question) patch.title = question.slice(0, 120);
    if (!parent.product && product) patch.product = product;
    if (!parent.uid && uid) { patch.uid = uid; patch.userEmail = userEmail; }
    await dbUpdate(`activity_logs/${chatId}`, patch).catch(() => {});
  }

  return res.status(200).json({
    ok: true,
    id: (added && added.data && added.data.id) || childId,
    chatId: chatRef || null
  });
}
