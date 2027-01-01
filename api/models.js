import { sameSite, apiError } from "./_util.js";
import { requireAuth } from "./_auth.js";

const OR_MODELS = "https://openrouter.ai/api/v1/models";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    apiError(res, 405, "method-not-allowed", "Method not allowed.");
    return;
  }
  if (!sameSite(req)) {
    apiError(res, 403, "forbidden-origin", "This endpoint serves gitarthganga.com only.");
    return;
  }
  const ctx = await requireAuth(req, res, { roles: ["super_admin"] });
  if (!ctx) return;

  try {
    const r = await fetch(OR_MODELS, { method: "GET" });
    const data = await r.text();
    res.status(r.status);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.send(data);
  } catch (e) {
    res.status(502).json({ error: { message: String(e && e.message || e) } });
  }
}
