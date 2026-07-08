export type HabitDayMarker = "failed" | "skipped";

const PREFIX = "deepna-habit-day";

function key(habitId: string, logDate: string): string {
  return `${PREFIX}:${logDate}:${habitId}`;
}

export function setHabitDayMarker(
  habitId: string,
  logDate: string,
  marker: HabitDayMarker,
): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key(habitId, logDate), marker);
}

export function clearHabitDayMarker(habitId: string, logDate: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key(habitId, logDate));
}

export function getHabitDayMarker(
  habitId: string,
  logDate: string,
): HabitDayMarker | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(key(habitId, logDate));
  return v === "failed" || v === "skipped" ? v : null;
}
