-- Features and Contracts foundation (self-service ready)
-- Creates feature flags tables and a minimal contracts table with RLS
-- Assumes single-tenant per auth.user (user_id on your existing tables represents the company owner)

-- Enable useful extensions
create extension if not exists pgcrypto;

-- 1) Feature flags core
create table if not exists public.features (
  key text primary key,
  description text
);

create table if not exists public.company_features (
  user_id uuid not null references auth.users(id) on delete cascade,
  feature_key text not null references public.features(key) on delete cascade,
  enabled boolean not null default false,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, feature_key)
);

-- RLS for company_features: company owner manages their own
alter table public.company_features enable row level security;

create policy "Company can manage its features"
  on public.company_features
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Seed the 'contracts' feature (idempotent)
insert into public.features(key, description)
values ('contracts', 'Enable contract-based employment and payroll')
on conflict (key) do nothing;

-- 2) Contracts table (minimal)
create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  -- tenant / company owner
  user_id uuid not null references auth.users(id) on delete cascade,
  -- ties to an employee in your existing table
  employee_id uuid not null references public.employees(id) on delete cascade,

  contract_type text not null default 'fixed_term' check (contract_type in ('fixed_term','casual','consultancy')),
  start_date date not null,
  end_date date not null,
  pay_type text not null check (pay_type in ('monthly','daily','hourly')),
  rate numeric(12,2) not null,
  currency text not null default 'ZMW',

  status text not null default 'active' check (status in ('draft','active','suspended','ended','terminated')),

  hours_per_day numeric(5,2),
  days_per_week numeric(4,2),
  role_title text,
  cost_center text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Basic validations
  constraint contracts_dates_valid check (start_date <= end_date)
);

-- Helpful indexes
create index if not exists idx_contracts_employee on public.contracts(employee_id);
create index if not exists idx_contracts_user_status_start on public.contracts(user_id, status, start_date);

-- RLS scoped by company (user_id matches) through direct column and via employee linkage
alter table public.contracts enable row level security;

-- Read: company members (owner) can see contracts they own
create policy "Company can read its contracts"
  on public.contracts
  for select
  using (
    exists (
      select 1 from public.employees e
      where e.id = contracts.employee_id and e.user_id = auth.uid()
    )
  );

-- Insert: only if employee belongs to the company user
create policy "Company can insert its contracts"
  on public.contracts
  for insert
  with check (
    user_id = auth.uid() and
    exists (
      select 1 from public.employees e
      where e.id = contracts.employee_id and e.user_id = auth.uid()
    )
  );

-- Update/Delete: same company guard
create policy "Company can update its contracts"
  on public.contracts
  for update
  using (
    exists (
      select 1 from public.employees e
      where e.id = contracts.employee_id and e.user_id = auth.uid()
    )
  );

create policy "Company can delete its contracts"
  on public.contracts
  for delete
  using (
    exists (
      select 1 from public.employees e
      where e.id = contracts.employee_id and e.user_id = auth.uid()
    )
  );

-- Optional: trigger to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end; $$;

drop trigger if exists trg_contracts_updated_at on public.contracts;
create trigger trg_contracts_updated_at
before update on public.contracts
for each row execute function public.set_updated_at();

-- Note: Overlap validation can be added later with a trigger or an EXCLUDE constraint using btree_gist.
