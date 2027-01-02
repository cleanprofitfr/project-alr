-- ALR: private workspace per authenticated company account.
-- Run this entire script once in Supabase Dashboard > SQL Editor.
-- Each signup owns one isolated workspace. No user can read or change another owner's row.

create table if not exists public.alr_company_workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null default '{"employees":[],"teams":[],"locations":[],"schedule":[],"missions":[],"absences":[],"clients":[],"quotes":[],"invoices":[],"stock":[]}'::jsonb,
  company_profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep an existing ALR table compatible with the current app.
alter table public.alr_company_workspaces
  add column if not exists data jsonb not null default '{}'::jsonb;
alter table public.alr_company_workspaces
  add column if not exists company_profile jsonb not null default '{}'::jsonb;
alter table public.alr_company_workspaces
  add column if not exists updated_at timestamptz not null default now();
alter table public.alr_company_workspaces
  add column if not exists created_at timestamptz not null default now();

create unique index if not exists alr_company_workspaces_owner_id_uidx
  on public.alr_company_workspaces (owner_id);

alter table public.alr_company_workspaces enable row level security;

-- Recreate only ALR's own policies so this script can safely be run again.
drop policy if exists alr_workspace_select_own on public.alr_company_workspaces;
drop policy if exists alr_workspace_insert_own on public.alr_company_workspaces;
drop policy if exists alr_workspace_update_own on public.alr_company_workspaces;

create policy alr_workspace_select_own
  on public.alr_company_workspaces
  for select to authenticated
  using (owner_id = (select auth.uid()));

create policy alr_workspace_insert_own
  on public.alr_company_workspaces
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy alr_workspace_update_own
  on public.alr_company_workspaces
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

grant select, insert, update on public.alr_company_workspaces to authenticated;

-- There are deliberately no anon/public policies.
