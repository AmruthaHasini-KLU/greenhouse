-- GreenPulse database schema
-- Run this in the Supabase SQL editor (Project > SQL Editor > New query)
-- after creating your Supabase project.
--
-- Design notes:
-- - auth.users is managed entirely by Supabase Auth; we never store
--   passwords ourselves.
-- - Every table that holds user data has Row Level Security (RLS) enabled
--   with policies that restrict access to auth.uid() = user_id. This means
--   even if the anon key leaked, a user could only ever read/write their
--   own rows — Postgres enforces it, not application code.
-- - amounts are stored as numeric, not float, to avoid floating point
--   drift accumulating across thousands of small activity rows.

-- ── profiles ────────────────────────────────────────────────────────────
-- One row per user, created on signup. Stores onboarding answers used to
-- compute the personalized weekly budget.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  household_size integer not null default 1 check (household_size >= 1),
  primary_commute text not null default 'car_petrol',
  weekly_commute_distance_km numeric not null default 0 check (weekly_commute_distance_km >= 0),
  diet_type text not null default 'moderate_meat',
  weekly_budget_kg numeric not null default 0 check (weekly_budget_kg >= 0),
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ── activities ──────────────────────────────────────────────────────────
-- One row per logged activity (a trip, a meal, a utility reading, a
-- purchase). emissions_kg is calculated server-side at insert time using
-- lib/emissions.ts, never trusted from the client directly.

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('transport', 'food', 'energy', 'shopping')),
  label text not null,
  emissions_kg numeric not null check (emissions_kg >= 0),
  metadata jsonb not null default '{}'::jsonb,
  logged_at timestamptz not null default now()
);

create index if not exists activities_user_id_logged_at_idx
  on public.activities (user_id, logged_at desc);

alter table public.activities enable row level security;

create policy "Users can view their own activities"
  on public.activities for select
  using (auth.uid() = user_id);

create policy "Users can insert their own activities"
  on public.activities for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own activities"
  on public.activities for delete
  using (auth.uid() = user_id);

-- ── trigger: auto-create profile row on signup ─────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
