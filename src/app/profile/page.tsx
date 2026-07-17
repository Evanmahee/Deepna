import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { todayUtcString } from "@/lib/dates";
import { bestStreakAmongHabits, type HabitLite } from "@/lib/habit-stats";
import { ProfilePageClient } from "@/components/profile/ProfilePageClient";
import { ProfileFluidBackground } from "@/components/profile/ProfileFluidBackground";
import type { IdentityCheckinRow } from "@/types/identity";
import type { GoalRow, GoalTerm } from "@/types/goals";
import type { HabitLogRow } from "@/types/today";

export const metadata: Metadata = {
  title: "Profil — Deepna",
};

const STATUS_RANK: Record<string, number> = {
  active: 0,
  completed: 1,
  abandoned: 2,
};

function byTerm(goals: GoalRow[], t: GoalTerm) {
  return goals.filter((g) => g.term === t);
}

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const today = todayUtcString();

  const [profileRes, checkinsRes, goalsRes, habitsRes, logsRes, countersRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("identity_statement, display_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("identity_checkins")
        .select("*")
        .eq("user_id", user.id)
        .eq("logged_on", today),
      supabase
        .from("goals")
        .select(
          "id, user_id, title, description, target_date, status, created_at, updated_at, term",
        )
        .eq("user_id", user.id),
      supabase
        .from("habits")
        .select("id, name, missed_days_count")
        .eq("user_id", user.id)
        .eq("archived", false),
      supabase.from("habit_logs").select("*").eq("user_id", user.id),
      supabase
        .from("quit_counters")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("archived", false),
    ]);

  const initialStatement = profileRes.data?.identity_statement ?? null;
  const checkins = (checkinsRes.data ?? []) as IdentityCheckinRow[];
  const displayName = profileRes.data?.display_name ?? "";
  const firstName = displayName.trim() || null;
  const greeting = firstName ? `Bonjour ${firstName} 👋` : null;

  const goals = (goalsRes.data ?? []) as GoalRow[];
  goals.sort((a, b) => {
    const ra = STATUS_RANK[a.status] ?? 9;
    const rb = STATUS_RANK[b.status] ?? 9;
    if (ra !== rb) return ra - rb;
    return (a.target_date ?? "").localeCompare(b.target_date ?? "");
  });

  const habits = (habitsRes.data ?? []) as HabitLite[];
  const allLogs = (logsRes.data ?? []) as HabitLogRow[];
  const streak = bestStreakAmongHabits(allLogs, habits, today);

  return (
    <div className="profile-screen min-h-full flex-1">
      <ProfileFluidBackground />
      <div className="relative z-[1]">
        <Suspense fallback={null}>
          <ProfilePageClient
          greeting={greeting}
          displayName={displayName}
          avatarUrl={profileRes.data?.avatar_url ?? null}
          email={user.email ?? ""}
          emailVerified={Boolean(user.email_confirmed_at)}
          streak={streak}
          habitsCount={habits.length}
          countersCount={countersRes.count ?? 0}
          initialStatement={initialStatement}
          checkins={checkins}
          goalsShort={byTerm(goals, "short")}
          goalsMid={byTerm(goals, "mid")}
          goalsLong={byTerm(goals, "long")}
          />
        </Suspense>
      </div>
    </div>
  );
}
