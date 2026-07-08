-- Fréquence d'habitude (daily | weekdays | custom)
alter table public.habits add column if not exists frequency text;
update public.habits set frequency = 'daily' where frequency is null;
alter table public.habits alter column frequency set default 'daily';
alter table public.habits alter column frequency set not null;
