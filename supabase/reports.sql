-- ============================================================================
-- Where the reports of readers are kept (Supabase; replaces the Redis store that v44.50 had planned at Upstash)
-- ============================================================================
-- Run once in Supabase: SQL Editor > New query > paste > Run. Safe to run again.
-- The tables "clients" and "reviews" are the same as in schema.sql of the branch "auth" (accounts, admin page), so the
-- reports collected now are already in the right place when accounts come. Either file may be run first.
-- Written only by the server (api/_store.js) with the secret key. No visitor can read or write here.
-- ============================================================================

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

insert into public.clients (id, name, slug, status, plan_tier, domains, seat_limit)
values ('public', 'Public', 'public', 'active', 'free', '[]'::jsonb, 0)
on conflict (id) do nothing;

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

create index if not exists idx_reviews_created
  on public.reviews (created_at);

-- Row level security on and no policy here: nobody gets in with the public key.
alter table public.clients enable row level security;
alter table public.reviews enable row level security;

-- Supabase gives new tables no rights by themselves any more (since 30 Oct 2026). Only the server's secret key gets them.
revoke all on table public.clients, public.reviews from anon, authenticated;
grant select, insert, update, delete on table public.clients, public.reviews to service_role;

-- ----------------------------------------------------------------------------
-- Nothing is kept longer than one year: the privacy text in gg-tools.js says the same. Change both together.
-- 364 days, because the job runs once a day. Of each month at most 10,000 answer reports and 10,000 others stay, so that
-- nobody can fill the database.
-- ----------------------------------------------------------------------------
create or replace function public.gg_purge_reports()
returns void
language sql
set search_path = ''
as $$
  delete from public.reviews where created_at < now() - interval '364 days';
  delete from public.reviews r using (
    select id, row_number() over (
      partition by date_trunc('month', created_at at time zone 'UTC'), type = 'answer_report'
      order by created_at desc) as n
    from public.reviews) x
  where x.id = r.id and x.n > 10000;
$$;
revoke all on function public.gg_purge_reports() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('gg-purge-reports', '17 21 * * *', 'select public.gg_purge_reports()');   -- 02:47 in India
