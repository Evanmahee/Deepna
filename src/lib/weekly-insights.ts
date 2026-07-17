import {
  currentStreak,
  dayCompletionRatio,
  totalCompletedInRange,
  type HabitLite,
} from "@/lib/habit-stats";
import type { HabitLogRow } from "@/types/today";

const WEEKDAY_FR = [
  "dimanche",
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
] as const;

export type WeeklyInsight = {
  id: string;
  text: string;
  tone: "positive" | "adjust" | "neutral";
};

export type WeeklyReviewData = {
  completedCount: number;
  habitCount: number;
  bestWeekday: string | null;
  bestWeekdayRatio: number;
  weakestHabitName: string | null;
  topStreakHabitName: string | null;
  topStreak: number;
  worked: WeeklyInsight[];
  adjust: WeeklyInsight[];
  commitmentOptions: { id: string; label: string }[];
};

function eachDay(fromDay: string, toDay: string): string[] {
  const days: string[] = [];
  let t = Date.parse(`${fromDay}T12:00:00Z`);
  const end = Date.parse(`${toDay}T12:00:00Z`);
  while (t <= end) {
    days.push(new Date(t).toISOString().slice(0, 10));
    t += 86400000;
  }
  return days;
}

/** Insights narratifs FR pour la revue hebdo (pas d’IA — règles simples). */
export function buildWeeklyReviewData(
  habits: HabitLite[],
  logs: HabitLogRow[],
  fromDay: string,
  toDay: string,
): WeeklyReviewData {
  const days = eachDay(fromDay, toDay);
  const completedCount = totalCompletedInRange(logs, fromDay, toDay);
  const habitCount = habits.length;

  const weekdayScores = new Map<number, { sum: number; n: number }>();
  for (const day of days) {
    const wd = new Date(`${day}T12:00:00Z`).getUTCDay();
    const ratio = dayCompletionRatio(logs, habits, day);
    const prev = weekdayScores.get(wd) ?? { sum: 0, n: 0 };
    weekdayScores.set(wd, { sum: prev.sum + ratio, n: prev.n + 1 });
  }

  let bestWeekday: string | null = null;
  let bestWeekdayRatio = 0;
  for (const [wd, { sum, n }] of weekdayScores) {
    if (n === 0) continue;
    const avg = sum / n;
    if (avg > bestWeekdayRatio) {
      bestWeekdayRatio = avg;
      bestWeekday = WEEKDAY_FR[wd] ?? null;
    }
  }

  let weakestHabitName: string | null = null;
  let weakestRate = 2;
  let topStreakHabitName: string | null = null;
  let topStreak = 0;

  for (const habit of habits) {
    const completedDays = days.filter((day) =>
      logs.some((l) => l.habit_id === habit.id && l.logged_on === day && l.completed),
    ).length;
    const rate = days.length > 0 ? completedDays / days.length : 0;
    if (rate < weakestRate) {
      weakestRate = rate;
      weakestHabitName = habit.name;
    }
    const streak = currentStreak(logs, habit.id, toDay);
    if (streak > topStreak) {
      topStreak = streak;
      topStreakHabitName = habit.name;
    }
  }

  const worked: WeeklyInsight[] = [];
  const adjust: WeeklyInsight[] = [];

  if (habitCount === 0) {
    worked.push({
      id: "empty",
      text: "Pas encore d’habitudes actives — tu peux en créer une depuis Aujourd’hui.",
      tone: "neutral",
    });
  } else {
    worked.push({
      id: "completions",
      text:
        completedCount === 0
          ? "Cette semaine a été calme. Un seul petit win demain suffit pour relancer."
          : `Tu as validé ${completedCount} fois tes habitudes sur ${days.length} jours.`,
      tone: completedCount > 0 ? "positive" : "neutral",
    });

    if (bestWeekday && bestWeekdayRatio >= 0.5) {
      worked.push({
        id: "best-day",
        text: `${bestWeekday.charAt(0).toUpperCase()}${bestWeekday.slice(1)} est ton meilleur jour (${Math.round(bestWeekdayRatio * 100)}%).`,
        tone: "positive",
      });
    }

    if (topStreakHabitName && topStreak >= 2) {
      worked.push({
        id: "streak",
        text: `« ${topStreakHabitName} » : série en cours de ${topStreak} jour${topStreak > 1 ? "s" : ""}.`,
        tone: "positive",
      });
    }

    if (weakestHabitName && weakestRate < 0.45) {
      adjust.push({
        id: "weak-habit",
        text: `« ${weakestHabitName} » a moins bien tenu. On simplifie ou on change le créneau ?`,
        tone: "adjust",
      });
    }

    if (adjust.length === 0) {
      adjust.push({
        id: "keep",
        text: "Rien de critique à corriger — garde le même rythme, et choisis un focus unique.",
        tone: "neutral",
      });
    }
  }

  const commitmentOptions = [
    { id: "same", label: "Garder mon rythme actuel" },
    ...(weakestHabitName
      ? [{ id: "focus-weak", label: `Prioriser « ${weakestHabitName} »` }]
      : []),
    ...(topStreakHabitName
      ? [{ id: "protect-streak", label: `Protéger la série « ${topStreakHabitName} »` }]
      : []),
    { id: "simplify", label: "Simplifier : 1 habitude de moins" },
  ];

  return {
    completedCount,
    habitCount,
    bestWeekday,
    bestWeekdayRatio,
    weakestHabitName,
    topStreakHabitName,
    topStreak,
    worked,
    adjust,
    commitmentOptions,
  };
}

const COMMITMENT_KEY = "deepna-weekly-commitment";

export function saveWeeklyCommitment(payload: {
  weekEnd: string;
  commitmentId: string;
  label: string;
}): void {
  try {
    window.localStorage.setItem(COMMITMENT_KEY, JSON.stringify(payload));
  } catch {
    /* ignore quota */
  }
}

export function readWeeklyCommitment(): {
  weekEnd: string;
  commitmentId: string;
  label: string;
} | null {
  try {
    const raw = window.localStorage.getItem(COMMITMENT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as {
      weekEnd: string;
      commitmentId: string;
      label: string;
    };
  } catch {
    return null;
  }
}
