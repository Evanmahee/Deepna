-- Groupes de motivation entre amis (onglet Partage)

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

alter table public.motivation_groups enable row level security;
alter table public.motivation_group_members enable row level security;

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

create policy "motivation_groups_select_member"
  on public.motivation_groups for select
  using (public.is_motivation_group_member(id));

create policy "motivation_groups_select_owner"
  on public.motivation_groups for select
  using (owner_id = auth.uid());

create policy "motivation_groups_insert_owner"
  on public.motivation_groups for insert
  with check (owner_id = auth.uid());

create policy "motivation_groups_update_owner"
  on public.motivation_groups for update
  using (owner_id = auth.uid());

create policy "motivation_groups_delete_owner"
  on public.motivation_groups for delete
  using (owner_id = auth.uid());

create policy "motivation_group_members_select_same_group"
  on public.motivation_group_members for select
  using (public.is_motivation_group_member(group_id));

create policy "motivation_group_members_insert_self"
  on public.motivation_group_members for insert
  with check (user_id = auth.uid());

create policy "motivation_group_members_delete_self"
  on public.motivation_group_members for delete
  using (user_id = auth.uid());
