-- Partage d'habitudes dans les groupes (nouvelle ou existante)

create table if not exists public.motivation_group_shares (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.motivation_groups (id) on delete cascade,
  created_by uuid not null references auth.users (id) on delete cascade,
  share_kind text not null check (share_kind in ('new_habit', 'existing_habit', 'habit_group', 'quit_counter')),
  habit_id uuid references public.habits (id) on delete set null,
  time_block_id uuid references public.time_blocks (id) on delete set null,
  quit_counter_id uuid references public.quit_counters (id) on delete set null,
  title text not null check (char_length(trim(title)) between 2 and 80),
  icon_emoji text,
  description text,
  payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_motivation_group_shares_group
  on public.motivation_group_shares (group_id, created_at desc);

alter table public.motivation_group_shares enable row level security;

create policy "motivation_group_shares_select_member"
  on public.motivation_group_shares for select
  using (public.is_motivation_group_member(group_id));

create policy "motivation_group_shares_insert_member"
  on public.motivation_group_shares for insert
  with check (
    created_by = auth.uid()
    and public.is_motivation_group_member(group_id)
  );
