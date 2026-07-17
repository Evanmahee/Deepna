export const DAY_START_KEY = "deepna-day-start";
export const FUTURE_DATES_KEY = "deepna-future-dates";
export const SOUNDS_KEY = "deepna-sounds";

export function readSettingsLocalString(key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return window.localStorage.getItem(key) ?? fallback;
}

export function readSettingsLocalBool(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  const stored = window.localStorage.getItem(key);
  if (stored == null) return fallback;
  return stored === "1";
}
