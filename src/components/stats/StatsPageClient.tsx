"use client";

import { useMemo, useState } from "react";
import {
  bestStreakAllTimeAmongHabits,
  bestStreakAmongHabits,
  globalCompletionInRange,
  totalCompletedInRange,
  type HabitLite,
} from "@/lib/habit-stats";
import { periodBounds, periodLabel, type StatsPeriod } from "@/lib/stats-period";
import type { HabitLogRow } from "@/types/today";
import { PeriodSelector } from "@/components/stats/PeriodSelector";
import { GlobalScoreRing } from "@/components/stats/GlobalScoreRing";
import { StatsMetricsRow } from "@/components/stats/StatsMetricsRow";
import { MonthCalendar } from "@/components/stats/MonthCalendar";
import { WeeklyGrid } from "@/components/stats/WeeklyGrid";
import { HabitStatsTable } from "@/components/stats/HabitStatsTable";
import type { StatsTeamRow } from "@/components/stats/HabitStatsTable";
import { AchievementsGrid } from "@/components/stats/AchievementsGrid";
import type { TimeBlockRow } from "@/types/today";

type StatsPageClientProps = {
  habits: HabitLite[];
  allLogs: HabitLogRow[];
  timeBlocks: Pick<TimeBlockRow, "id" | "title" | "icon_emoji" | "sort_order">[];
  teams: StatsTeamRow[];
  today: string;
  calYear: number;
  calMonth: number;
};

function logsInRange(
  logs: HabitLogRow[],
  fromDay: string,
  toDay: string,
): HabitLogRow[] {
  return logs.filter((l) => l.logged_on >= fromDay && l.logged_on <= toDay);
}

export function StatsPageClient({
  habits,
  allLogs,
  timeBlocks,
  teams,
  today,
  calYear,
  calMonth,
}: StatsPageClientProps) {
  const [period, setPeriod] = useState<StatsPeriod>("7");

  const { fromDay, toDay } = periodBounds(period, today);
  const periodLogs = useMemo(
    () => logsInRange(allLogs, fromDay, toDay),
    [allLogs, fromDay, toDay],
  );

  const globalPct = globalCompletionInRange(periodLogs, habits, fromDay, toDay);
  const currentStreak = bestStreakAmongHabits(allLogs, habits, toDay);
  const bestStreak = bestStreakAllTimeAmongHabits(allLogs, habits);
  const totalCompleted = totalCompletedInRange(allLogs, fromDay, toDay);

  return (
    <div className="stats-page mx-auto max-w-lg px-4 py-4 pb-28">
      <PeriodSelector value={period} onChange={setPeriod} />
      <GlobalScoreRing pct={globalPct} subtitle={periodLabel(period)} />
      <StatsMetricsRow
        currentStreak={currentStreak}
        bestStreak={bestStreak}
        totalCompleted={totalCompleted}
      />
      <WeeklyGrid habits={habits} logs={allLogs} endDay={today} today={today} />
      <MonthCalendar
        logs={allLogs}
        habits={habits}
        initialYear={calYear}
        initialMonth={calMonth}
      />
      <HabitStatsTable
        habits={habits}
        timeBlocks={timeBlocks}
        teams={teams}
        logs={periodLogs}
        allLogs={allLogs}
        fromDay={fromDay}
        toDay={toDay}
        today={today}
      />
      <AchievementsGrid logs={allLogs} habits={habits} today={today} />
    </div>
  );
}
