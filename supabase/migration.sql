-- ============================================
-- Vindex Database Schema Migration
-- ============================================

-- 1. Profiles table (linked to auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  credits integer not null default 3,
  role text not null default 'user',
  created_at timestamptz not null default now()
);

-- 2. VIN Reports cache table
create table public.vin_reports (
  vin text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

-- 3. User Unlocks (join table)
create table public.user_unlocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  vin text not null references public.vin_reports(vin) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique(user_id, vin)
);

-- ============================================
-- Indexes
-- ============================================
create index idx_user_unlocks_user_id on public.user_unlocks(user_id);
create index idx_user_unlocks_vin on public.user_unlocks(vin);

-- ============================================
-- Row Level Security
-- ============================================

-- Profiles: users can read/update their own profile
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- VIN Reports: any authenticated user can read (cached reports are shared)
alter table public.vin_reports enable row level security;

create policy "Authenticated users can read reports"
  on public.vin_reports for select
  to authenticated
  using (true);

create policy "Service role can insert reports"
  on public.vin_reports for insert
  to service_role
  using (true);

-- User Unlocks: users can only see their own unlocks
alter table public.user_unlocks enable row level security;

create policy "Users can view own unlocks"
  on public.user_unlocks for select
  using (auth.uid() = user_id);

create policy "Service role can insert unlocks"
  on public.user_unlocks for insert
  to service_role
  using (true);

-- ============================================
-- Trigger: auto-create profile on user signup
-- ============================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
