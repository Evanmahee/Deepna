create table if not exists public.app_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  message text not null check (
    char_length(trim(message)) >= 10
    and char_length(message) <= 2000
  ),
  created_at timestamptz not null default now()
);

create index if not exists idx_app_feedback_user_created
  on public.app_feedback (user_id, created_at desc);

alter table public.app_feedback enable row level security;

create policy "app_feedback_insert_own"
  on public.app_feedback
  for insert
  with check (auth.uid() = user_id);

create policy "app_feedback_select_own"
  on public.app_feedback
  for select
  using (auth.uid() = user_id);
