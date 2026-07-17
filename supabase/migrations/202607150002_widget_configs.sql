-- Configuration par widget (sources habitudes / groupes / compteurs / équipes)

alter table public.widget_prefs
  add column if not exists configs jsonb not null default '{}'::jsonb;
