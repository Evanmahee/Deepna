"use client";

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
import { WeeklyReviewSheet } from "@/components/stats/WeeklyReviewSheet";
import type { TimeBlockRow } from "@/types/today";
import { Sparkles, ChevronRight } from "lucide-react";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { readWeeklyCommitment } from "@/lib/weekly-insights";
import { useMemo, useState } from "react";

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
  const [reviewOpen, setReviewOpen] = useState(false);

  const { fromDay, toDay } = periodBounds(period, today);
  const weekBounds = periodBounds("7", today);
  const lastCommitment = useMemo(() => readWeeklyCommitment(), []);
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
      <div className="motion-stagger">
        <button
          type="button"
          onClick={() => {
            triggerMotionHaptic("light");
            setReviewOpen(true);
          }}
          className="stats-weekly-review-cta"
        >
          <span className="stats-weekly-review-cta__icon">
            <Sparkles className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-white">
              Revue de la semaine
            </span>
            <span className="mt-0.5 block text-xs text-neutral-400">
              {lastCommitment
                ? `Engagement : ${lastCommitment.label}`
                : "60 secondes — ce qui a marché, à ajuster, 1 engagement"}
            </span>
          </span>
          <ChevronRight className="stats-weekly-review-cta__chevron h-5 w-5" strokeWidth={2} />
        </button>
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

      <WeeklyReviewSheet
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        habits={habits}
        logs={allLogs}
        fromDay={weekBounds.fromDay}
        toDay={weekBounds.toDay}
      />
    </div>
  );
}
