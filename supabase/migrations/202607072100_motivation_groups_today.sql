-- Équipes sur Today : activités, réglages membres, coches communes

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
