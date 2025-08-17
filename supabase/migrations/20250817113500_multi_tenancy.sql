-- Organizations (tenancy) - additive, non-breaking
create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid,
  created_at timestamptz not null default now()
);

-- If the table existed already (from a previous run), ensure created_by column exists
alter table public.organizations add column if not exists created_by uuid;

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','hr_manager','viewer')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;

-- Ensure the 'authenticated' role has privileges (required alongside RLS policies)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.organizations to authenticated;
grant select, insert, update, delete on public.organization_members to authenticated;

-- Helper: check org membership
create or replace function public.is_org_member(uid uuid, org uuid)
returns boolean language sql stable as $$
  select exists (
    select 1 from public.organization_members m
    where m.user_id = uid and m.organization_id = org
  );
$$;

-- Helper: check role
create or replace function public.has_org_role(uid uuid, org uuid, roles text[])
returns boolean language sql stable as $$
  select exists (
    select 1 from public.organization_members m
    where m.user_id = uid and m.organization_id = org and m.role = any(roles)
  );
$$;

-- Policies for org tables
-- Allow any authenticated user to create an organization
drop policy if exists "Users can insert orgs" on public.organizations;
create policy "Users can insert orgs"
  on public.organizations for insert
  with check (auth.role() = 'authenticated');
drop policy if exists "Members can read their orgs" on public.organizations;
create policy "Members can read their orgs"
  on public.organizations for select
  using (
    public.is_org_member(auth.uid(), id)
    or created_by = auth.uid()
  );

drop policy if exists "Admins can update their orgs" on public.organizations;
create policy "Admins can update their orgs"
  on public.organizations for update
  using (public.has_org_role(auth.uid(), id, array['admin']));

drop policy if exists "Admins can delete their orgs" on public.organizations;
create policy "Admins can delete their orgs"
  on public.organizations for delete
  using (public.has_org_role(auth.uid(), id, array['admin']));

-- Triggers to set created_by and auto-add creator as admin
create or replace function public.set_org_created_by()
returns trigger language plpgsql security definer as $$
begin
  if new.created_by is null then
    new.created_by := auth.uid();
  end if;
  return new;
end; $$;

drop trigger if exists trg_set_org_created_by on public.organizations;
create trigger trg_set_org_created_by
  before insert on public.organizations
  for each row execute function public.set_org_created_by();

create or replace function public.add_creator_as_admin()
returns trigger language plpgsql security definer as $$
declare
  uid uuid;
  uemail text;
begin
  uid := new.created_by;
  -- capture requester email from JWT if available
  begin
    uemail := coalesce((auth.jwt() ->> 'email'), null);
  exception when others then
    uemail := null;
  end;
  if uid is not null then
    insert into public.organization_members(organization_id, user_id, role)
    values (new.id, uid, 'admin')
    on conflict (organization_id, user_id) do nothing;
    -- update email if column exists and value available
    if uemail is not null then
      update public.organization_members set email = uemail
      where organization_id = new.id and user_id = uid;
    end if;
  end if;
  return new;
end; $$;

drop trigger if exists trg_add_creator_as_admin on public.organizations;
create trigger trg_add_creator_as_admin
  after insert on public.organizations
  for each row execute function public.add_creator_as_admin();

-- Members table policies
drop policy if exists "Members can read memberships" on public.organization_members;
create policy "Members can read memberships"
  on public.organization_members for select
  using (user_id = auth.uid() or public.is_org_member(auth.uid(), organization_id));

drop policy if exists "Admins can manage memberships" on public.organization_members;
create policy "Admins can manage memberships"
  on public.organization_members for all
  using (public.has_org_role(auth.uid(), organization_id, array['admin']))
  with check (public.has_org_role(auth.uid(), organization_id, array['admin']));

-- Add organization_id to contract_templates (keep user_id for compatibility)
alter table public.contract_templates
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

create index if not exists idx_contract_templates_org on public.contract_templates(organization_id);

-- Extend RLS to allow access by either legacy user_id or org membership
drop policy if exists "Company can read its templates" on public.contract_templates;
drop policy if exists "Templates read via user or org" on public.contract_templates;
create policy "Templates read via user or org"
  on public.contract_templates for select
  using (
    user_id = auth.uid() or
    (organization_id is not null and public.is_org_member(auth.uid(), organization_id))
  );

drop policy if exists "Company can insert its templates" on public.contract_templates;
drop policy if exists "Templates insert via user or org" on public.contract_templates;
create policy "Templates insert via user or org"
  on public.contract_templates for insert
  with check (
    user_id = auth.uid() or
    (organization_id is not null and public.has_org_role(auth.uid(), organization_id, array['admin','hr_manager']))
  );

drop policy if exists "Company can update its templates" on public.contract_templates;
drop policy if exists "Templates update via user or org" on public.contract_templates;
create policy "Templates update via user or org"
  on public.contract_templates for update
  using (
    user_id = auth.uid() or
    (organization_id is not null and public.has_org_role(auth.uid(), organization_id, array['admin','hr_manager']))
  );

drop policy if exists "Company can delete its templates" on public.contract_templates;
drop policy if exists "Templates delete via user or org" on public.contract_templates;
create policy "Templates delete via user or org"
  on public.contract_templates for delete
  using (
    user_id = auth.uid() or
    (organization_id is not null and public.has_org_role(auth.uid(), organization_id, array['admin','hr_manager']))
  );
