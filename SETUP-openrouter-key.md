# The OpenRouter key

One key pays for everything that uses AI: reading a question, the search by meaning, the answers, translations. It is set on the live site. You need this page to replace it, or to set it up somewhere else.

**The key is never written into a file that is committed**, never into a page, a script, a document or a chat. The browser never sees it: pages ask `/api/chat`, and the server adds the key.

## On Vercel

1. Open the project → **Settings** → **Environment Variables**.
2. Add `OPENROUTER_API_KEY` with the key as its value. It begins with `sk-or-v1-`.
3. Tick **Production**. Tick **Preview** too if answers should work on test addresses of branches.
4. Save, then make a **new deployment** (Deployments → the newest → Redeploy). Without it nothing changes.
5. Open `/api/health` on the site. It must say `"key": true`. `"ok": true` alone says only that the server runs.

`"key": true` means that a key is there, not that OpenRouter accepts it. Ask one question to be sure.

## On your computer

See [README-LOCAL.md](README-LOCAL.md).

## When answers fail

The reason stands in brackets at the end of the message on the page.

| Message | Reason | What to do |
|---|---|---|
| (no key) | the server has no key | steps 2 to 4 above |
| (401) | OpenRouter refuses the key | make a new key and replace the old one |
| (402) | no credit, or **the limit of this one key is used up**, or the request was larger than the credit left | OpenRouter → Credits, then Keys → this key → its limit |
| (404) | the engine is not offered to this account | OpenRouter → Settings → Privacy, and the engines in `api/_util.js` |
| (404 site) | the site's own server did not answer | Vercel → Deployments |
| (time), (network) | too slow, or no connection | try again; then Vercel → Logs |

Vercel → Logs shows lines that begin with `[Kosh] OpenRouter`, with the reason that OpenRouter gave. They never hold a question or the key.

There is no free engine as a reserve. If the key has no credit, there are no answers; Browse, reading, the directories and counting still work.

## If a key was seen by somebody

Revoke it at OpenRouter first. Then make a new one and set it as above. Cleaning the file where it stood comes last: a key that was once in git or in a chat counts as known.
