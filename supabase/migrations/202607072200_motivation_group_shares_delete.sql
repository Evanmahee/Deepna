-- Suppression des partages : auteur ou créateur du groupe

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
