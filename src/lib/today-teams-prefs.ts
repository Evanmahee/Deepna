export const TEAMS_PREFS_KEY = "deepna-today-teams-prefs";
/** Clé historique — conservée pour la rétrocompatibilité */
export const TEAMS_DEFAULT_EXPANDED_KEY = "deepna-teams-expanded";
export const TEAMS_PREF_EVENT = "deepna-teams-pref";

export type TodayTeamsPrefs = {
  showSection: boolean;
  defaultExpanded: boolean;
  showCollectiveMotivation: boolean;
};

export const DEFAULT_TODAY_TEAMS_PREFS: TodayTeamsPrefs = {
  showSection: true,
  defaultExpanded: false,
  showCollectiveMotivation: true,
};

function normalizeTodayTeamsPrefs(
  partial: Partial<TodayTeamsPrefs>,
): TodayTeamsPrefs {
  return {
    showSection:
      typeof partial.showSection === "boolean"
        ? partial.showSection
        : DEFAULT_TODAY_TEAMS_PREFS.showSection,
    defaultExpanded:
      typeof partial.defaultExpanded === "boolean"
        ? partial.defaultExpanded
        : DEFAULT_TODAY_TEAMS_PREFS.defaultExpanded,
    showCollectiveMotivation:
      typeof partial.showCollectiveMotivation === "boolean"
        ? partial.showCollectiveMotivation
        : DEFAULT_TODAY_TEAMS_PREFS.showCollectiveMotivation,
  };
}

export function readTodayTeamsPrefs(): TodayTeamsPrefs {
  if (typeof window === "undefined") return DEFAULT_TODAY_TEAMS_PREFS;

  const stored = window.localStorage.getItem(TEAMS_PREFS_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as Partial<TodayTeamsPrefs>;
      return normalizeTodayTeamsPrefs(parsed);
    } catch {
      /* fallback legacy */
    }
  }

  const legacyExpanded =
    window.localStorage.getItem(TEAMS_DEFAULT_EXPANDED_KEY) === "1";

  return {
    showSection: true,
    defaultExpanded: legacyExpanded,
    showCollectiveMotivation: true,
  };
}

export function writeTodayTeamsPrefs(prefs: TodayTeamsPrefs): void {
  if (typeof window === "undefined") return;
  const next = normalizeTodayTeamsPrefs(prefs);
  window.localStorage.setItem(TEAMS_PREFS_KEY, JSON.stringify(next));
  window.localStorage.setItem(
    TEAMS_DEFAULT_EXPANDED_KEY,
    next.defaultExpanded ? "1" : "0",
  );
  window.dispatchEvent(new Event(TEAMS_PREF_EVENT));
}

export function patchTodayTeamsPrefs(
  patch: Partial<TodayTeamsPrefs>,
): TodayTeamsPrefs {
  const next = { ...readTodayTeamsPrefs(), ...patch };
  writeTodayTeamsPrefs(next);
  return next;
}

/** Compatibilité — lecture de l'ancienne clé */
export function readTeamsDefaultExpanded(): boolean {
  return readTodayTeamsPrefs().defaultExpanded;
}

/** Compatibilité — écriture de l'ancienne clé */
export function writeTeamsDefaultExpanded(expanded: boolean): void {
  patchTodayTeamsPrefs({ defaultExpanded: expanded });
}
