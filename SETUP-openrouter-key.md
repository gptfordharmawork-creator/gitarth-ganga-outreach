# Turning live AI answering on — set the OpenRouter key

**What's happening now:** the site loads and `/api/health` returns `ok`, but the
browser console repeatedly warns `OPENROUTER_API_KEY is not set on the server`.
Because no key is present, every AI feature (plain-language search, explain-in-
plain-English, and translation) silently falls back to local catalogue data. The
demo works, but no question ever reaches a model. This is a **deployment setting,
not a code change** — nothing in the site files needs editing.

The proof, from the code itself:

- `api/_util.js` reads the key from `process.env.OPENROUTER_API_KEY`.
- `api/chat.js` returns exactly `"OPENROUTER_API_KEY is not set on the server"`
  when that variable is empty.
- `api/health.js` returns `{ ok: true, key: false }` — so a passing health check
  does **not** mean the key is set. Watch the `key` field, not `ok`.

## Fix on Vercel (production site)

1. Open the project in the Vercel dashboard → **Settings** → **Environment
   Variables**.
2. Add a variable:
   - **Name:** `OPENROUTER_API_KEY`
   - **Value:** the key, one line, starting with `sk-or-v1-`
   - **Environments:** tick **Production** (and Preview/Development if you want AI
     on preview deploys too).
3. **Save**, then **redeploy** — environment variables only take effect on a new
   deployment. Trigger a redeploy from the Deployments tab, or push any commit.
4. Confirm: open `https://<your-site>/api/health` in a browser. It should now show
   `"key": true`. The console warning will be gone and AI answers will be live.

## Fix when running locally (`server.py`)

The same code path applies. Either:

- create a plain text file named `openrouter.key` next to `server.py`, paste the
  key inside (one line), save, and restart — or
- set an `OPENROUTER_API_KEY` environment variable before starting the server.

On startup `server.py` prints `AI key: found` or `not found`, so you get an
immediate confirmation.

## Notes

- The key is never sent to the browser in either path — the request is proxied
  through `/api/chat` (Vercel) or `server.py` (local).
- `openrouter.key` and `.env` are explicitly refused by `server.py`'s static file
  server, so they can't be fetched even if committed by accident. Still, prefer the
  Vercel environment variable in production and keep the key out of Git.
- If answers still fail after the key is set, the next thing to check is OpenRouter
  credit: a key with no credit returns HTTP 402 and the paid models fall through to
  the free rotation, which handles Devanagari less reliably.

---
**v38 note.** The key is never pasted into `kosh.js` or any other file in the
repo. Production: Vercel → Project → Settings → Environment Variables →
`OPENROUTER_API_KEY`. Local: `openrouter.key` beside `server.py` (git-ignored).
If a key ever ends up in a committed file, revoke it in the OpenRouter dashboard
first, then fix the file.
