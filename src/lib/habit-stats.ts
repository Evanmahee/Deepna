import type { HabitLogRow } from "@/types/today";
import {
  isDurationHabit,
  isMeasurableHabit,
  normalizeNumericField,
} from "@/lib/habit-measurable";
import type { HabitTrackingMode } from "@/types/today";

export type HabitLite = {
  id: string;
  name: string;
  missed_days_count: number;
  icon_emoji?: string | null;
  icon_color?: string | null;
  duration_minutes?: number | null;
  tracking_mode?: HabitTrackingMode | null;
  target_value?: number | null;
  time_block_id?: string | null;
};

export function habitDayProgressRatio(
  habit: HabitLite,
  log: HabitLogRow | undefined,
): number {
  if (!log) return 0;
  if (log.completed) return 1;
  if (isMeasurableHabit(habit) || isDurationHabit(habit)) {
    const target = normalizeNumericField(habit.target_value) ?? 1;
    if (target <= 0) return 0;
    return Math.min(1, Number(log.value ?? 0) / target);
  }
  return 0;
}

/** Jours consécutifs avec completed=true en remontant depuis `endDay` (YYYY-MM-DD). */
export function currentStreak(
  logs: HabitLogRow[],
  habitId: string,
  endDay: string,
): number {
  const byDay = new Map<string, boolean>();
  for (const l of logs) {
    if (l.habit_id === habitId) {
      byDay.set(l.logged_on, l.completed);
    }
  }
  let d = new Date(`${endDay}T12:00:00Z`);
  let n = 0;
  for (;;) {
    const key = d.toISOString().slice(0, 10);
    if (!byDay.get(key)) {
      break;
    }
    n += 1;
    d = new Date(d.getTime() - 86400000);
  }
  return n;
}

export function completionRate30d(
  logs: HabitLogRow[],
  habitId: string,
  fromDay: string,
  toDay: string,
): number {
  const days: string[] = [];
  let t = Date.parse(`${fromDay}T12:00:00Z`);
  const end = Date.parse(`${toDay}T12:00:00Z`);
  while (t <= end) {
    days.push(new Date(t).toISOString().slice(0, 10));
    t += 86400000;
  }
  if (days.length === 0) {
    return 0;
  }
  let ok = 0;
  for (const day of days) {
    const row = logs.find((l) => l.habit_id === habitId && l.logged_on === day);
    if (row?.completed) {
      ok += 1;
    }
  }
  return Math.round((ok / days.length) * 100);
}

export function dayCompletionRatio(
  logs: HabitLogRow[],
  habits: HabitLite[],
  day: string,
): number {
  if (habits.length === 0) {
    return 0;
  }
  let sum = 0;
  for (const h of habits) {
    const row = logs.find((l) => l.habit_id === h.id && l.logged_on === day);
    sum += habitDayProgressRatio(h, row);
  }
  return sum / habits.length;
}

/** Série consécutive de jours où toutes les habitudes du lot sont à 100 %. */
export function aggregateCurrentStreak(
  logs: HabitLogRow[],
  habits: HabitLite[],
  endDay: string,
): number {
  if (habits.length === 0) return 0;
  let d = new Date(`${endDay}T12:00:00Z`);
  let n = 0;
  for (;;) {
    const key = d.toISOString().slice(0, 10);
    if (dayCompletionRatio(logs, habits, key) < 1) break;
    n += 1;
    d = new Date(d.getTime() - 86400000);
  }
  return n;
}

/** Moyenne des ratios journaliers sur la période (0–100). */
export function aggregateCompletionRateInRange(
  logs: HabitLogRow[],
  habits: HabitLite[],
  fromDay: string,
  toDay: string,
): number {
  if (habits.length === 0) return 0;
  const days: string[] = [];
  let t = Date.parse(`${fromDay}T12:00:00Z`);
  const end = Date.parse(`${toDay}T12:00:00Z`);
  while (t <= end) {
    days.push(new Date(t).toISOString().slice(0, 10));
    t += 86400000;
  }
  if (days.length === 0) return 0;
  let sum = 0;
  for (const day of days) {
    sum += dayCompletionRatio(logs, habits, day);
  }
  return Math.round((sum / days.length) * 100);
}

