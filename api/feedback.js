// What readers send to the institute: feedback, ratings, contributions, plan-cancel notes, and (v44.25) reports on single answers.
// Kept backwards-compatible with older callers while persisting into Supabase `reviews` when SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are configured.
import { sameSite, writeLimit, MAX_BODY_BYTES, apiError } from "./_util.js";
import { getAuthContext } from "./_auth.js";
import { dbConfigured, dbAdd } from "./_db.js";

const text = (x, n) => String(x == null ? "" : x).trim().slice(0, n);
const list = (x, n, len) => (Array.isArray(x) ? x : []).slice(0, n).map(v => text(v, len));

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

function mapType(k) {
  const s = text(k, 40).toLowerCase();
  if (s === "answer" || s === "answer_report" || s === "report") return "answer_report";
  if (s === "rating") return "rating";
  if (s === "contribution") return "contribution";
  if (s === "plan-cancel" || s === "plan_event" || s === "plan") return "plan_event";
  return "feedback";
}

export default async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ ok: false }); return; }
  if (!sameSite(req)) { res.status(403).json({ ok: false }); return; }

  const wl = writeLimit(req, "FEEDBACK");   /* v44.75: its own count, on also when the limits on questions are off */
  if (!wl.ok) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil((wl.reset - Date.now()) / 1000))));
    return fail(res, 429, "rate-limit", "Too many submissions in the last hour. Please try again later.");
  }

  try {
    const b = (await readJson(req)) || {};
    const auth = await getAuthContext(req);
    const isGuest = !auth || auth.guest || !auth.uid;
    const now = new Date().toISOString();
    const rawKind = text(b.k || b.type, 40);
    const type = mapType(rawKind);
    const rawRating = b.rating != null ? +b.rating : (b.n != null ? +b.n : null);
    const rating = rawRating !== null && Number.isFinite(rawRating) ? Math.max(1, Math.min(5, Math.round(rawRating))) : null;

    let record;
    if (type === "answer_report") {
      record = {
        type,
        verdict: ["up", "down"].includes(text(b.verdict, 16).toLowerCase()) ? text(b.verdict, 16).toLowerCase() : null,   /* the table takes up, down or nothing */
        rating,
        product: text(b.product, 60),
        page: text(b.page, 200),
        question: text(b.q || b.question, 1200),
        answerSnippet: text(b.direct || b.answerSnippet, 1200),
        citedSources: list(b.shown || b.citedSources || b.sources, 20, 200),
        why: list(b.why, 6, 60),
        wrongRefs: list(b.wrong || b.wrongRefs, 8, 300),
        suggestedRef: text(b.right || b.suggestedRef, 300),
        note: text(b.note || b.text, 1500),
        model: text(b.model, 80),
        level: text(b.level, 24),
        fit: text(b.fit, 40),
        sumRole: text(b.sumRole, 40),
        lang: text(b.lang, 16),
        uid: isGuest ? null : auth.uid,
        userEmail: "",   /* v44.75: a report on an answer carries no email address (CLAUDE.md; the privacy text promises it) */
        clientId: isGuest ? "public" : (auth.clientId || "public"),
        status: "new",
        adminNotes: [],
        createdAt: now,
        updatedAt: now
      };
    } else if (type === "rating") {
      record = {
        type,
        rating,
        note: text(b.msg || b.note || b.text, 2000),
        product: text(b.product, 60),
        page: text(b.page, 200),
        question: text(b.q || b.lastQuestion, 1200),
        uid: isGuest ? null : auth.uid,
        userEmail: isGuest ? "" : (auth.email || text(b.user, 200)),
        clientId: isGuest ? "public" : (auth.clientId || "public"),
        status: "new",
        adminNotes: [],
        createdAt: now,
        updatedAt: now
      };
    } else if (type === "contribution") {
      record = {
        type,
        note: text(b.abstract || b.note || b.text, 2000),
        lang: text(b.lang, 24),
        page: text(b.page, 200),
        meta: {
          contribType: text(b.type || b.contribType, 60),
          title: text(b.title, 300),
          authors: text(b.authors, 300),
          year: text(b.year, 20),
          lang: text(b.lang, 24),
          abstract: text(b.abstract, 1500),
          link: text(b.link, 500)
        },
        uid: isGuest ? null : auth.uid,
        userEmail: isGuest ? "" : (auth.email || text(b.user, 200)),
        clientId: isGuest ? "public" : (auth.clientId || "public"),
        status: "new",
        adminNotes: [],
        createdAt: now,
        updatedAt: now
      };
    } else if (type === "plan_event") {
      record = {
        type,
        note: text(b.note || b.reason || b.msg || b.text, 2000),
        page: text(b.page, 200),
        meta: {
          event: rawKind || "plan_event",
          plan: text(b.plan || b.planId, 40),
          currency: text(b.currency, 12)
        },
        uid: isGuest ? null : auth.uid,
        userEmail: isGuest ? "" : (auth.email || text(b.user, 200)),
        clientId: isGuest ? "public" : (auth.clientId || "public"),
        status: "new",
        adminNotes: [],
        createdAt: now,
        updatedAt: now
      };
    } else {
      record = {
        type: "feedback",
        note: text(b.text || b.note || b.msg, 2000),
        product: text(b.product, 60),
        page: text(b.page, 200),
        question: text(b.q || b.lastQuestion, 1200),
        meta: b.about ? { about: text(b.about, 80) } : {},   /* v44.75: never null - the column does not take it, and plain feedback was lost */
        uid: isGuest ? null : auth.uid,
        userEmail: isGuest ? "" : (auth.email || text(b.user, 200)),
        clientId: isGuest ? "public" : (auth.clientId || "public"),
        status: "new",
        adminNotes: [],
        createdAt: now,
        updatedAt: now
      };
    }

    if (dbConfigured()) {
      const added = await dbAdd("reviews", record);
      if (added && added.ok !== false) {
        const id = added.id || (added.data && added.data.id) || null;
        return res.status(200).json({ ok: true, id, stored: true });
      }
      console.log(type === "answer_report" ? "[answer-report]" : "[kosh-feedback]", JSON.stringify(record));
      return res.status(200).json({ ok: true, stored: false });
    }

    console.log(type === "answer_report" ? "[answer-report]" : "[kosh-feedback]", JSON.stringify({
      kind: rawKind || type,
      ...record
    }));
    res.status(200).json({ ok: true, stored: false });
  } catch (e) {
    res.status(e && e.message === "too-large" ? 413 : 400).json({ ok: false });
  }
}
