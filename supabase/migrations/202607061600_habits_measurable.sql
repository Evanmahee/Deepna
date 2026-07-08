alter table public.habits add column if not exists tracking_mode text;
alter table public.habits add column if not exists target_value numeric;
alter table public.habits add column if not exists unit text;
alter table public.habits add column if not exists increment_step numeric;

do $$
declare
  r record;
begin
  for r in
    select c.conname
    from pg_constraint c
    where c.conrelid = 'public.habits'::regclass
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%tracking_mode%'
  loop
    execute format('alter table public.habits drop constraint %I', r.conname);
  end loop;
end $$;

update public.habits
set tracking_mode = case
  when lower(btrim(coalesce(tracking_mode, ''))) = 'measurable' then 'measurable'
  when lower(btrim(coalesce(tracking_mode, ''))) = 'duration' then 'duration'
  else 'boolean'
end;

alter table public.habits alter column tracking_mode set default 'boolean';
alter table public.habits alter column tracking_mode set not null;

alter table public.habits add constraint habits_tracking_mode_check check (
  tracking_mode in ('boolean', 'measurable', 'duration')
);

alter table public.habit_logs add column if not exists value numeric not null default 0;
