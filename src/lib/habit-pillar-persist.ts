import type { SupabaseClient } from "@supabase/supabase-js";

import { isHabitPillar } from "@/lib/habit-pillars";

export function resolvePillarValue(
  pillar: string | null | undefined,
): string | null {
  if (!pillar || !isHabitPillar(pillar)) return null;
  return pillar;
}

/** Persiste pillar si la colonne existe ; ignore l'erreur schema si migration non appliquée. */
export async function applyOptionalHabitPillar(
  supabase: SupabaseClient,
  habitId: string,
  userId: string,
  pillar: string | null | undefined,
): Promise<{ applied: boolean; error?: string }> {
  const value = resolvePillarValue(pillar);
  if (!value) return { applied: false };

  const { error } = await supabase
    .from("habits")
    .update({ pillar: value })
    .eq("id", habitId)
    .eq("user_id", userId);

  if (error) {
    if (/pillar/i.test(error.message)) {
      return { applied: false };
    }
    return { applied: false, error: error.message };
  }

  return { applied: true };
}
