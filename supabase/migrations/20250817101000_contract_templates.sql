-- Contract templates to allow management-defined documents
create table if not exists public.contract_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  -- Free-form template content with {{placeholders}}
  content text not null,
  -- Optional JSON schema or hints for variables
  variables jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contract_templates_user on public.contract_templates(user_id);

alter table public.contract_templates enable row level security;

create policy "Company can read its templates"
  on public.contract_templates for select
  using (user_id = auth.uid());

create policy "Company can insert its templates"
  on public.contract_templates for insert
  with check (user_id = auth.uid());

create policy "Company can update its templates"
  on public.contract_templates for update
  using (user_id = auth.uid());

create policy "Company can delete its templates"
  on public.contract_templates for delete
  using (user_id = auth.uid());

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end; $$;

drop trigger if exists trg_contract_templates_updated_at on public.contract_templates;
create trigger trg_contract_templates_updated_at
before update on public.contract_templates
for each row execute function public.set_updated_at();
