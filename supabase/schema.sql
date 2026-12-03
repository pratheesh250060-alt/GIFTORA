-- GIFTORA PostgreSQL schema for Supabase.
-- Run this entire script in the Supabase SQL Editor.
-- Use the project URL and the anon (public) key in the Android app.
-- Never put the service-role key in the app.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) between 1 and 80),
  constraint profiles_email_length check (char_length(email) <= 320)
);

create table if not exists public.gift_budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  total_budget numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint gift_budgets_total_nonnegative check (total_budget >= 0)
);

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  recipient_name text not null,
  category text not null,
  occasion_name text not null default '',
  estimated_price numeric(12, 2) not null,
  is_purchased boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint gifts_name_length check (char_length(name) between 1 and 80),
  constraint gifts_recipient_length check (char_length(recipient_name) between 1 and 80),
  constraint gifts_category_length check (char_length(category) between 1 and 40),
  constraint gifts_occasion_length check (char_length(occasion_name) <= 80),
  constraint gifts_price_nonnegative check (estimated_price >= 0 and estimated_price <= 99999999.99)
);

create table if not exists public.occasions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  recipient_name text not null,
  occasion_date date not null,
  description text not null default '',
  reminder_enabled boolean not null default false,
  reminder_days_before integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint occasions_name_length check (char_length(name) between 1 and 80),
  constraint occasions_recipient_length check (char_length(recipient_name) between 1 and 80),
  constraint occasions_description_length check (char_length(description) <= 280),
  constraint occasions_reminder_days check (reminder_days_before between 0 and 30)
);

create unique index if not exists gifts_unique_idea
  on public.gifts (user_id, lower(name), lower(recipient_name), lower(occasion_name));

create unique index if not exists occasions_unique_event
  on public.occasions (user_id, lower(name), lower(recipient_name), occasion_date);

create index if not exists gifts_user_created_idx
  on public.gifts (user_id, created_at desc);

create index if not exists occasions_user_date_idx
  on public.occasions (user_id, occasion_date);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists set_gift_budgets_updated_at on public.gift_budgets;
create trigger set_gift_budgets_updated_at
  before update on public.gift_budgets
  for each row execute function public.set_updated_at();

drop trigger if exists set_gifts_updated_at on public.gifts;
create trigger set_gifts_updated_at
  before update on public.gifts
  for each row execute function public.set_updated_at();

drop trigger if exists set_occasions_updated_at on public.occasions;
create trigger set_occasions_updated_at
  before update on public.occasions
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  resolved_name text;
begin
  resolved_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Friend'
  );

  insert into public.profiles (id, full_name, email)
  values (new.id, left(resolved_name, 80), coalesce(new.email, ''))
  on conflict (id) do nothing;

  insert into public.gift_budgets (user_id, total_budget)
  values (new.id, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.gift_budgets enable row level security;
alter table public.gifts enable row level security;
alter table public.occasions enable row level security;

revoke all on table public.profiles from anon;
revoke all on table public.gift_budgets from anon;
revoke all on table public.gifts from anon;
revoke all on table public.occasions from anon;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.gift_budgets to authenticated;
grant select, insert, update, delete on table public.gifts to authenticated;
grant select, insert, update, delete on table public.occasions to authenticated;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists profiles_delete_own on public.profiles;
create policy profiles_delete_own on public.profiles
  for delete to authenticated
  using (auth.uid() = id);

drop policy if exists gift_budgets_select_own on public.gift_budgets;
create policy gift_budgets_select_own on public.gift_budgets
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists gift_budgets_insert_own on public.gift_budgets;
create policy gift_budgets_insert_own on public.gift_budgets
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists gift_budgets_update_own on public.gift_budgets;
create policy gift_budgets_update_own on public.gift_budgets
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists gift_budgets_delete_own on public.gift_budgets;
create policy gift_budgets_delete_own on public.gift_budgets
  for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists gifts_select_own on public.gifts;
create policy gifts_select_own on public.gifts
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists gifts_insert_own on public.gifts;
create policy gifts_insert_own on public.gifts
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists gifts_update_own on public.gifts;
create policy gifts_update_own on public.gifts
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists gifts_delete_own on public.gifts;
create policy gifts_delete_own on public.gifts
  for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists occasions_select_own on public.occasions;
create policy occasions_select_own on public.occasions
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists occasions_insert_own on public.occasions;
create policy occasions_insert_own on public.occasions
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists occasions_update_own on public.occasions;
create policy occasions_update_own on public.occasions
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists occasions_delete_own on public.occasions;
create policy occasions_delete_own on public.occasions
  for delete to authenticated
  using (auth.uid() = user_id);
