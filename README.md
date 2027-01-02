# Gitarth Ganga outreach

> **New here? Read [CLAUDE.md](CLAUDE.md) (the rules), then [HANDOFF.md](HANDOFF.md) (how to take over), then [ARCHITECTURE.md](ARCHITECTURE.md) (how it works and where everything is).**

The research website of Gitarth Ganga, Ahmedabad. It lets people read, search and ask:

- the **Arya Yug Vishay Kosh**, an encyclopedia of original passages from Jain scriptures: 7 subjects (Vishays), 507 sub-subjects, 11,042 passages;
- **Aagam Kalanidhan**, Volume 1: twelve books and a flow chart, to read and to ask;
- nine **other works** to ask: Manthan 1 to 5, Dharmatirth 1 and 4, the introduction to the 13 Kosh, and the charts;
- three **directories**: Aagam Suchi, Kruti Suchi and Jain Kruti Parivarik Kosh.

Answers are written by AI, but only from these texts, and every quotation is taken letter for letter from them.

**Status:** v44.75 (2 January 2027) on branch `claude/production-hardening`; `main` is live at https://gitarth-ganga-outreach.vercel.app. Private repository.

## Read these first

| File | For |
|---|---|
| [CLAUDE.md](CLAUDE.md) | **the owner's decisions.** Read it before you change anything, as a person or as an AI tool |
| [HANDOFF.md](HANDOFF.md) | taking over: how work goes here, traps, known faults, open points |
| [ARCHITECTURE.md](ARCHITECTURE.md) | how everything works, and [which file holds which feature](ARCHITECTURE.md#18-feature-map-where-everything-lives) |
| [README-LOCAL.md](README-LOCAL.md) | running the site on your computer |
| [README-DEPLOY.md](README-DEPLOY.md) | putting a version live, going back, settings in Vercel |
| [SETUP-openrouter-key.md](SETUP-openrouter-key.md) | the key for the AI, and what to do when answers fail |
| [SETUP-AUTH-ADMIN.md](SETUP-AUTH-ADMIN.md) | Supabase Auth, 3-tier plans, cloud sync, `profile.html` & `admin.html` setup |
| [HOW-TO-ADD-OR-CHANGE-A-PART.md](HOW-TO-ADD-OR-CHANGE-A-PART.md) | new or corrected texts |
| [_source/hybrid-search/README.md](_source/hybrid-search/README.md) | rebuilding the search indexes |

## What the site can do

- **Ask** in any language. The Kosh has its own page (`achaurya.html`); `ask.html` asks one product, or all together.
- **Look up and count** without AI: "all definitions of ...", "how many times does ... occur", "what does this book hold".
- **Articles** in sections, each point with its passage.
- **Browse** the Kosh by subject, type of passage, granth, text layer, commentator and first letter.
- **Read** Volume 1 of Aagam Kalanidhan on the page.
- **Work with an answer:** see the source beside it, a map, notes with export to Word and slides, a cite note by mail or WhatsApp, a report when something is wrong.
- **Seven interface languages:** English, Hindi, Gujarati, German, Russian, Arabic, Malay.
- **Accounts and three demo plans** (Free, Basic, Unlimited) since 1 January 2027: sign-in through Supabase, a plan is activated at once and nothing is charged. A signed-in reader's research is kept with the account. Whether somebody may ask without an account is a setting of the server (`ALLOW_GUEST_ASK`).

## Start

Plain HTML, CSS and JavaScript. No framework, no build step.

```bash
python server.py
```

Then open http://localhost:8100. This is enough for the pages, Browse and the design.

```bash
npm test
```

runs every check that needs no key: the built files, the care check, the look-up questions, and the functions of `api/` against a stand-in database that enforces `supabase/schema.sql`. **Answers on this server take an older way than the live site**; [README-LOCAL.md](README-LOCAL.md) says how to test real ones.

## Five rules

1. **Never commit a key.** It lives in Vercel, or in a file that git ignores.
2. **Never edit the texts by hand, and never loosen a check** that stands between the AI and the reader.
3. **A push to `main` goes live.** Work on a branch and ask the owner before each release.
4. **New interface text needs all six translations** in the same change.
5. **Raise the `?v=` stamp** when a script or style file changes (`node _source/stamps.mjs --set <stamp>` does it; `npm test` checks it), and rebuild the indexes when a text changes.
