export type HabitSortMode = "default" | "progress" | "completed_last";

export type HabitSortPrefs = {
  mode: HabitSortMode;
  hideCompleted: boolean;
  hideFailed: boolean;
  hideSkipped: boolean;
  closeCompletedGroups: boolean;
};

export const HABIT_SORT_PREFS_KEY = "deepna-habit-sort-prefs";
export const HABIT_SORT_PREFS_EVENT = "deepna-sort-prefs-changed";

export const DEFAULT_HABIT_SORT_PREFS: HabitSortPrefs = {
  mode: "completed_last",
  hideCompleted: false,
  hideFailed: false,
  hideSkipped: false,
  closeCompletedGroups: false,
};

export function habitSortModeLabel(mode: HabitSortMode): string {
  switch (mode) {
    case "default":
      return "Ordre personnalisé";
    case "progress":
      return "Par progression";
    case "completed_last":
      return "Terminées en dernier";
  }
}

export function habitSortModeDescription(mode: HabitSortMode): string {
  switch (mode) {
    case "default":
      return "Respecte l'ordre défini dans l'organisateur manuel.";
    case "progress":
      return "Classe par avancement du jour, du moins au plus avancé.";
    case "completed_last":
      return "Les habitudes à faire en premier, terminées en bas de liste.";
  }
}

/** Libellés détaillés pour la page Tri et affichage */
export function habitSortModeSettingsTitle(mode: HabitSortMode): string {
  switch (mode) {
    case "default":
      return "Ordre personnalisé";
    case "progress":
      return "Par progression";
    case "completed_last":
      return "À faire en premier";
  }
}

export const HABIT_SORT_MODE_OPTIONS: HabitSortMode[] = [
  "default",
  "progress",
  "completed_last",
];

export function readHabitSortPrefs(): HabitSortPrefs {
  if (typeof window === "undefined") return DEFAULT_HABIT_SORT_PREFS;
  try {
    const raw = window.localStorage.getItem(HABIT_SORT_PREFS_KEY);
    if (!raw) return DEFAULT_HABIT_SORT_PREFS;
    const parsed = JSON.parse(raw) as Partial<HabitSortPrefs>;
    return {
      mode:
        parsed.mode === "default" ||
        parsed.mode === "progress" ||
        parsed.mode === "completed_last"
          ? parsed.mode
          : DEFAULT_HABIT_SORT_PREFS.mode,
      hideCompleted: Boolean(parsed.hideCompleted),
      hideFailed: Boolean(parsed.hideFailed),
      hideSkipped: Boolean(parsed.hideSkipped),
      closeCompletedGroups: Boolean(parsed.closeCompletedGroups),
    };
  } catch {
    return DEFAULT_HABIT_SORT_PREFS;
  }
}

export function writeHabitSortPrefs(prefs: HabitSortPrefs): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(HABIT_SORT_PREFS_KEY, JSON.stringify(prefs));
  window.dispatchEvent(new Event(HABIT_SORT_PREFS_EVENT));
}

export function patchHabitSortPrefs(patch: Partial<HabitSortPrefs>): HabitSortPrefs {
  const next = { ...readHabitSortPrefs(), ...patch };
  writeHabitSortPrefs(next);
  return next;
}
