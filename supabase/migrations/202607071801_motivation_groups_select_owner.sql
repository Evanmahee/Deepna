-- Correctif rapide si la création de groupe échoue
-- Supabase → SQL Editor → Run

drop policy if exists "motivation_groups_select_owner" on public.motivation_groups;
create policy "motivation_groups_select_owner"
  on public.motivation_groups for select
  using (owner_id = auth.uid());
