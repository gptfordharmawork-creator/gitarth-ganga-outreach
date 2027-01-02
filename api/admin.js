/* ============================================================
   Unified Admin API Router (keeps Vercel Hobby function count <= 12)
   Rewrites /api/admin/:resource -> /api/admin?resource=:resource
   ============================================================ */
import overview from './_admin/overview.js';
import clients from './_admin/clients.js';
import users from './_admin/users.js';
import reviews from './_admin/reviews.js';
import settings from './_admin/settings.js';
import usage from './_admin/usage.js';
import logs from './_admin/logs.js';
import activity from './_admin/activity.js';
import prompts from './_admin/prompts.js';

const ROUTES = {
  overview,
  clients,
  users,
  reviews,
  settings,
  usage,
  logs,
  activity,
  prompts
};

export default async function handler(req, res) {
  let resource = req.query && req.query.resource;
  if (Array.isArray(resource)) resource = resource[0];
  if (!resource && req.url) {
    const m = String(req.url).match(/^\/api\/admin\/([a-z0-9_-]+)/i);
    if (m) resource = m[1];
  }
  const fn = resource && ROUTES[String(resource).toLowerCase()];
  if (!fn) {
    return res.status(404).json({ ok: false, error: { code: 'not-found', message: 'Unknown admin endpoint.' } });
  }
  return fn(req, res);
}