export function globalCompletion30d(
  logs: HabitLogRow[],
  habits: HabitLite[],
  fromDay: string,
  toDay: string,
): number {
  if (habits.length === 0) {
    return 0;
  }
  const days: string[] = [];
  let t = Date.parse(`${fromDay}T12:00:00Z`);
  const end = Date.parse(`${toDay}T12:00:00Z`);
  while (t <= end) {
    days.push(new Date(t).toISOString().slice(0, 10));
    t += 86400000;
  }
  if (days.length === 0) {
    return 0;
  }
  let cells = 0;
  let ok = 0;
  for (const day of days) {
    for (const h of habits) {
      cells += 1;
      const row = logs.find((l) => l.habit_id === h.id && l.logged_on === day);
      if (row?.completed) {
        ok += 1;
      }
    }
  }
  return Math.round((ok / cells) * 100);
}

export function globalCompletionInRange(
  logs: HabitLogRow[],
  habits: HabitLite[],
  fromDay: string,
  toDay: string,
): number {
  return globalCompletion30d(logs, habits, fromDay, toDay);
}

export function totalCompletedInRange(
  logs: HabitLogRow[],
  fromDay: string,
  toDay: string,
): number {
  const from = Date.parse(`${fromDay}T12:00:00Z`);
  const to = Date.parse(`${toDay}T12:00:00Z`);
  let n = 0;
  for (const l of logs) {
    if (!l.completed) continue;
    const t = Date.parse(`${l.logged_on}T12:00:00Z`);
    if (t >= from && t <= to) n += 1;
  }
  return n;
}

export function earliestLogDay(logs: HabitLogRow[]): string | null {
  let earliest: string | null = null;
  for (const l of logs) {
    if (!earliest || l.logged_on < earliest) earliest = l.logged_on;
  }
  return earliest;
}

/** Plus longue série consécutive tous temps pour une habitude. */
export function bestStreakAllTimeForHabit(
  logs: HabitLogRow[],
  habitId: string,
): number {
  const completedDays = logs
    .filter((l) => l.habit_id === habitId && l.completed)
    .map((l) => l.logged_on)
    .sort();
  if (completedDays.length === 0) {
    return 0;
  }
  const unique = [...new Set(completedDays)];
  let best = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    const prev = Date.parse(`${unique[i - 1]}T12:00:00Z`);
    const curr = Date.parse(`${unique[i]}T12:00:00Z`);
    if (curr - prev === 86400000) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }
  return best;
}

export function bestStreakAllTimeAmongHabits(
  logs: HabitLogRow[],
  habits: HabitLite[],
): number {
  let best = 0;
  for (const h of habits) {
    best = Math.max(best, bestStreakAllTimeForHabit(logs, h.id));
  }
  return best;
}

export function bestStreakAmongHabits(
  logs: HabitLogRow[],
  habits: HabitLite[],
  endDay: string,
): number {
  let best = 0;
  for (const h of habits) {
    best = Math.max(best, currentStreak(logs, h.id, endDay));
  }
  return best;
}

/** Plus longue série de jours complétés dans [fromDay, toDay]. */
export function bestStreakInRange(
  logs: HabitLogRow[],
  habitId: string,
  fromDay: string,
  toDay: string,
): number {
  const days: string[] = [];
  let t = Date.parse(`${fromDay}T12:00:00Z`);
  const end = Date.parse(`${toDay}T12:00:00Z`);
  while (t <= end) {
    days.push(new Date(t).toISOString().slice(0, 10));
    t += 86400000;
  }
  let best = 0;
  let run = 0;
  for (const day of days) {
    const row = logs.find((l) => l.habit_id === habitId && l.logged_on === day);
    if (row?.completed) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 0;
    }
  }
  return best;
}

export function completedCountThisMonth(
  logs: HabitLogRow[],
  habits: HabitLite[],
  year: number,
  month0: number,
): number {
  let n = 0;
  for (const l of logs) {
    if (!l.completed) {
      continue;
    }
    const d = new Date(`${l.logged_on}T12:00:00Z`);
    if (d.getUTCFullYear() === year && d.getUTCMonth() === month0) {
      if (habits.some((h) => h.id === l.habit_id)) {
        n += 1;
      }
    }
  }
  return n;
}
