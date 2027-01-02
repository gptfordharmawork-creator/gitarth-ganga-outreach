import { sameSite, writeLimit, smallObject, MAX_BODY_BYTES, apiError } from "./_util.js";
import { getAuthContext, requireAuth } from "./_auth.js";
import { dbConfigured, dbAdd, dbGet, dbList, dbUpdate, auditLog } from "./_db.js";

const VALID_TYPES = ["answer_report", "rating", "feedback", "contribution", "plan_event"];
const VALID_STATUSES = ["new", "reviewed", "resolved", "archived"];
const text = (x, n) => String(x == null ? "" : x).trim().slice(0, n);
const list = (x, n, len) => (Array.isArray(x) ? x : []).slice(0, n).map(v => {
  if (v && typeof v === "object") {
    return {
      href: text(v.href || v.url, 400),
      title: text(v.title || v.label, 240),
      snippet: text(v.snippet || v.text, 500)
    };
  }
  return text(v, len);
});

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

function normalizeType(raw) {
  const t = text(raw, 40).toLowerCase();
  if (VALID_TYPES.includes(t)) return t;
  if (t === "answer" || t === "report") return "answer_report";
  if (t === "plan-cancel" || t === "plan") return "plan_event";
  return "feedback";
}

function queryParam(req, name) {
  try {
    if (req.query && req.query[name] != null) return String(req.query[name]);
    const u = new URL(req.url || "/", "http://localhost");
    return u.searchParams.get(name) || "";
  } catch (e) {
    return "";
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!sameSite(req)) return fail(res, 403, "origin", "This endpoint serves gitarthganga.com only.");

  if (req.method === "POST") {
    const auth = await getAuthContext(req);
    const isGuest = !auth || auth.guest || !auth.uid;
    const wl = writeLimit(req, "FEEDBACK", isGuest ? "" : auth.uid);   /* v44.75: its own count, on also when the limits on questions are off */
    if (!wl.ok) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((wl.reset - Date.now()) / 1000))));
      return fail(res, 429, "rate-limit", "Too many submissions in the last hour. Please try again later.");
    }

    let b;
    try { b = await readJson(req); }
    catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", e.message === "too-large" ? "Request too large" : "Invalid JSON"); }

    const now = new Date().toISOString();
    const type = normalizeType(b.type || b.k);
    const rawRating = b.rating != null ? +b.rating : (b.n != null ? +b.n : null);
    const rating = rawRating !== null && Number.isFinite(rawRating) ? Math.max(1, Math.min(5, Math.round(rawRating))) : null;

    /* v44.75: only what the table takes. "meta" is never null there, the verdict is up or down, and the id of the answer goes into meta
       (the table has no column for it): before, the database refused every row sent here.
       A report on an answer carries no email address (CLAUDE.md, and the privacy text says so). */
    const verdictRaw = text(b.verdict, 16).toLowerCase();
    const meta = type === "contribution" ? {
      contribType: text(b.contribType || b.contributionType, 60),
      title: text(b.title, 300),
      authors: text(b.authors, 300),
      year: text(b.year, 20),
      abstract: text(b.abstract, 1500),
      link: text(b.link, 500)
    } : smallObject(b.meta);
    if (text(b.answerId, 80)) meta.answerId = text(b.answerId, 80);
    const record = {
      type,
      verdict: verdictRaw === "up" || verdictRaw === "down" ? verdictRaw : null,
      rating,
      product: text(b.product, 80),
      page: text(b.page || b.pageUrl, 200),
      question: text(b.question || b.q || b.lastQuestion, 1500),
      answerSnippet: text(b.answerSnippet || b.direct || b.answer, 2000),
      citedSources: list(b.citedSources || b.sources || b.shown, 20, 300),
      why: list(b.why, 10, 80),
      wrongRefs: list(b.wrongRefs || b.wrong, 10, 300),
      suggestedRef: text(b.suggestedRef || b.right, 500),
      note: text(b.note || b.msg || b.text, 2500),
      model: text(b.model, 80),
      level: text(b.level, 24),
      fit: text(b.fit, 40),
      sumRole: text(b.sumRole, 40),
      lang: text(b.lang, 16),
      meta,
      uid: isGuest ? null : auth.uid,
      userEmail: isGuest || type === "answer_report" ? "" : (auth.email || ""),
      clientId: isGuest ? "public" : (auth.clientId || "public"),
      status: "new",
      adminNotes: [],
      createdAt: now,
      updatedAt: now
    };

    if (dbConfigured()) {
      const added = await dbAdd("reviews", record);
      if (added && added.ok === false) {
        console.log("[review-fallback]", JSON.stringify(record));
        return res.status(200).json({ ok: true, stored: false, code: added.code || "db-error" });
      }
      const id = (added && (added.id || (added.data && added.data.id))) || null;
      return res.status(201).json({ ok: true, id, stored: true, status: "new" });
    }

    console.log("[review]", JSON.stringify(record));
    return res.status(200).json({ ok: true, stored: false, dbConfigured: false });
  }

  if (req.method === "GET") {
    const auth = await requireAuth(req, res, { allowGuest: false });
    if (!auth || auth.ok === false) return;

    if (!dbConfigured()) {
      return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false, items: [] });
    }

    const typeFilter = text(queryParam(req, "type"), 40);
    const statusFilter = text(queryParam(req, "status"), 24);
    const ratingFilter = queryParam(req, "rating") ? +queryParam(req, "rating") : null;
    const qFilter = text(queryParam(req, "q"), 120).toLowerCase();
    const limit = Math.max(1, Math.min(200, Math.floor(+queryParam(req, "limit") || 100)));

    const filters = [];
    if (auth.accessRole === "super_admin") {
      const cid = text(queryParam(req, "clientId"), 80);
      if (cid) filters.push({ field: "clientId", op: "==", value: cid });
    } else if (auth.accessRole === "client_admin") {
      filters.push({ field: "clientId", op: "==", value: auth.clientId || "public" });
    } else {
      filters.push({ field: "uid", op: "==", value: auth.uid });
    }
    if (typeFilter && VALID_TYPES.includes(typeFilter)) filters.push({ field: "type", op: "==", value: typeFilter });
    if (statusFilter && VALID_STATUSES.includes(statusFilter)) filters.push({ field: "status", op: "==", value: statusFilter });

    const out = await dbList("reviews", { filters, orderBy: { field: "createdAt", direction: "DESC" }, limit });
    if (out && out.ok === false) {
      return res.status(500).json(out);
    }
    let items = Array.isArray(out) ? out : ((out && (out.items || out.data)) || []);
    if (ratingFilter !== null && Number.isFinite(ratingFilter)) {
      items = items.filter(it => Number(it.rating) === ratingFilter);
    }
    if (qFilter) {
      items = items.filter(it =>
        String(it.note || "").toLowerCase().includes(qFilter) ||
        String(it.question || "").toLowerCase().includes(qFilter) ||
        String(it.product || "").toLowerCase().includes(qFilter) ||
        String(it.userEmail || "").toLowerCase().includes(qFilter)
      );
    }

    return res.status(200).json({ ok: true, items, total: items.length, dbConfigured: true });
  }

  if (req.method === "PATCH") {
    const auth = await requireAuth(req, res, { roles: ["super_admin", "client_admin"] });
    if (!auth || auth.ok === false) return;

    if (!dbConfigured()) {
      return res.status(200).json({ ok: false, code: "db-not-configured", dbConfigured: false });
    }

    let body;
    try { body = await readJson(req); }
    catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "bad-request", e.message === "too-large" ? "Request too large" : "Invalid JSON"); }

    const id = text(body.id || queryParam(req, "id"), 120);
    if (!id) return fail(res, 400, "missing-id", "Review id is required.");

    const existingRes = await dbGet(`reviews/${id}`);
    const existing = existingRes && existingRes.ok ? existingRes.data : existingRes;
    if (!existing) return fail(res, 404, "not-found", "Review not found.");

    if (auth.accessRole === "client_admin" && (existing.clientId || "public") !== (auth.clientId || "public")) {
      return fail(res, 403, "forbidden", "Cannot modify reviews outside your client account.");
    }

    const now = new Date().toISOString();
    const patch = { updatedAt: now };
    if (body.status != null) {
      const s = text(body.status, 24);
      if (!VALID_STATUSES.includes(s)) return fail(res, 400, "bad-status", "Invalid review status.");
      patch.status = s;
    }
    if (body.adminNote || body.reply) {
      const prevNotes = Array.isArray(existing.adminNotes) ? existing.adminNotes.slice() : [];
      prevNotes.push({
        text: text(body.adminNote || body.reply, 2000),
        by: auth.uid,
        byEmail: auth.email || "",
        at: now
      });
      patch.adminNotes = prevNotes;
    }

    const updated = await dbUpdate(`reviews/${id}`, patch);
    if (updated && updated.ok === false) return res.status(500).json(updated);

    try {
      await auditLog(auth, "review.update", "reviews", id, { status: existing.status }, patch);
    } catch (e) { /* do not block moderation */ }

    return res.status(200).json({ ok: true, id, updated: patch });
  }

  return fail(res, 405, "method-not-allowed", "Method not allowed");
}
