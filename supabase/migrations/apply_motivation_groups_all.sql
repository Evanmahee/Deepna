-- Deepna — Groupes motivation (onglet Partage)
-- Coller tout ce fichier dans Supabase → SQL Editor → Run

create table if not exists public.motivation_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 40),
  emoji text not null default '🔥',
  invite_code text not null unique,
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.motivation_group_members (
  group_id uuid not null references public.motivation_groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index if not exists idx_motivation_group_members_user
  on public.motivation_group_members (user_id);

create index if not exists idx_motivation_groups_invite
  on public.motivation_groups (invite_code);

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

alter table public.motivation_groups enable row level security;
alter table public.motivation_group_members enable row level security;
alter table public.motivation_group_shares enable row level security;

create or replace function public.is_motivation_group_member(check_group_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.motivation_group_members
    where group_id = check_group_id
      and user_id = auth.uid()
  );
$$;

drop policy if exists "motivation_groups_select_member" on public.motivation_groups;
create policy "motivation_groups_select_member"
  on public.motivation_groups for select
  using (public.is_motivation_group_member(id));

drop policy if exists "motivation_groups_select_owner" on public.motivation_groups;
create policy "motivation_groups_select_owner"
  on public.motivation_groups for select
  using (owner_id = auth.uid());

drop policy if exists "motivation_groups_insert_owner" on public.motivation_groups;
create policy "motivation_groups_insert_owner"
  on public.motivation_groups for insert
  with check (owner_id = auth.uid());

drop policy if exists "motivation_groups_update_owner" on public.motivation_groups;
create policy "motivation_groups_update_owner"
  on public.motivation_groups for update
  using (owner_id = auth.uid());

drop policy if exists "motivation_groups_delete_owner" on public.motivation_groups;
create policy "motivation_groups_delete_owner"
  on public.motivation_groups for delete
  using (owner_id = auth.uid());

drop policy if exists "motivation_group_members_select_same_group" on public.motivation_group_members;
create policy "motivation_group_members_select_same_group"
  on public.motivation_group_members for select
  using (public.is_motivation_group_member(group_id));

drop policy if exists "motivation_group_members_insert_self" on public.motivation_group_members;
create policy "motivation_group_members_insert_self"
  on public.motivation_group_members for insert
  with check (user_id = auth.uid());

drop policy if exists "motivation_group_members_delete_self" on public.motivation_group_members;
create policy "motivation_group_members_delete_self"
  on public.motivation_group_members for delete
  using (user_id = auth.uid());

drop policy if exists "motivation_group_shares_select_member" on public.motivation_group_shares;
create policy "motivation_group_shares_select_member"
  on public.motivation_group_shares for select
  using (public.is_motivation_group_member(group_id));

drop policy if exists "motivation_group_shares_insert_member" on public.motivation_group_shares;
create policy "motivation_group_shares_insert_member"
  on public.motivation_group_shares for insert
  with check (
    created_by = auth.uid()
    and public.is_motivation_group_member(group_id)
  );

drop policy if exists "motivation_group_shares_delete_own" on public.motivation_group_shares;
create policy "motivation_group_shares_delete_own"
  on public.motivation_group_shares for delete
  using (
    created_by = auth.uid()
    and public.is_motivation_group_member(group_id)
  );

drop policy if exists "motivation_group_shares_delete_owner" on public.motivation_group_shares;
create policy "motivation_group_shares_delete_owner"
  on public.motivation_group_shares for delete
  using (
    exists (
      select 1
      from public.motivation_groups g
      where g.id = group_id
        and g.owner_id = auth.uid()
    )
  );

-- Équipes sur Today : réglages membres, activités, coches communes
-- (fichier détaillé : supabase/migrations/202607072100_motivation_groups_today.sql)

alter table public.motivation_group_shares
  add column if not exists interaction_mode text not null default 'suggestion';

alter table public.motivation_group_shares
  drop constraint if exists motivation_group_shares_interaction_mode_check;

alter table public.motivation_group_shares
  add constraint motivation_group_shares_interaction_mode_check
  check (interaction_mode in ('common', 'suggestion'));

create table if not exists public.motivation_group_member_settings (
  group_id uuid not null references public.motivation_groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  notify_peer_complete boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.motivation_group_activities (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.motivation_groups (id) on delete cascade,
  actor_user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('day_complete')),
  actor_name text not null,
  message text not null,
  activity_date date not null default (timezone('utc', now()))::date,
  created_at timestamptz not null default now()
);

create index if not exists idx_motivation_group_activities_group_date
  on public.motivation_group_activities (group_id, activity_date desc);

create unique index if not exists idx_motivation_group_activities_day_unique
  on public.motivation_group_activities (group_id, actor_user_id, activity_date)
  where kind = 'day_complete';

create table if not exists public.motivation_group_share_completions (
  share_id uuid not null references public.motivation_group_shares (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  logged_on date not null,
  completed boolean not null default true,
  completed_at timestamptz not null default now(),
  primary key (share_id, user_id, logged_on)
);

alter table public.motivation_group_member_settings enable row level security;
alter table public.motivation_group_activities enable row level security;
alter table public.motivation_group_share_completions enable row level security;

drop policy if exists "motivation_group_member_settings_select_own" on public.motivation_group_member_settings;
create policy "motivation_group_member_settings_select_own"
  on public.motivation_group_member_settings for select
  using (user_id = auth.uid());

drop policy if exists "motivation_group_member_settings_upsert_own" on public.motivation_group_member_settings;
create policy "motivation_group_member_settings_upsert_own"
  on public.motivation_group_member_settings for insert
  with check (
    user_id = auth.uid()
    and public.is_motivation_group_member(group_id)
  );

drop policy if exists "motivation_group_member_settings_update_own" on public.motivation_group_member_settings;
create policy "motivation_group_member_settings_update_own"
  on public.motivation_group_member_settings for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "motivation_group_activities_select_member" on public.motivation_group_activities;
create policy "motivation_group_activities_select_member"
  on public.motivation_group_activities for select
  using (public.is_motivation_group_member(group_id));

drop policy if exists "motivation_group_activities_insert_member" on public.motivation_group_activities;
create policy "motivation_group_activities_insert_member"
  on public.motivation_group_activities for insert
  with check (
    actor_user_id = auth.uid()
    and public.is_motivation_group_member(group_id)
  );

drop policy if exists "motivation_group_share_completions_select_member" on public.motivation_group_share_completions;
create policy "motivation_group_share_completions_select_member"
  on public.motivation_group_share_completions for select
  using (
    exists (
      select 1
      from public.motivation_group_shares s
      where s.id = share_id
        and public.is_motivation_group_member(s.group_id)
    )
  );

drop policy if exists "motivation_group_share_completions_upsert_own" on public.motivation_group_share_completions;
create policy "motivation_group_share_completions_upsert_own"
  on public.motivation_group_share_completions for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.motivation_group_shares s
      where s.id = share_id
        and public.is_motivation_group_member(s.group_id)
    )
  );

drop policy if exists "motivation_group_share_completions_update_own" on public.motivation_group_share_completions;
create policy "motivation_group_share_completions_update_own"
  on public.motivation_group_share_completions for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
