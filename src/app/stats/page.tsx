import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayUtcString } from "@/lib/dates";
import {
  countableGroupHabitShares,
  type MotivationGroupShare,
} from "@/lib/motivation-groups";
import type { HabitLite } from "@/lib/habit-stats";
import type { HabitLogRow, TimeBlockRow } from "@/types/today";
import { StatsPageClient } from "@/components/stats/StatsPageClient";
import { PageHeader } from "@/components/nav/PageHeader";
import type { StatsTeamRow } from "@/components/stats/HabitStatsTable";

export const metadata: Metadata = {
  title: "Stats — Deepna",
};

const SHARE_SELECT =
  "id, group_id, share_kind, interaction_mode, habit_id, time_block_id, quit_counter_id";

async function loadStatsTeams(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<StatsTeamRow[]> {
  const { data: memberships } = await supabase
    .from("motivation_group_members")
    .select("group_id")
    .eq("user_id", userId);

  const groupIds = (memberships ?? []).map((m) => m.group_id as string);
  if (groupIds.length === 0) return [];

  const { data: groups } = await supabase
    .from("motivation_groups")
    .select("id, name, emoji, created_at")
    .in("id", groupIds)
    .order("created_at", { ascending: false });

  if (!groups?.length) return [];

  const { data: sharesRaw } = await supabase
    .from("motivation_group_shares")
    .select(SHARE_SELECT)
    .in("group_id", groupIds);

  const sharesByGroup = new Map<string, MotivationGroupShare[]>();
  for (const row of sharesRaw ?? []) {
    const share = row as MotivationGroupShare;
    const list = sharesByGroup.get(share.group_id) ?? [];
    list.push(share);
    sharesByGroup.set(share.group_id, list);
  }

  return groups.map((g) => {
    const shares = sharesByGroup.get(g.id as string) ?? [];
    const habitIds = countableGroupHabitShares(shares)
      .map((s) => s.habit_id)
      .filter((id): id is string => id != null);
    return {
      id: g.id as string,
      name: g.name as string,
      emoji: (g.emoji as string) || "👥",
      habitIds,
    };
  });
}

export default async function StatsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const today = todayUtcString();
  const now = new Date();
  const calYear = now.getUTCFullYear();
  const calMonth = now.getUTCMonth() + 1;

  const [habitsRes, logsRes, blocksRes, teams] = await Promise.all([
    supabase
      .from("habits")
      .select(
        "id, name, missed_days_count, icon_emoji, icon_color, tracking_mode, target_value, time_block_id",
      )
      .eq("user_id", user.id)
      .eq("archived", false),
    supabase.from("habit_logs").select("*").eq("user_id", user.id),
    supabase
      .from("time_blocks")
      .select("id, title, icon_emoji, sort_order")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: true }),
    loadStatsTeams(supabase, user.id),
  ]);

  const habits = (habitsRes.data ?? []) as HabitLite[];
  const allLogs = (logsRes.data ?? []) as HabitLogRow[];
  const timeBlocks = (blocksRes.data ?? []) as Pick<
    TimeBlockRow,
    "id" | "title" | "icon_emoji" | "sort_order"
  >[];

  return (
    <div className="stats-screen min-h-full flex-1">
      <PageHeader
        title="Statistiques"
        subtitle="Ta progression dans le temps"
        icon="stats"
        action="add"
        useAddMenu
      />
      <StatsPageClient
        habits={habits}
        allLogs={allLogs}
        timeBlocks={timeBlocks}
        teams={teams}
        today={today}
        calYear={calYear}
        calMonth={calMonth}
      />
    </div>
  );
}
