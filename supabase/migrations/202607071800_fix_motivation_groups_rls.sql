-- Corrige la récursion infinie RLS sur motivation_group_members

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

drop policy if exists "motivation_group_members_select_same_group" on public.motivation_group_members;
create policy "motivation_group_members_select_same_group"
  on public.motivation_group_members for select
  using (public.is_motivation_group_member(group_id));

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
