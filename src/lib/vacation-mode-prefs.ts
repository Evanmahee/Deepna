const VACATION_MODE_KEY = "deepna-vacation-mode";
export const VACATION_MODE_EVENT = "deepna-vacation-mode";

export function readVacationModeEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(VACATION_MODE_KEY) === "1";
}

export function writeVacationModeEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(VACATION_MODE_KEY, enabled ? "1" : "0");
  window.dispatchEvent(new Event(VACATION_MODE_EVENT));
}
