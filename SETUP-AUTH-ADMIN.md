# Setup Guide: Supabase Auth, Plans, Cloud Sync, Reviews & Admin Panel

This guide walks the site owner through configuring the Phase 0–4 backend infrastructure (**Supabase** Auth + Postgres/PostgREST, 3-tier plans with instant mock activation, cloud sync, unified reviews, Profile, and Admin Panel) without affecting the currently open public site until you are ready.

> **Safety default:** The repository ships with `W.GG_OPEN = true` (`gg-open.js`), `PAYWALL_MODE = 'preview'`, `MOCK_PLAN_ACTIVATION = true`, and `BILLING_ENABLED = false`. Pushing this code does **not** lock out visitors and does **not** charge anyone.

---

## 1. Create a Supabase Project & Run `supabase/schema.sql`

1. Go to [supabase.com](https://supabase.com), sign in, and create a new project (choose a region close to your readers, e.g. Mumbai / `ap-south-1`).
2. Wait ~1–2 minutes for provisioning to finish.
3. Open **SQL Editor → New query**.
4. Copy the entire contents of [supabase/schema.sql](supabase/schema.sql), paste it into the editor, and click **Run**.
5. Do the same with [supabase/reports.sql](supabase/reports.sql). It deletes what readers send within one year (the owner's decision of 1 January 2027).

What `supabase/schema.sql` creates:
- Tables: `clients`, `profiles`, `subscriptions`, `reviews`, `admin_logs`, `settings`, plus Phase 4 sync tables (`conversations`, `notes_papers`, `bookmarks`, `read_log`, `usage_daily`) and `rate_limits`.
- Rights on every table for the server's secret key only. Supabase no longer gives new tables any rights by themselves (since 30 October 2026).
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
| `RATE_LIMIT_PER_HOUR` | Optional | `120` | Hourly per-visitor API call limit (`0` disables locally). `api/_rate.js` can count it for all server instances together in Supabase (table `rate_limits`); it needs no setting of its own, but no route calls it yet. |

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

## 5. Flip `W.GG_OPEN = false` When Ready to Require Login

Once Supabase Auth, `supabase/schema.sql`, Vercel env vars, `supabase-config.js`, and your `super_admin` user are verified:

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

### Wiring Stripe or Razorpay Later (`api/_billing.js`)

`api/_billing.js` is the single seam to replace when ready for live billing:
1. Add provider secrets to Vercel env vars (`STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, or `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` + `RAZORPAY_WEBHOOK_SECRET`).
2. Implement the exported stubs in `api/_billing.js`: `createCheckoutSession`, `handleWebhook`, `cancelSubscription`, and `syncEntitlement` (writing verified status to `subscriptions` via `api/_db.js`).
3. Add a dedicated `api/billing/webhook.js` route that verifies the raw-body webhook signature.
4. Set `BILLING_ENABLED = true`, `MOCK_PLAN_ACTIVATION = false`, and `PAYWALL_MODE = 'enforced'`.
5. Update the privacy text in `gg-tools.js` (all 7 languages) to name the payment processor before going live.
