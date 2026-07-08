-- Pause / reprise des compteurs à l'archivage

alter table public.quit_counter_periods
  drop constraint if exists quit_counter_periods_end_reason_check;

alter table public.quit_counter_periods
  add constraint quit_counter_periods_end_reason_check
  check (end_reason is null or end_reason in ('relapse', 'manual', 'archive'));
