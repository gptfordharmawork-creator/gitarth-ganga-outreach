# Putting a version live

The site is on Vercel and is built from this GitHub repository.

| | |
|---|---|
| Live address | https://gitarth-ganga-outreach.vercel.app |
| Goes live | every push to `main`, within about two minutes |
| Preview | every other branch gets its own address. **AI answers work there only if the key is also set for Preview** |
| Framework preset | Other. No build command, no output folder |
| Functions | eleven: `chat`, `health`, `models`, `feedback`, `reviews`, `events`, `me`, `plan`, `prompts`, `sync`, `admin` (all of `/api/admin/*` is one function). Vercel's Hobby plan allows twelve. Files whose name begins with `_` are no functions |

## Settings in Vercel

Settings → Environment Variables. **A change works only after a new deployment.**

- `OPENROUTER_API_KEY`: required for everything that uses AI. See [SETUP-openrouter-key.md](SETUP-openrouter-key.md).
- All others are optional and have good defaults. The ones you may need:

| Name | Use |
|---|---|
| `ACCESS_CODES` | testing mode: every question needs one of these codes, separated by commas |
| `ALLOWED_ORIGINS` | a new domain of the site, for example `kosh.example.org` (with or without `https://`). Without it questions from that address are refused |
| `BOOKS_CLOSED` | close books on the Ask page, for example `M1` or `all` |
| `RATE_LIMIT_PER_HOUR` | AI calls per visitor (per account when signed in) and hour. Default 600 since v44.75; 0 = no limit. One question makes about six calls |
| `RATE_LIMIT_MODERATE`, `RATE_LIMIT_MAX` | the same for the two stronger answer levels: 300 and 120 |
| `WRITE_LIMIT_FEEDBACK`, `WRITE_LIMIT_EVENTS`, `WRITE_LIMIT_PLAN`, `WRITE_LIMIT_SYNC` | what one visitor may write in an hour: 40, 900, 30, 240 |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | a Redis store (Vercel → Storage → Upstash). With it the hourly count holds across all function instances; without it each instance counts for itself |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | accounts, plans, cloud sync, reports, the admin console. See [SETUP-AUTH-ADMIN.md](SETUP-AUTH-ADMIN.md) |
| `ALLOW_GUEST_ASK` | `0`: only signed-in readers may ask. The admin console can set the same |
| `LEVEL_MIN`, `LEVEL_MODERATE`, `LEVEL_MAX`, `LEVEL_CHECK` | another engine for a level |

The full list is in [ARCHITECTURE.md, section 13](ARCHITECTURE.md#13-switches-and-settings).

## Before a release

1. The owner has said yes **to this release**.
2. `npm test` passes (it runs `check.mjs`, the care check, the look-up questions and the tests of `api/`).
3. After a change of `supabase/schema.sql`: it was run again in the Supabase SQL editor (it is safe to run twice).
4. Every file that changed has a new `?v=` stamp: `node _source/stamps.mjs --set v44.78-2027-01-05` (your stamp), then `npm test`. Browsers keep a stamped file for ten minutes without asking again, so a changed file under its old stamp is served old beside new ones. The books and `lang/*.js` are loaded through a stamp inside a script ([HANDOFF.md](HANDOFF.md#how-work-goes-here)); raise that by hand when they change.
5. The release note is written in `gg-notices.js`.

## Release

```bash
git fetch origin main
```
```bash
git merge-base --is-ancestor origin/main HEAD && echo "safe to push"
```
```bash
git push origin HEAD:main
```

## After a release

Open https://gitarth-ganga-outreach.vercel.app/api/health. It must say `"ok": true` and `"key": true`, and `"cache": "shared"`. Then open one page and ask one question.

`"v": "43"` in that reply is a fixed marker, not the version of the site. The version is in the `?v=` stamp of the page's source.

## Going back

In Vercel: **Deployments** → the last good one → **Instant Rollback**. It takes seconds. Afterwards revert the change on `main` too, or the next push brings it back.

## What is never deployed

`.vercelignore` keeps these off the site: the local key files, `_source/`, `server.py`, `diagnose.html`, `limits.config`, `levels.config`, all documents in the main folder. Add a new private file there. The rewrite in `vercel.json` is only a second guard: **Vercel serves a file that exists before it looks at a rewrite.**

The server-only books (`api/_books.json`) and the indexes are packed with the function and cannot be opened by address; `vercel.json` sends `/api/_...` to the home page.
