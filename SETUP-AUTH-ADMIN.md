# Setup Guide: Supabase Auth, Plans, Cloud Sync, Reviews & Admin Panel

This guide walks the site owner through configuring the Phase 0–4 backend infrastructure (**Supabase** Auth + Postgres/PostgREST, 3-tier plans with instant mock activation, cloud sync, unified reviews, Profile, and Admin Panel) without affecting the currently open public site until you are ready.

> **State of the code (2 January 2027):** `W.GG_OPEN = false` in `gg-open.js` since 1 January 2027, so sign-in and plans are shown. `PAYWALL_MODE = 'preview'` and `BILLING_ENABLED = false`: a plan is activated at once (`POST /api/plan`) and nobody is charged. Whether a visitor without an account may ask is `ALLOW_GUEST_ASK` (default: yes).
>
> **After every change of `supabase/schema.sql`, run the whole file again in the Supabase SQL Editor.** It is safe to run twice. v44.75 changed two policies in it (a reader cannot write a plan event, an admin's note or another address into a report, and cannot change the email shown to admins).

---

## 1. Create a Supabase Project & Run `supabase/schema.sql`

1. Go to [supabase.com](https://supabase.com), sign in, and create a new project (choose a region close to your readers, e.g. Mumbai / `ap-south-1`).
2. Wait ~1–2 minutes for provisioning to finish.
3. Open **SQL Editor → New query**.
4. Copy the entire contents of [supabase/schema.sql](supabase/schema.sql), paste it into the editor, and click **Run**.

What `supabase/schema.sql` creates:
- Tables: `clients`, `profiles`, `subscriptions`, `reviews`, `admin_logs`, `settings`, plus Phase 4 sync tables (`conversations`, `notes_papers`, `bookmarks`, `read_log`, `usage_daily`).
- Seed row in `clients`: `'public'` (`slug = 'public'`, `status = 'active'`, `plan_tier = 'free'`).
- Auth trigger `handle_new_user()` that automatically creates a `profiles` row whenever a user signs up.
- Helper functions (`current_access_role()`, `current_client_id()`, `is_super_admin()`, `is_client_admin()`) and strict **Row Level Security (RLS)** on every table.
- Server-write-only protection on `subscriptions`, `admin_logs`, `settings`, and `usage_daily` (writes go through Vercel `api/` using the service role key).

---

## 2. Vercel Environment Variables

Go to **Vercel → Project → Settings → Environment Variables** and add these (a new deployment is required after changing any variable):

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `SUPABASE_URL` | Required for DB/Auth/Admin | *(empty)* | Your project URL, e.g. `https://xxxxxxxxxxxx.supabase.co`. |
| `SUPABASE_ANON_KEY` | Required for Auth verification | *(empty)* | Public anon/publishable key from **Settings → API**. |
| `SUPABASE_SERVICE_ROLE_KEY` | Required for DB/Admin/Sync | *(empty)* | Secret `service_role` key from **Settings → API**. **Server-side only — never put this in any browser file or commit it.** |
| `SUPABASE_JWT_SECRET` | Optional | *(empty)* | Legacy HS256 JWT secret for local verification in `api/_auth.js`. If omitted, `api/_auth.js` verifies via `GET /auth/v1/user` (supports Supabase asymmetric ES256/RS256 keys). |
| `PAYWALL_MODE` | Optional | `preview` | `'preview'` soft-allows requests with locked-preview metadata. Set `'enforced'` only when ready to hard-block disallowed features/daily limits with HTTP `402`. |
| `ALLOW_GUEST_ASK` | Optional | `1` (allowed) | Set `'0'` to require a verified Supabase access token on `POST /api/chat`. |
| `RATE_LIMIT_PER_HOUR` | Optional | `600` | AI calls an hour for one visitor (one account when signed in). One question makes about six calls. `0` = no limit. Also `RATE_LIMIT_MODERATE` (`300`) and `RATE_LIMIT_MAX` (`120`). The admin console can set the hourly number. |
| `WRITE_LIMIT_FEEDBACK`, `WRITE_LIMIT_EVENTS`, `WRITE_LIMIT_PLAN`, `WRITE_LIMIT_SYNC` | Optional | `40`, `900`, `30`, `240` | What one visitor may write in an hour: reports and feedback, the activity log, plan changes, cloud sync. |
| `KV_REST_API_URL` | Optional, recommended | *(empty)* | Upstash Redis REST URL. With it the hourly count of questions holds across all function instances (`api/_rate.js`, used by `api/chat.js` since v44.75). When unset, each instance counts for itself. |
| `KV_REST_API_TOKEN` | Optional | *(empty)* | Upstash Redis REST token paired with `KV_REST_API_URL`. **Server-side only — never commit or expose to the browser.** |

> Until `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set, `/api/admin/*` and `/api/sync` safely return `{ ok: false, code: 'db-not-configured' }` and the Admin Panel displays an amber setup banner.

---

## 3. Fill `supabase-config.js` (Public Values ONLY)

Open [supabase-config.js](supabase-config.js) and fill in your **public** project URL and anon/publishable key from **Supabase → Settings → API**:

```js
window.GG_SUPABASE = {
  url: 'https://xxxxxxxxxxxx.supabase.co',
  anonKey: 'YOUR_PUBLIC_ANON_KEY' // NEVER paste service_role here!
};
```

- When left empty (`''`), the app runs cleanly in local/open mode with zero crashes.
- `gg-supabase.js` stores the browser session in `localStorage['gg.sb.session']` (keeping the `gg.` prefix so "Delete my data from this device" clears it).
- **Never** paste `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_JWT_SECRET` into `supabase-config.js` or any client-side file.

---

## 4. Create Your Admin User & Grant `super_admin`

1. Sign up normally on the site (or create a user in **Supabase → Authentication → Users → Add user**).
2. In **Supabase → SQL Editor**, promote your user to `super_admin`:

```sql
update public.profiles
set access_role = 'super_admin',
    client_id   = 'public'
where email = 'YOUR_ADMIN_EMAIL@example.com';
```

3. Sign out and sign back in on the site so your session refreshes.
4. Open `/admin.html` — you should see all 7 tabs (`#overview`, `#clients`, `#users`, `#reviews`, `#plans`, `#health`, `#audit`).
5. Create any additional tenant organizations in `#clients` and assign `client_admin` or `member` roles in `#users`.

> **Note on `access_role` vs `role`:** Authorization always uses `access_role` (`super_admin` | `client_admin` | `member` | `guest`). The existing scholarly reading persona (`role`: `student` | `teacher` | `researcher`) is completely separate and stored in `profiles.reader_role`.

---

## 5. `W.GG_OPEN = false`: login is required

**This is the state of the code since 1 January 2027.** The steps are kept for a copy that starts from `true`. Once Supabase Auth, `supabase/schema.sql`, Vercel env vars, `supabase-config.js`, and your `super_admin` user are verified:

1. In [gg-open.js](gg-open.js), change:
   ```js
   W.GG_OPEN = false;
   ```
2. (Optional) In Vercel env vars, set `ALLOW_GUEST_ASK=0` to require authentication on `POST /api/chat`.
3. (Optional) Keep `PAYWALL_MODE=preview` until you want hard enforcement, then set `PAYWALL_MODE=enforced`.
4. Raise the `?v=` cache-bust stamp across all HTML pages and the 5 JS files that carry it (see [HANDOFF.md](HANDOFF.md#how-work-goes-here)).
5. Test sign-up, sign-in, `profile.html` (including **Sync to Cloud** / **Pull from Cloud**), asking a question, submitting a review, and `/admin.html` on a Vercel Preview deployment before pushing to `main`.

To revert to open access at any time, set `W.GG_OPEN = true` (and `ALLOW_GUEST_ASK=1` if changed) and redeploy.

---

## 6. The 3 Plans, Instant Mock Activation & Future Billing Seam

| Plan ID | Name | Display Price | Daily Questions | Activation |
|---|---|---|---|---|
| `free` | Free | `$0` | `3 questions/day` | Instant (default for new accounts) |
| `basic` | Basic | `$1` | `10 questions/day` | Instant mock activation |
| `unlimited` | Unlimited | `$8` | `Unlimited questions/day` | Instant mock activation |

- Current mode flags: `MOCK_PLAN_ACTIVATION = true` and `BILLING_ENABLED = false` (`api/_plans.js`, `api/_billing.js`, `plans-config.js`).
- Clicking a plan button posts to `POST /api/plan`, which immediately activates `free`, `basic`, or `unlimited` (`{ ok: true, activated: true, plan, mock: true, billingEnabled: false, message: 'Plan activated!' }`) and persists to `subscriptions` and `profiles` when Supabase is configured. No card or payment details are collected anywhere.
- **Note:** While `W.GG_OPEN = true`, guest preview sessions bypass limits so open visitors aren't blocked.
- **In the admin console** (Plans): the paywall mode and, for each plan, the questions a day and the highest answer level. Since v44.75 what is saved there is in force on the server within a minute. `enforced` with demo plans means: a Free reader is stopped after the day's questions and can activate a larger plan at once, without payment.
- **Suspending a user** in the admin console now works: a suspended account cannot ask, sync or change anything.

### Wiring Stripe or Razorpay Later (`api/_billing.js`)

`api/_billing.js` is the single seam to replace when ready for live billing:
1. Add provider secrets to Vercel env vars (`STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, or `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` + `RAZORPAY_WEBHOOK_SECRET`).
2. Implement the exported stubs in `api/_billing.js`: `createCheckoutSession`, `handleWebhook`, `cancelSubscription`, and `syncEntitlement` (writing verified status to `subscriptions` via `api/_db.js`).
3. Add a dedicated `api/billing/webhook.js` route that verifies the raw-body webhook signature.
4. Set `BILLING_ENABLED = true`, `MOCK_PLAN_ACTIVATION = false`, and `PAYWALL_MODE = 'enforced'`.
5. Update the privacy text in `gg-tools.js` (all 7 languages) to name the payment processor before going live.
