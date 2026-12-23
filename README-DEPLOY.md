# Deploying the Achaurya platform (Vercel + GitHub)

## The one setting that everything depends on

The AI answers only if the serverless functions can see the key:

1. Vercel dashboard → your project → **Settings → Environment Variables**
2. Add `OPENROUTER_API_KEY` = your OpenRouter key (starts `sk-or-v1-…`)
3. Apply to **Production** (and Preview if you use previews)
4. **Redeploy** — env changes do not apply to already-built deployments.

Check it live: open `https://<your-app>.vercel.app/api/health` — it must say
`{"ok":true,"key":true}`. If `key` is `false`, the variable is missing or the
redeploy has not happened.

No key ever sits in the repository. The browser talks only to `/api/chat`,
which adds the key on the server (`api/_util.js` reads `process.env.OPENROUTER_API_KEY`).
For local work outside Vercel, copy `.env.example` to `.env` and run `vercel dev`,
which loads it automatically. `.env` is git-ignored — never commit it.

## Why the first question used to fail (fixed in v14)

The page probes `/api/health` once to discover the backend. On a cold
serverless start that probe can take a couple of seconds; asking before it
finished made the page believe there was no key, and it answered with
"The Kosh is not able to answer…". The ask flow now waits for the probe
(retrying up to 3 times), so the first question goes through.

Also fixed: a key **without credit** (OpenRouter error 402) now falls through
automatically from the paid engines (Gemini Flash → GPT-4.1 mini → Haiku 4.5)
to free ones (DeepSeek V3 → Llama 3.3 → free router) instead of failing, and
an answer without the shastra path is rejected and retried on the next engine.

## "It opens on achaurya.html"

`vercel.json` maps `/` and `/home` to `index.html`, so the root of the site is
the home page. If a browser lands on Achaurya, the visited URL itself is
`/achaurya.html` (an old bookmark, or the link that was shared). Share the bare
domain and it opens on Home.

## Updating through GitHub

Replace only the files from `GG_github_changed_v14.zip` in the repository,
commit, push — Vercel builds automatically. `kosh-data.js` and the images are
untouched in this update.

## Model chain (kosh.js → `AI`)

`primary` = paid engines tried first (fast, reliable with Devanagari); free
engines follow automatically. `hedgeSec: 4` starts the next engine alongside
after 4 s; `timeoutSec: 30` abandons a stalled one. Set `useFreeFirst: true`
to run on free engines only.
