-- Encouragements 1-tap entre membres d'équipe

alter table public.motivation_group_activities
  drop constraint if exists motivation_group_activities_kind_check;

alter table public.motivation_group_activities
  add constraint motivation_group_activities_kind_check
  check (kind in ('day_complete', 'encourage_bravo', 'encourage_force', 'encourage_croyance'));

alter table public.motivation_group_activities
  add column if not exists target_user_id uuid references auth.users (id) on delete cascade;

create index if not exists idx_motivation_group_activities_target_day
  on public.motivation_group_activities (group_id, target_user_id, activity_date)
  where kind like 'encourage_%';
