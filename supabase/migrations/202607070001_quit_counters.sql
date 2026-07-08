-- Compteurs d'arrêt (module séparé)

create table if not exists public.quit_counters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  icon_emoji text,
  template_id text,
  category text not null default 'autre',
  is_discrete boolean not null default false,
  discrete_label text,
  started_at timestamptz not null default now(),
  archived boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quit_counter_periods (
  id uuid primary key default gen_random_uuid(),
  counter_id uuid not null references public.quit_counters (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz,
  end_reason text check (end_reason is null or end_reason in ('relapse', 'manual')),
  note text,
  created_at timestamptz not null default now()
);

create index if not exists quit_counters_user_id_idx on public.quit_counters (user_id);
create index if not exists quit_counter_periods_counter_id_idx on public.quit_counter_periods (counter_id);
create index if not exists quit_counter_periods_user_id_idx on public.quit_counter_periods (user_id);

alter table public.quit_counters enable row level security;
alter table public.quit_counter_periods enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quit_counters' and policyname = 'quit_counters_select_own'
  ) then
    create policy "quit_counters_select_own" on public.quit_counters for select using (auth.uid() = user_id);
    create policy "quit_counters_insert_own" on public.quit_counters for insert with check (auth.uid() = user_id);
    create policy "quit_counters_update_own" on public.quit_counters for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
    create policy "quit_counters_delete_own" on public.quit_counters for delete using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quit_counter_periods' and policyname = 'quit_counter_periods_select_own'
  ) then
    create policy "quit_counter_periods_select_own" on public.quit_counter_periods for select using (auth.uid() = user_id);
    create policy "quit_counter_periods_insert_own" on public.quit_counter_periods for insert with check (auth.uid() = user_id);
    create policy "quit_counter_periods_update_own" on public.quit_counter_periods for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
    create policy "quit_counter_periods_delete_own" on public.quit_counter_periods for delete using (auth.uid() = user_id);
  end if;
end $$;
