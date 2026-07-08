-- Étend les partages : groupes d'habitudes + compteurs

alter table public.motivation_group_shares
  add column if not exists time_block_id uuid references public.time_blocks (id) on delete set null,
  add column if not exists quit_counter_id uuid references public.quit_counters (id) on delete set null,
  add column if not exists payload jsonb;

alter table public.motivation_group_shares
  drop constraint if exists motivation_group_shares_share_kind_check;

alter table public.motivation_group_shares
  add constraint motivation_group_shares_share_kind_check
  check (share_kind in ('new_habit', 'existing_habit', 'habit_group', 'quit_counter'));
