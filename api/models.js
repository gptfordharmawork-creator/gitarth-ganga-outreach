const OR_MODELS = "https://openrouter.ai/api/v1/models";

export default async function handler(req, res) {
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
