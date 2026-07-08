-- Mode de suivi « duration » pour habitudes à durée cible (ex. Méditer 5 minutes)

alter table public.habits add column if not exists tracking_mode text;

-- Supprimer toutes les contraintes check liées à tracking_mode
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

-- Forcer chaque ligne vers une valeur valide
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

-- Habitudes créées avant le mode duration (ex. Méditer, Lire depuis les templates)
update public.habits
set
  tracking_mode = 'duration',
  target_value = 5,
  unit = 'minutes',
  increment_step = 1
where lower(trim(name)) in ('méditer', 'mediter')
  and tracking_mode = 'boolean';

update public.habits
set
  tracking_mode = 'duration',
  target_value = 10,
  unit = 'minutes',
  increment_step = 1
where lower(trim(name)) = 'lire'
  and tracking_mode = 'boolean';
