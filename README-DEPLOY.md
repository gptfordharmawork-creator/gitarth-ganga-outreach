# Putting a version live

The site is on Vercel and is built from this GitHub repository.

| | |
|---|---|
| Live address | https://gitarth-ganga-outreach.vercel.app |
| Goes live | every push to `main`, within about two minutes |
| Preview | every other branch gets its own address. **AI answers work there only if the key is also set for Preview** |
| Framework preset | Other. No build command, no output folder |
| Functions | `api/chat.js`, `api/health.js`, `api/models.js`, `api/feedback.js` |

## Settings in Vercel

Settings → Environment Variables. **A change works only after a new deployment.**

- `OPENROUTER_API_KEY`: required for everything that uses AI. See [SETUP-openrouter-key.md](SETUP-openrouter-key.md).
- All others are optional and have good defaults. The ones you may need:

| Name | Use |
|---|---|
| `ACCESS_CODES` | testing mode: every question needs one of these codes, separated by commas |
| `ALLOWED_ORIGINS` | a new domain of the site, for example `https://kosh.example.org`. Without it questions from that address are refused |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | the store for the reports of readers. Vercel sets them when the store is connected ([HANDOFF.md](HANDOFF.md#the-reports-of-readers)) |
| `BOOKS_CLOSED` | close books on the Ask page, for example `M1` or `all` |
| `RATE_LIMIT_PER_HOUR` | AI calls per visitor and hour; 0 = no limit, as now. One question makes several calls |
| `LEVEL_MIN`, `LEVEL_MODERATE`, `LEVEL_MAX`, `LEVEL_CHECK` | another engine for a level |

The full list is in [ARCHITECTURE.md, section 13](ARCHITECTURE.md#13-switches-and-settings).

## Before a release

1. The owner has said yes **to this release**.
2. `node _source/hybrid-search/check.mjs` says `ok` everywhere.
3. The `?v=` stamp is raised on all pages and in the five scripts that carry it ([HANDOFF.md](HANDOFF.md#how-work-goes-here)). Without it browsers may mix old and new files.
4. The release note is written in `gg-notices.js`.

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

Open https://gitarth-ganga-outreach.vercel.app/api/health. It must say `"ok": true` and `"key": true`, `"cache": "shared"` and `"reports": "kept"`. Then open one page and ask one question.

`"v": "43"` in that reply is a fixed marker, not the version of the site. The version is in the `?v=` stamp of the page's source.

## Going back

In Vercel: **Deployments** → the last good one → **Instant Rollback**. It takes seconds. Afterwards revert the change on `main` too, or the next push brings it back.

## What is never deployed

`.vercelignore` keeps these off the site: the local key files, `_source/`, `server.py`, `diagnose.html`, `limits.config`, `levels.config`, all documents in the main folder. Add a new private file there. The rewrite in `vercel.json` is only a second guard: **Vercel serves a file that exists before it looks at a rewrite.**

The server-only books (`api/_books.json`) and the indexes are packed with the function and cannot be opened by address; `vercel.json` sends `/api/_...` to the home page.
