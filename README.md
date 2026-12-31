# Gitarth Ganga outreach site

Research website of Gitarth Ganga, Ahmedabad: the Arya Yug Vishay Kosh (ask or browse 7 Vishays, 507 sub-subjects, 11,042 scriptural
references), three directories (Aagam Suchi, Kruti Suchi, Jain Kruti Parivarik Kosh), Aagam Kalanidhan (Volume 1 to read, Manthan 1 to 5 to ask) and Other Books. Each answers from its own source; `ask.html` asks all of them together.

**Status:** v44.23. `main` is live at https://gitarth-ganga-outreach.vercel.app. Private repository.

> **Read [CLAUDE.md](CLAUDE.md) before changing anything.** It holds the owner's standing decisions, for people as much as for AI tools.

## How it is built
Plain HTML, CSS and JavaScript. No framework, no build step, nothing to install. The only server code is in `api/` (Vercel functions).

| Path | What it is |
|---|---|
| `index.html` | Home, Products, How it works, Plans, About (views, routed by `gg-views.js`) |
| `achaurya.html` | The Kosh: Ask and Browse |
| `kosh.html`, `product.html`, `help.html` | Kosh hub, the product pages, help |
| `kosh.js` and `round*.js` | The Ask page: matching, prompts, answer and quote checks |
| `gg-v44.js`, `gg-find.js`, `gg-arrange.js` | Browse, search, display rules |
| `ask.html`, `gg-ask.js` | Answers from one product (`?in=`) or from all of them |
| `gg-i18n.js` | Hindi and Gujarati interface text (drafts, awaiting review) |
| `api/` | `chat` (the only route to OpenRouter), `health`, `models`, shared rules in `_util.js` |
| `books/`, `kosh-data.js`, `kalanidhan/data/`, `search-index.js` | Built data. Do not edit by hand |
| `server.py`, `START SERVER.bat` | Local server that plays the part of `api/` |

## Run it on your computer
1. Install Python 3.
2. For AI answers, create a file named `openrouter.key` beside `server.py`, with your own OpenRouter key on one line. Git ignores it.
   Everything except AI answers works without a key.
3. Run `python server.py` (on Windows, double-click `START SERVER.bat`) and open http://localhost:8100.

`http://localhost:8100/api/health` says `"key": true` when the key was found.

## Deploy (Vercel)
- Framework preset: Other. No build command.
- Set `OPENROUTER_API_KEY` in Settings → Environment Variables, then redeploy. Without it the site works but AI answers are off.
- Optional variables: `ACCESS_CODES` (testing mode: asks for a code), `ALLOWED_ORIGINS` (extra domains that may call the API).
- A push to `main` makes a **production** deployment. Work on a branch: every branch gets its own preview address.
- `.vercelignore` keeps documents and local files out of the site.

## Rules that matter most
- **Never commit a key.** It lives only in Vercel's environment variables or in the ignored `openrouter.key`.
- Do not edit the scripture data, and do not loosen `verifyQuotes` or the proof checks in `kosh.js`.
- New interface text needs a Hindi and a Gujarati entry in `gg-i18n.js`.
- When you change a script or style file, raise the `?v=` stamp on its tags in the five pages.
- Plans and quotas run in the browser and are advisory, not enforced.

## More
[SETUP-openrouter-key.md](SETUP-openrouter-key.md) · [HOW-TO-ADD-OR-CHANGE-A-PART.md](HOW-TO-ADD-OR-CHANGE-A-PART.md) ·
[README-DEPLOY.md](README-DEPLOY.md) and [README-LOCAL.md](README-LOCAL.md) (older notes; where they differ, this file and CLAUDE.md win)

The changelogs, tests and build scripts are kept by the owner outside this repository.
