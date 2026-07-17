alter table public.hourly_checkins
  add column if not exists productive boolean not null default true;
