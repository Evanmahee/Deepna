import type { SupabaseClient } from "@supabase/supabase-js";
import { todayUtcString } from "@/lib/dates";
import { computeMemberTodayStats, memberDisplayName } from "@/lib/motivation-groups";
import { sendPushToUsers } from "@/lib/push-send-users";
import type { HabitLite } from "@/lib/habit-stats";
import type { HabitLogRow } from "@/types/today";

async function loadDisplayName(
  admin: SupabaseClient,
  userId: string,
): Promise<string> {
  const { data } = await admin
    .from("profiles")
    .select("display_name, name")
    .eq("id", userId)
    .maybeSingle();
  if (!data) return "Un membre";
  return memberDisplayName(
    data.display_name as string | null,
    data.name as string | null,
  );
}

/** Si l'utilisateur vient de terminer toutes ses habitudes du jour, notifie ses équipes. */
export async function maybeNotifyGroupPeersOnDayComplete(
  userId: string,
  loggedOn: string,
): Promise<void> {
  let admin: SupabaseClient;
  try {
    const { createAdminClient } = await import("@/lib/supabase/admin");
    admin = createAdminClient();
  } catch {
    return;
  }

  const { data: habitsData } = await admin
    .from("habits")
    .select("id, name, missed_days_count")
    .eq("user_id", userId)
    .eq("archived", false);

  const habits = (habitsData ?? []) as HabitLite[];
  if (habits.length === 0) return;

  const { data: logsData } = await admin
    .from("habit_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("logged_on", loggedOn);

  const logs = (logsData ?? []) as HabitLogRow[];
  const stats = computeMemberTodayStats(habits, logs, loggedOn);
  if (stats.habits_total === 0 || stats.habits_done < stats.habits_total) {
    return;
  }

  const { data: memberships } = await admin
    .from("motivation_group_members")
    .select("group_id")
    .eq("user_id", userId);

  const groupIds = (memberships ?? []).map((m) => m.group_id as string);
  if (groupIds.length === 0) return;

  const actorName = await loadDisplayName(admin, userId);
  const message = `${actorName} a réalisé toutes ses tâches`;
  const activityDate = loggedOn || todayUtcString();

  for (const groupId of groupIds) {
    const { error: actErr } = await admin.from("motivation_group_activities").insert({
      group_id: groupId,
      actor_user_id: userId,
      kind: "day_complete",
      actor_name: actorName,
      message,
      activity_date: activityDate,
    });

    if (actErr?.code === "23505") continue;
    if (actErr) continue;

    const { data: peers } = await admin
      .from("motivation_group_members")
      .select("user_id")
      .eq("group_id", groupId)
      .neq("user_id", userId);

    const peerIds = (peers ?? []).map((p) => p.user_id as string);
    if (peerIds.length === 0) continue;

    const { data: settings } = await admin
      .from("motivation_group_member_settings")
      .select("user_id, notify_peer_complete")
      .eq("group_id", groupId)
      .in("user_id", peerIds);

    const notifyByUser = new Map(
      (settings ?? []).map((s) => [
        s.user_id as string,
        s.notify_peer_complete as boolean,
      ]),
    );

    const toNotify = peerIds.filter((id) => notifyByUser.get(id) !== false);
    if (toNotify.length === 0) continue;

    await sendPushToUsers(toNotify, "🔥 Équipe Deepna", message);
  }
}
