// Feedback drop from the Kosh chat (kosh-research.js §13). Stateless: it is
// logged to the function output so the institute can read it in the Vercel
// logs; the researcher's mail client carries the canonical copy.
export default async function handler(req, res){
  if (req.method !== 'POST'){ res.status(405).json({ ok:false }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    console.log('[kosh-feedback]', JSON.stringify({ kind: body.k, text: String(body.text || '').slice(0, 2000),
      user: body.user || '', lastQuestion: body.q || '', at: new Date().toISOString() }));
    res.status(200).json({ ok:true });
  } catch (e){ res.status(400).json({ ok:false }); }
}
