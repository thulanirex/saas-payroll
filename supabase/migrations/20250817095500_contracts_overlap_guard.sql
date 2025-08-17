-- Prevent overlapping active/suspended contracts for the same employee
-- Uses a trigger to check date range overlap on INSERT/UPDATE

create or replace function public.prevent_overlap_contracts()
returns trigger
language plpgsql as $$
begin
  if exists (
    select 1
    from public.contracts c
    where c.employee_id = new.employee_id
      and c.status in ('active','suspended')
      and daterange(c.start_date, c.end_date, '[]') && daterange(new.start_date, new.end_date, '[]')
      and (tg_op = 'INSERT' or c.id <> new.id)
  ) then
    raise exception 'Overlapping contract exists for employee %', new.employee_id
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- Recreate trigger idempotently
drop trigger if exists trg_prevent_overlap_contracts on public.contracts;
create trigger trg_prevent_overlap_contracts
before insert or update on public.contracts
for each row execute function public.prevent_overlap_contracts();
