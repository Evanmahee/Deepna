import type { HabitSortMode, HabitSortPrefs } from "@/lib/habit-sort-prefs";
import { getHabitDayMarker } from "@/lib/habit-day-markers";
import { isMeasurableHabit, normalizeNumericField } from "@/lib/habit-measurable";
import type { HabitLogRow, HabitRowData } from "@/types/today";

function habitProgressPct(
  habit: HabitRowData,
  log: HabitLogRow | undefined,
): number {
  if (log?.completed) return 100;
  if (!isMeasurableHabit(habit)) {
    return log?.completed ? 100 : 0;
  }
  const target = normalizeNumericField(habit.target_value) ?? 1;
  const value = Number(log?.value ?? 0);
  if (target <= 0) return 0;
  return Math.min(100, (value / target) * 100);
}

function compareDefault(a: HabitRowData, b: HabitRowData): number {
  return (
    (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
    a.name.localeCompare(b.name, "fr")
  );
}

export function filterHabitsForDisplay(
  habits: HabitRowData[],
  logsByHabitId: Record<string, HabitLogRow | undefined>,
  logDate: string,
  prefs: HabitSortPrefs,
): HabitRowData[] {
  return habits.filter((habit) => {
    const log = logsByHabitId[habit.id];
    const marker = getHabitDayMarker(habit.id, logDate);

    if (prefs.hideSkipped && marker === "skipped") return false;
    if (prefs.hideFailed && marker === "failed") return false;
    if (prefs.hideCompleted && log?.completed) return false;

    return true;
  });
}

export function sortHabitsForDisplay(
  habits: HabitRowData[],
  logsByHabitId: Record<string, HabitLogRow | undefined>,
  mode: HabitSortMode,
): HabitRowData[] {
  const list = [...habits];

  if (mode === "default") {
    list.sort(compareDefault);
    return list;
  }

  if (mode === "progress") {
    list.sort((a, b) => {
      const pa = habitProgressPct(a, logsByHabitId[a.id]);
      const pb = habitProgressPct(b, logsByHabitId[b.id]);
      if (pa !== pb) return pa - pb;
      return compareDefault(a, b);
    });
    return list;
  }

  // completed_last
  list.sort((a, b) => {
    const ca = Boolean(logsByHabitId[a.id]?.completed);
    const cb = Boolean(logsByHabitId[b.id]?.completed);
    if (ca !== cb) return ca ? 1 : -1;
    return compareDefault(a, b);
  });
  return list;
}

export function applyHabitSortAndFilters(
  habits: HabitRowData[],
  logsByHabitId: Record<string, HabitLogRow | undefined>,
  logDate: string,
  prefs: HabitSortPrefs,
): HabitRowData[] {
  const filtered = filterHabitsForDisplay(habits, logsByHabitId, logDate, prefs);
  return sortHabitsForDisplay(filtered, logsByHabitId, prefs.mode);
}
