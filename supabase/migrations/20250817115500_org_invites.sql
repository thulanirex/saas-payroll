-- Organization invites and member email display
create table if not exists public.organization_invites (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null,
  role text not null check (role in ('admin','hr_manager','viewer')),
  status text not null default 'pending' check (status in ('pending','accepted','revoked')),
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.organization_invites enable row level security;

-- Add optional email column to members for display purposes
alter table public.organization_members add column if not exists email text;

-- Grants
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.organization_invites to authenticated;
alter table public.organization_members enable row level security;
grant select, insert, update, delete on public.organization_members to authenticated;

-- Policies: invites are visible to org members; only admins can manage
create or replace function public.is_org_member(uid uuid, org uuid)
returns boolean language sql stable as $$
  select exists (
    select 1 from public.organization_members m
    where m.user_id = uid and m.organization_id = org
  );
$$;

drop policy if exists "Org members can read invites" on public.organization_invites;
create policy "Org members can read invites"
  on public.organization_invites for select
  using (
    public.is_org_member(auth.uid(), organization_id)
    or email = auth.jwt() ->> 'email'
  );

drop policy if exists "Org admins manage invites" on public.organization_invites;
create policy "Org admins manage invites"
  on public.organization_invites for all
  using (public.has_org_role(auth.uid(), organization_id, array['admin']))
  with check (public.has_org_role(auth.uid(), organization_id, array['admin']));

-- Unique pending invite per org+email
create unique index if not exists uq_invites_org_email_pending
  on public.organization_invites(organization_id, lower(email))
  where status = 'pending';

-- RPC: accept invites for the current user (by email)
create or replace function public.accept_org_invites()
returns void
language plpgsql
security definer
as $$
declare
  v_email text;
  v_uid uuid;
begin
  v_email := auth.jwt() ->> 'email';
  v_uid := auth.uid();
  if v_email is null or v_uid is null then
    return;
  end if;

  -- Insert memberships for pending invites matching this email
  insert into public.organization_members(organization_id, user_id, role, email)
  select i.organization_id, v_uid, i.role, v_email
  from public.organization_invites i
  where lower(i.email) = lower(v_email)
    and i.status = 'pending'
  on conflict (organization_id, user_id) do nothing;

  -- Mark invites accepted
  update public.organization_invites
  set status = 'accepted'
  where lower(email) = lower(v_email)
    and status = 'pending';
end; $$;

grant execute on function public.accept_org_invites() to authenticated;
