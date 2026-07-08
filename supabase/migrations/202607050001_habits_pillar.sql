alter table public.habits add column if not exists pillar text;

alter table public.habits drop constraint if exists habits_pillar_check;

alter table public.habits add constraint habits_pillar_check check (
  pillar is null
  or pillar in ('corps', 'mental', 'nutrition', 'sommeil', 'productivite')
);
