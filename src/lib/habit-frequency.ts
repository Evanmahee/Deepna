import type { NotificationDayId } from "@/lib/notification-days";
import { ALL_NOTIFICATION_DAYS } from "@/lib/notification-days";

export type HabitFrequency = "daily" | "weekdays" | "custom";

export const HABIT_FREQUENCY_OPTIONS: {
  id: HabitFrequency;
  label: string;
}[] = [
  { id: "daily", label: "Chaque jour" },
  { id: "weekdays", label: "Lundi - Vendredi" },
  { id: "custom", label: "Personnalisée" },
];

/** Ordre pour les tâches (ponctuelles) — Personnalisée en premier. */
export const HABIT_FREQUENCY_OPTIONS_TASK: {
  id: HabitFrequency;
  label: string;
}[] = [
  { id: "custom", label: "Personnalisée" },
  { id: "daily", label: "Chaque jour" },
  { id: "weekdays", label: "Lundi - Vendredi" },
];

export function frequencyOptionsForHabitType(
  habitType: "good" | "bad" | "neutral",
): { id: HabitFrequency; label: string }[] {
  return habitType === "neutral" ? HABIT_FREQUENCY_OPTIONS_TASK : HABIT_FREQUENCY_OPTIONS;
}

export function defaultFrequencyForHabitType(
  habitType: "good" | "bad" | "neutral",
): HabitFrequency {
  return habitType === "neutral" ? "custom" : "daily";
}

export const WEEKDAY_NOTIFICATION_DAYS: NotificationDayId[] = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
];

export function frequencyLabel(freq: HabitFrequency): string {
  return HABIT_FREQUENCY_OPTIONS.find((o) => o.id === freq)?.label ?? "Chaque jour";
}

export function notificationDaysForFrequency(
  freq: HabitFrequency,
  customDays: NotificationDayId[],
): NotificationDayId[] {
  if (freq === "daily") return [...ALL_NOTIFICATION_DAYS];
  if (freq === "weekdays") return [...WEEKDAY_NOTIFICATION_DAYS];
  return customDays.length > 0 ? customDays : [...ALL_NOTIFICATION_DAYS];
}

function sameDaySet(a: NotificationDayId[], b: NotificationDayId[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort().join(",");
  const sb = [...b].sort().join(",");
  return sa === sb;
}

export function inferFrequencyFromDays(days: NotificationDayId[]): {
  frequency: HabitFrequency;
  customDays: NotificationDayId[];
} {
  if (days.length === 0) {
    return { frequency: "custom", customDays: [] };
  }
  if (sameDaySet(days, ALL_NOTIFICATION_DAYS)) {
    return { frequency: "daily", customDays: [] };
  }
  if (sameDaySet(days, WEEKDAY_NOTIFICATION_DAYS)) {
    return { frequency: "weekdays", customDays: [] };
  }
  return { frequency: "custom", customDays: days };
}

export function previewFrequencySubtitle(
  freq: HabitFrequency,
  blockLabel: string | null,
): string {
  const parts = [frequencyLabel(freq)];
  if (blockLabel) parts.push(blockLabel);
  return parts.join(" · ");
}
