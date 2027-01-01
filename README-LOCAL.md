# Running the site on your computer

## Pages, Browse, design, counting

1. Install Python 3. Nothing else is needed.
2. Start the server:

```bash
python server.py
```

On Windows you can double-click `START SERVER.bat`. It opens http://localhost:8100 (or the next free number).

Two things it prints are out of date and harmless: the name "BUILD v17a", and the warning "OLD FILES DETECTED". The warning comes from a check that expects six products, and also when there is no key. The repair is described in [HANDOFF.md](HANDOFF.md#3-the-false-old-files-detected).

## The key for AI answers

Everything except AI works without a key. For AI, do **one** of these in the folder of `server.py`; git ignores both files:

- a file named `.env` with the line `OPENROUTER_API_KEY=` and your key after it, or
- a file named `openrouter.key` with only the key on one line.

Start the server again. http://localhost:8100/api/health must say `"key": true`. On Windows, check that the first file did not get `.txt` at the end of its name.

## Real answers need the real functions

`server.py` is an older copy of `api/` in Python. It counts words and lists the contents of a book as the live site does. But it does not have the newer reading of a question, the search in every script, the second look at the results, the first passages, the cache or `/api/feedback`. The page notices this and answers in the older way.
**So an answer from `server.py` does not show what the live site would say.**

To test answers, run the functions themselves with Node (tried with version 22):

- the small runner in [HANDOFF.md, "Testing"](HANDOFF.md#testing), or
- `vercel dev`, if you have the Vercel tools and access to the project.

The comparison is in [ARCHITECTURE.md, section 17](ARCHITECTURE.md#17-local-and-production).

## Which engines answer?

http://localhost:8100/diagnose.html asks every engine a test question with your key and shows what came back. It costs a little credit. It is not on the live site.

## Limits on your own copy

A file named `limits.config` beside `server.py` can hold the numbers of [section 13](ARCHITECTURE.md#13-switches-and-settings), one on each line, for example `RATE_LIMIT_PER_HOUR=10`. Git does not ignore it: do not commit it.
