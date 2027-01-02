import { sameSite, apiError } from '../_util.js';
import { requireAuth } from '../_auth.js';
import { dbConfigured, dbGet, dbSet, auditLog } from '../_db.js';
import { ROLES, DEFAULT_ROLE_PROMPTS, mergeRolePrompts, sanitizeLayerText } from '../_prompts.js';

function fail(res, status, code, message) {
  if (typeof apiError === 'function') return apiError(res, status, code, message);
  return res.status(status).json({ ok: false, error: { code, message } });
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) return JSON.parse(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 64 * 1024) reject(new Error('Body too large')); });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!sameSite(req)) return fail(res, 403, 'origin', 'This endpoint serves gitarthganga.com only.');

  const auth = await requireAuth(req, res, { roles: ['super_admin', 'client_admin'] });
  if (!auth || auth.ok === false) return;

  if (req.method === 'GET') {
    let stored = null;
    if (dbConfigured()) {
      const row = await dbGet('settings/ai_prompts');
      if (row && row.ok && row.data) {
        stored = row.data.data || row.data;
      }
    }
    return res.status(200).json({
      ok: true,
      dbConfigured: dbConfigured(),
      roles: ROLES,
      defaults: DEFAULT_ROLE_PROMPTS,
      prompts: mergeRolePrompts(stored)
    });
  }

  if (req.method === 'PATCH' || req.method === 'POST') {
    if (auth.accessRole !== 'super_admin') {
      return fail(res, 403, 'forbidden', 'Only Super Admin can update global role base prompts.');
    }
    if (!dbConfigured()) {
      return res.status(200).json({ ok: false, code: 'db-not-configured', dbConfigured: false });
    }
    let body;
    try { body = await readBody(req); } catch (e) { return fail(res, 400, 'bad-json', 'Invalid JSON body'); }
    const incoming = body.prompts || body;
    const prevRow = await dbGet('settings/ai_prompts');
    const prevData = (prevRow && prevRow.ok && prevRow.data && (prevRow.data.data || prevRow.data)) || {};
    const nextData = {};
    for (const role of ROLES) {
      const rawVal = incoming[role] && typeof incoming[role] === 'object' ? incoming[role].prompt : incoming[role];
      const cleaned = sanitizeLayerText(rawVal, 3000);
      nextData[role] = {
        label: DEFAULT_ROLE_PROMPTS[role].label,
        prompt: cleaned || DEFAULT_ROLE_PROMPTS[role].prompt
      };
    }
    const saved = await dbSet('settings/ai_prompts', {
      id: 'ai_prompts',
      data: nextData,
      updatedBy: auth.email || auth.uid || 'super_admin',
      updatedAt: new Date().toISOString()
    }, true);
    if (saved && saved.ok === false) return res.status(500).json(saved);
    await auditLog(auth, 'prompts.update', 'settings', 'ai_prompts', prevData, nextData);
    return res.status(200).json({ ok: true, prompts: nextData, dbConfigured: true });
  }

  return fail(res, 405, 'method-not-allowed', 'Method not allowed');
}
