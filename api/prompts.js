/* ============================================================
   GET  /api/prompts  — Returns effective role-based base prompts
                        (+ caller's own teacher customization if signed in)
   PATCH /api/prompts — Saves caller's own teacher customization layer
                        (subordinate to System & Admin role base prompts)
   ============================================================ */
import { sameSite, apiError } from './_util.js';
import { getAuthContext, requireAuth } from './_auth.js';
import { dbConfigured, dbGet, dbSet } from './_db.js';
import { ROLES, DEFAULT_ROLE_PROMPTS, mergeRolePrompts, sanitizeTeacherCustom } from './_prompts.js';

function fail(res, status, code, message) {
  if (typeof apiError === 'function') return apiError(res, status, code, message);
  return res.status(status).json({ ok: false, error: { code, message } });
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) return JSON.parse(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 32 * 1024) reject(new Error('Body too large')); });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!sameSite(req)) return fail(res, 403, 'origin', 'This endpoint serves gitarthganga.com only.');

  if (req.method === 'GET') {
    let baseOverride = null;
    let teacherCustom = null;
    let auth = null;
    try { auth = await getAuthContext(req); } catch (e) { auth = null; }

    if (dbConfigured()) {
      const baseRow = await dbGet('settings/ai_prompts');
      if (baseRow && baseRow.ok && baseRow.data) {
        baseOverride = baseRow.data.data || baseRow.data;
      }
      if (auth && auth.uid && !auth.guest) {
        const tcRow = await dbGet('settings/teacher_custom_' + auth.uid);
        if (tcRow && tcRow.ok && tcRow.data) {
          teacherCustom = sanitizeTeacherCustom(tcRow.data.data || tcRow.data);
        }
      }
    }

    return res.status(200).json({
      ok: true,
      dbConfigured: dbConfigured(),
      roles: ROLES,
      defaults: DEFAULT_ROLE_PROMPTS,
      prompts: mergeRolePrompts(baseOverride),
      teacherCustom: teacherCustom || sanitizeTeacherCustom({})
    });
  }

  if (req.method === 'PATCH' || req.method === 'POST') {
    const auth = await requireAuth(req, res, { allowGuest: false });
    if (!auth || auth.ok === false) return;
    let body;
    try { body = await readBody(req); } catch (e) { return fail(res, 400, 'bad-json', 'Invalid JSON body'); }
    const cleaned = sanitizeTeacherCustom(body.teacherCustom || body);
    if (!dbConfigured()) {
      return res.status(200).json({ ok: true, localOnly: true, dbConfigured: false, teacherCustom: cleaned });
    }
    const key = 'teacher_custom_' + auth.uid;
    const saved = await dbSet('settings/' + key, {
      id: key,
      data: cleaned,
      updatedBy: auth.email || auth.uid,
      updatedAt: new Date().toISOString()
    }, true);
    if (saved && saved.ok === false) return res.status(500).json(saved);
    return res.status(200).json({ ok: true, dbConfigured: true, teacherCustom: cleaned });
  }

  return fail(res, 405, 'method-not-allowed', 'Method not allowed');
}
