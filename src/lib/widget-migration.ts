export const WIDGET_MIGRATION_HINT =
  "Exécute npm run db:apply supabase/migrations/202607150001_widget_tokens.sql puis 202607150002_widget_configs.sql";

export function isWidgetMigrationError(message: string): boolean {
  return /widget_tokens|widget_prefs|schema cache/i.test(message);
}
