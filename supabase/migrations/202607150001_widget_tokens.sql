-- Tokens et préférences pour widgets iOS / Android

create table if not exists public.widget_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique,
  label text not null default 'Widget',
  device_platform text not null default 'unknown' check (device_platform in ('ios', 'android', 'unknown')),
  last_used_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists widget_tokens_user_id_idx on public.widget_tokens (user_id);
create index if not exists widget_tokens_hash_idx on public.widget_tokens (token_hash);

create table if not exists public.widget_prefs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  focus_habit_id uuid references public.habits (id) on delete set null,
  counter_widget_id uuid references public.quit_counters (id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.widget_tokens enable row level security;
alter table public.widget_prefs enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'widget_tokens' and policyname = 'widget_tokens_select_own'
  ) then
    create policy "widget_tokens_select_own" on public.widget_tokens for select using (auth.uid() = user_id);
    create policy "widget_tokens_insert_own" on public.widget_tokens for insert with check (auth.uid() = user_id);
    create policy "widget_tokens_update_own" on public.widget_tokens for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
    create policy "widget_tokens_delete_own" on public.widget_tokens for delete using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'widget_prefs' and policyname = 'widget_prefs_select_own'
  ) then
    create policy "widget_prefs_select_own" on public.widget_prefs for select using (auth.uid() = user_id);
    create policy "widget_prefs_insert_own" on public.widget_prefs for insert with check (auth.uid() = user_id);
    create policy "widget_prefs_update_own" on public.widget_prefs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
    create policy "widget_prefs_delete_own" on public.widget_prefs for delete using (auth.uid() = user_id);
  end if;
end $$;
