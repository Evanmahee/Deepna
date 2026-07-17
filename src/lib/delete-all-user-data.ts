import type { SupabaseClient } from "@supabase/supabase-js";

type DeleteStep = {
  table: string;
  column: string;
};

/** Ordre respectant les clés étrangères — compte et abonnement conservés. */
const DELETE_STEPS: DeleteStep[] = [
  { table: "motivation_group_share_completions", column: "user_id" },
  { table: "motivation_group_activities", column: "actor_user_id" },
  { table: "motivation_group_shares", column: "created_by" },
  { table: "motivation_group_member_settings", column: "user_id" },
  { table: "motivation_group_members", column: "user_id" },
  { table: "motivation_groups", column: "owner_id" },
  { table: "habit_logs", column: "user_id" },
  { table: "notification_settings", column: "user_id" },
  { table: "habits", column: "user_id" },
  { table: "time_blocks", column: "user_id" },
  { table: "goals", column: "user_id" },
  { table: "identity_checkins", column: "user_id" },
  { table: "hourly_checkins", column: "user_id" },
  { table: "quit_counter_periods", column: "user_id" },
  { table: "quit_counters", column: "user_id" },
  { table: "widget_prefs", column: "user_id" },
  { table: "widget_tokens", column: "user_id" },
  { table: "push_subscriptions", column: "user_id" },
  { table: "app_feedback", column: "user_id" },
];

export const DELETE_ALL_DATA_CONFIRM = "EFFACER";

export type DeleteAllUserDataResult = {
  ok: true;
  cleared_tables: string[];
};

export async function deleteAllUserData(
  supabase: SupabaseClient,
  userId: string,
): Promise<DeleteAllUserDataResult> {
  const cleared: string[] = [];

  for (const step of DELETE_STEPS) {
    const { error } = await supabase.from(step.table).delete().eq(step.column, userId);
    if (error) {
      throw new Error(`${step.table} : ${error.message}`);
    }
    cleared.push(step.table);
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      identity_statement: null,
      avatar_url: null,
    })
    .eq("id", userId);

  if (profileError) {
    throw new Error(`profiles : ${profileError.message}`);
  }

  return { ok: true, cleared_tables: cleared };
}

export const DELETE_ALL_DATA_ITEMS = [
  "Habitudes, groupes horaires et historique de suivi",
  "Objectifs et check-ins identité",
  "Compteurs d'arrêt et leurs périodes",
  "Équipes de motivation dont tu es membre ou propriétaire",
  "Réglages de notifications, widgets et suggestions envoyées",
  "Déclaration d'identité et photo de profil",
] as const;

export const DELETE_ALL_DATA_KEPT = [
  "Ton compte et ta connexion",
  "Ton adresse email",
  "Ton abonnement Deepna Pro le cas échéant",
] as const;
