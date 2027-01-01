-- ============================================================================
-- Gitarth Ganga — Multi-Tenant Supabase Schema & Row Level Security (RLS)
-- ============================================================================
-- Copy-paste into Supabase SQL Editor and click Run.
-- Safe to re-run (uses IF NOT EXISTS / OR REPLACE / ON CONFLICT DO NOTHING).
--
-- Tables:
--   1. clients        — Tenant / organization records ('public' seeded by default)
--   2. profiles       — User profiles linked to auth.users(id)
--   3. subscriptions  — Server-written plan state ('free' | 'basic' | 'unlimited')
--   4. reviews        — Unified feedback, answer reports, ratings, contributions, plan events
--   5. admin_logs     — Append-only audit log
--   6. settings       — Non-secret global / paywall config
--   7. conversations  — Phase 4 synced chat history
--   8. notes_papers   — Phase 4 synced research notes / papers
--   9. bookmarks      — Phase 4 synced saved passages / bookmarks
--  10. read_log       — Phase 4 synced sub-subject reading log
--  11. usage_daily    — Server-written daily question counters
--  12. rate_limits    — Server-written hourly counters (api/_rate.js)
-- Then run reports.sql: it deletes what readers send within one year.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Clients / Tenants
-- ----------------------------------------------------------------------------
create table if not exists public.clients (
  id text primary key,
  name text not null,
  slug text unique not null,
  status text not null default 'active' check (status in ('active', 'suspended')),
  plan_tier text not null default 'free' check (plan_tier in ('free', 'basic', 'unlimited')),
  domains jsonb not null default '[]'::jsonb,
  seat_limit int not null default 0,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Seed default tenant for individual self-signups
insert into public.clients (id, name, slug, status, plan_tier, domains, seat_limit)
values ('public', 'Public', 'public', 'active', 'free', '[]'::jsonb, 0)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 2. User Profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  client_id text not null default 'public' references public.clients(id),
  access_role text not null default 'member' check (access_role in ('super_admin', 'client_admin', 'member')),
  reader_role text not null default 'student' check (reader_role in ('student', 'teacher', 'researcher')),
  plan_tier text not null default 'free' check (plan_tier in ('free', 'basic', 'unlimited')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  inst text,
  field text,
  lang text not null default 'en',
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_client_role
  on public.profiles (client_id, access_role);

-- Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, client_id, access_role, plan_tier)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    coalesce(nullif(new.raw_app_meta_data ->> 'client_id', ''), 'public'),
    case
      when (new.raw_app_meta_data ->> 'access_role') in ('super_admin', 'client_admin', 'member')
        then new.raw_app_meta_data ->> 'access_role'
      else 'member'
    end,
    'free'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. Subscriptions (server-written only)
-- ----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id text primary key,
  scope_type text not null default 'user' check (scope_type in ('user', 'client')),
  scope_id text not null,
  client_id text not null default 'public' references public.clients(id),
  plan text not null default 'free' check (plan in ('free', 'basic', 'unlimited')),
  active boolean not null default true,
  trial boolean not null default false,
  billing_mode text not null default 'mock' check (billing_mode in ('mock', 'static', 'manual', 'stripe', 'razorpay')),
  currency text not null default 'usd',
  receipt_email text,
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  updated_by text,
  updated_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_client
  on public.subscriptions (client_id, scope_id);

-- ----------------------------------------------------------------------------
-- 4. Unified Reviews & Feedback
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id text primary key,
  client_id text not null default 'public' references public.clients(id),
  uid uuid,
  user_email text,
  type text not null default 'feedback' check (type in ('answer_report', 'rating', 'feedback', 'contribution', 'plan_event')),
  verdict text check (verdict is null or verdict in ('up', 'down')),
  rating int check (rating is null or (rating >= 1 and rating <= 5)),
  product text,
  page text,
  question text,
  answer_snippet text,
  cited_sources jsonb not null default '[]'::jsonb,
  why jsonb not null default '[]'::jsonb,
  wrong_refs jsonb not null default '[]'::jsonb,
  suggested_ref text,
  note text,
  model text,
  level text,
  fit text,
  sum_role text,
  lang text,
  meta jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved', 'archived')),
  admin_notes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reviews_client_status_created
  on public.reviews (client_id, status, created_at desc);

create index if not exists idx_reviews_uid_created
  on public.reviews (uid, created_at desc);

-- ----------------------------------------------------------------------------
-- 5. Admin Audit Logs (append-only, server-written)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_logs (
  id text primary key,
  actor_uid text,
  actor_email text,
  actor_role text,
  actor_client_id text,
  action text not null,
  target_type text,
  target_id text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_logs_client_created
  on public.admin_logs (actor_client_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 6. Global Settings (server-written)
-- ----------------------------------------------------------------------------
create table if not exists public.settings (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7–11. Phase 4 User Cloud Sync Tables
-- ----------------------------------------------------------------------------
create table if not exists public.conversations (
  id text primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  client_id text not null default 'public' references public.clients(id),
  product text,
  title text,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_conversations_uid_updated
  on public.conversations (uid, updated_at desc);

create table if not exists public.notes_papers (
  id text primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  client_id text not null default 'public' references public.clients(id),
  title text,
  html text,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notes_papers_uid_updated
  on public.notes_papers (uid, updated_at desc);

create table if not exists public.bookmarks (
  id text primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  client_id text not null default 'public' references public.clients(id),
  sub_subject_no text,
  granth text,
  snippet text,
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookmarks_uid_created
  on public.bookmarks (uid, created_at desc);

create table if not exists public.read_log (
  id text primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  client_id text not null default 'public' references public.clients(id),
  sub_subject_no text not null,
  last_read_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_read_log_uid_no
  on public.read_log (uid, sub_subject_no);

create table if not exists public.usage_daily (
  id text primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  client_id text not null default 'public' references public.clients(id),
  date text not null,
  count int not null default 0 check (count >= 0),
  updated_at timestamptz not null default now(),
  unique (uid, date)
);

-- ----------------------------------------------------------------------------
-- Helper SQL Functions for RLS (SECURITY DEFINER avoids recursive RLS reads)
-- ----------------------------------------------------------------------------
create or replace function public.current_access_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select access_role from public.profiles where id = auth.uid()),
    'member'
  );
$$;

create or replace function public.current_client_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select client_id from public.profiles where id = auth.uid()),
    'public'
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and public.current_access_role() = 'super_admin';
$$;

create or replace function public.is_client_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and public.current_access_role() = 'client_admin';
$$;

-- ----------------------------------------------------------------------------
-- Enable Row Level Security (RLS) on ALL tables
-- ----------------------------------------------------------------------------
alter table public.clients       enable row level security;
alter table public.profiles      enable row level security;
alter table public.subscriptions enable row level security;
alter table public.reviews       enable row level security;
alter table public.admin_logs    enable row level security;
alter table public.settings      enable row level security;
alter table public.conversations enable row level security;
alter table public.notes_papers  enable row level security;
alter table public.bookmarks     enable row level security;
alter table public.read_log      enable row level security;
alter table public.usage_daily   enable row level security;

-- ----------------------------------------------------------------------------
-- RLS Policies: clients
-- ----------------------------------------------------------------------------
drop policy if exists "clients_select_scoped" on public.clients;
create policy "clients_select_scoped" on public.clients
  for select using (
    public.is_super_admin()
    or (auth.uid() is not null and id = public.current_client_id())
  );

drop policy if exists "clients_all_super_admin" on public.clients;
create policy "clients_all_super_admin" on public.clients
  for all
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- RLS Policies: profiles
-- ----------------------------------------------------------------------------
drop policy if exists "profiles_select_scoped" on public.profiles;
create policy "profiles_select_scoped" on public.profiles
  for select using (
    id = auth.uid()
    or public.is_super_admin()
    or (public.is_client_admin() and client_id = public.current_client_id())
  );

-- Owners may update ONLY safe profile columns; privileged columns must stay unchanged.
drop policy if exists "profiles_update_owner_safe" on public.profiles;
create policy "profiles_update_owner_safe" on public.profiles
  for update
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and access_role = (select p.access_role from public.profiles p where p.id = auth.uid())
    and client_id   = (select p.client_id   from public.profiles p where p.id = auth.uid())
    and status      = (select p.status      from public.profiles p where p.id = auth.uid())
    and plan_tier   = (select p.plan_tier   from public.profiles p where p.id = auth.uid())
  );

-- No client insert/delete policies => service_role (and signup trigger) only.

-- ----------------------------------------------------------------------------
-- RLS Policies: subscriptions (no client writes)
-- ----------------------------------------------------------------------------
drop policy if exists "subscriptions_select_scoped" on public.subscriptions;
create policy "subscriptions_select_scoped" on public.subscriptions
  for select using (
    public.is_super_admin()
    or (auth.uid() is not null and scope_id = auth.uid()::text)
    or (public.is_client_admin() and client_id = public.current_client_id())
  );

-- ----------------------------------------------------------------------------
-- RLS Policies: reviews
-- ----------------------------------------------------------------------------
drop policy if exists "reviews_insert_owner" on public.reviews;
create policy "reviews_insert_owner" on public.reviews
  for insert with check (
    auth.uid() is not null
    and uid = auth.uid()
    and client_id = public.current_client_id()
    and status = 'new'
  );

drop policy if exists "reviews_select_scoped" on public.reviews;
create policy "reviews_select_scoped" on public.reviews
  for select using (
    public.is_super_admin()
    or (auth.uid() is not null and uid = auth.uid())
    or (public.is_client_admin() and client_id = public.current_client_id())
  );

drop policy if exists "reviews_update_admin" on public.reviews;
create policy "reviews_update_admin" on public.reviews
  for update
  using (
    public.is_super_admin()
    or (public.is_client_admin() and client_id = public.current_client_id())
  )
  with check (
    public.is_super_admin()
    or (public.is_client_admin() and client_id = public.current_client_id())
  );

drop policy if exists "reviews_delete_admin" on public.reviews;
create policy "reviews_delete_admin" on public.reviews
  for delete using (
    public.is_super_admin()
    or (public.is_client_admin() and client_id = public.current_client_id())
  );

-- ----------------------------------------------------------------------------
-- RLS Policies: admin_logs (no client writes)
-- ----------------------------------------------------------------------------
drop policy if exists "admin_logs_select_scoped" on public.admin_logs;
create policy "admin_logs_select_scoped" on public.admin_logs
  for select using (
    public.is_super_admin()
    or (public.is_client_admin() and actor_client_id = public.current_client_id())
  );

-- ----------------------------------------------------------------------------
-- RLS Policies: settings (no client writes)
-- ----------------------------------------------------------------------------
drop policy if exists "settings_select_signed_in" on public.settings;
create policy "settings_select_signed_in" on public.settings
  for select using (auth.uid() is not null);

-- ----------------------------------------------------------------------------
-- RLS Policies: Phase 4 user sync tables
-- ----------------------------------------------------------------------------
drop policy if exists "conversations_owner_all" on public.conversations;
create policy "conversations_owner_all" on public.conversations
  for all
  using (auth.uid() is not null and uid = auth.uid())
  with check (auth.uid() is not null and uid = auth.uid() and client_id = public.current_client_id());

drop policy if exists "notes_papers_owner_all" on public.notes_papers;
create policy "notes_papers_owner_all" on public.notes_papers
  for all
  using (auth.uid() is not null and uid = auth.uid())
  with check (auth.uid() is not null and uid = auth.uid() and client_id = public.current_client_id());

drop policy if exists "bookmarks_owner_all" on public.bookmarks;
create policy "bookmarks_owner_all" on public.bookmarks
  for all
  using (auth.uid() is not null and uid = auth.uid())
  with check (auth.uid() is not null and uid = auth.uid() and client_id = public.current_client_id());

drop policy if exists "read_log_owner_all" on public.read_log;
create policy "read_log_owner_all" on public.read_log
  for all
  using (auth.uid() is not null and uid = auth.uid())
  with check (auth.uid() is not null and uid = auth.uid() and client_id = public.current_client_id());

-- usage_daily: owner/admin read; no client writes (server-only)
drop policy if exists "usage_daily_select_scoped" on public.usage_daily;
create policy "usage_daily_select_scoped" on public.usage_daily
  for select using (
    (auth.uid() is not null and uid = auth.uid())
    or public.is_super_admin()
    or (public.is_client_admin() and client_id = public.current_client_id())
  );

-- ----------------------------------------------------------------------------
-- Hourly rate limit, shared by all server instances (api/_rate.js; replaces Upstash Redis)
-- "key" is a fingerprint made by the server, never an internet address.
-- ----------------------------------------------------------------------------
create table if not exists public.rate_limits (
  key text primary key,
  count int not null,
  reset_at timestamptz not null
);

alter table public.rate_limits enable row level security;

create or replace function public.rate_limit_hit(p_key text, p_window_seconds int)
returns table (hits int, retry_after int)
language plpgsql
set search_path = ''
as $$
begin
  if random() < 0.01 then
    delete from public.rate_limits r where r.reset_at < now();
  end if;
  return query
    insert into public.rate_limits as r (key, count, reset_at)
    values (p_key, 1, now() + make_interval(secs => p_window_seconds))
    on conflict (key) do update set
      count    = case when r.reset_at <= now() then 1 else r.count + 1 end,
      reset_at = case when r.reset_at <= now() then excluded.reset_at else r.reset_at end
    returning r.count, greatest(1, ceil(extract(epoch from r.reset_at - now())))::int;
end;
$$;

-- ----------------------------------------------------------------------------
-- Rights for the server
-- Supabase gives new tables no rights by themselves any more (since 30 Oct 2026): without these lines every call of
-- api/_db.js is answered "permission denied". The pages never read a table themselves (they use /auth/v1 and our /api),
-- so the public key gets no right on any table. Should a page ever read one directly, grant that one table to "authenticated".
-- ----------------------------------------------------------------------------
revoke all on table public.clients, public.profiles, public.subscriptions, public.reviews, public.admin_logs, public.settings,
  public.conversations, public.notes_papers, public.bookmarks, public.read_log, public.usage_daily, public.rate_limits
  from anon, authenticated;
grant select, insert, update, delete on table public.clients, public.profiles, public.subscriptions, public.reviews, public.admin_logs, public.settings,
  public.conversations, public.notes_papers, public.bookmarks, public.read_log, public.usage_daily, public.rate_limits
  to service_role;

revoke all on function public.rate_limit_hit(text, int) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, int) to service_role;
