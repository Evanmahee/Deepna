export const TEAMS_DEFAULT_EXPANDED_KEY = "deepna-teams-expanded";

export function readTeamsDefaultExpanded(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(TEAMS_DEFAULT_EXPANDED_KEY) === "1";
}

export function writeTeamsDefaultExpanded(expanded: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TEAMS_DEFAULT_EXPANDED_KEY, expanded ? "1" : "0");
  window.dispatchEvent(new Event("deepna-teams-pref"));
}
