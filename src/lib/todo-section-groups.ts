import {
  DEFAULT_TODO_SECTION,
  type TodoSectionPreset,
} from "@/lib/todo-section-titles";
import {
  readTodoSectionPrefs,
  TODO_SECTION_EXPANDED_KEY,
  TODO_SECTION_HIDDEN_KEY,
} from "@/lib/todo-section-prefs";

export type TodoSectionGroup = {
  id: string;
  title: string;
  emoji: string;
  expanded: boolean;
  hidden: boolean;
  sortOrder: number;
  createdAt: number;
};

const GROUPS_KEY = "deepna-todo-section-groups";
const HABIT_MAP_KEY = "deepna-todo-habit-section-map";
const MIGRATED_KEY = "deepna-todo-section-groups-migrated-v1";

export const TODO_SECTIONS_PREF_EVENT = "deepna-todo-sections-pref";

function dispatchSectionsPref() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(TODO_SECTIONS_PREF_EVENT));
  window.dispatchEvent(new Event("deepna-todo-section-pref"));
}

function newSectionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `todo-section-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function readHabitTodoSectionMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(HABIT_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function readHabitSectionMapRaw(): Record<string, string> {
  return readHabitTodoSectionMap();
}

function writeHabitSectionMap(map: Record<string, string>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(HABIT_MAP_KEY, JSON.stringify(map));
}

export function migrateTodoSectionGroupsIfNeeded(): void {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(MIGRATED_KEY) === "1") return;

  const legacy = readTodoSectionPrefs();
  const firstGroup: TodoSectionGroup = {
    id: newSectionId(),
    title: legacy.title,
    emoji: legacy.emoji,
    expanded: legacy.expanded,
    hidden: legacy.hidden,
    sortOrder: 0,
    createdAt: Date.now(),
  };

  window.localStorage.setItem(GROUPS_KEY, JSON.stringify([firstGroup]));
  window.localStorage.setItem(MIGRATED_KEY, "1");
  dispatchSectionsPref();
}

export function readTodoSectionGroups(): TodoSectionGroup[] {
  if (typeof window === "undefined") {
    return [
      {
        id: "default",
        ...DEFAULT_TODO_SECTION,
        expanded: true,
        hidden: false,
        sortOrder: 0,
        createdAt: 0,
      },
    ];
  }

  migrateTodoSectionGroupsIfNeeded();

  try {
    const raw = window.localStorage.getItem(GROUPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TodoSectionGroup[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [];
    return [...parsed].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.createdAt - b.createdAt,
    );
  } catch {
    return [];
  }
}

function writeTodoSectionGroups(groups: TodoSectionGroup[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  dispatchSectionsPref();
}

export function getDefaultTodoSectionId(): string {
  const groups = readTodoSectionGroups();
  return groups.find((g) => !g.hidden)?.id ?? groups[0]?.id ?? "";
}

export function readTodoSectionGroup(id: string): TodoSectionGroup | null {
  return readTodoSectionGroups().find((g) => g.id === id) ?? null;
}

export function getHabitTodoSectionId(habitId: string): string {
  const map = readHabitSectionMapRaw();
  if (map[habitId]) return map[habitId];
  return getDefaultTodoSectionId();
}

export function assignHabitToTodoSection(habitId: string, sectionId: string) {
  if (typeof window === "undefined" || !habitId || !sectionId) return;
  const map = readHabitSectionMapRaw();
  map[habitId] = sectionId;
  writeHabitSectionMap(map);
  dispatchSectionsPref();
}

/** Assigne les tâches sans section explicite à la section par défaut. */
export function assignUnmappedNeutralHabits(habitIds: string[]) {
  if (typeof window === "undefined" || habitIds.length === 0) return;
  const defaultId = getDefaultTodoSectionId();
  if (!defaultId) return;
  const map = readHabitSectionMapRaw();
  let changed = false;
  for (const id of habitIds) {
    if (!map[id]) {
      map[id] = defaultId;
      changed = true;
    }
  }
  if (changed) {
    writeHabitSectionMap(map);
    dispatchSectionsPref();
  }
}

export function createTodoSectionGroup(
  input: Pick<TodoSectionGroup, "title" | "emoji"> & Partial<Pick<TodoSectionGroup, "expanded" | "hidden">>,
): TodoSectionGroup {
  const groups = readTodoSectionGroups();
  const maxSort = groups.reduce((max, g) => Math.max(max, g.sortOrder), -1);
  const group: TodoSectionGroup = {
    id: newSectionId(),
    title: input.title.trim() || DEFAULT_TODO_SECTION.title,
    emoji: input.emoji || DEFAULT_TODO_SECTION.emoji,
    expanded: input.expanded ?? true,
    hidden: input.hidden ?? false,
    sortOrder: maxSort + 1,
    createdAt: Date.now(),
  };
  writeTodoSectionGroups([...groups, group]);
  return group;
}

export function updateTodoSectionGroup(
  id: string,
  patch: Partial<Pick<TodoSectionGroup, "title" | "emoji" | "expanded" | "hidden" | "sortOrder">>,
) {
  const groups = readTodoSectionGroups();
  const next = groups.map((g) => (g.id === id ? { ...g, ...patch } : g));
  writeTodoSectionGroups(next);
}

export function hideTodoSectionGroup(id: string) {
  updateTodoSectionGroup(id, { hidden: true });
}

export function showTodoSectionGroup(id: string) {
  updateTodoSectionGroup(id, { hidden: false });
}

export function findOrCreateTodoSectionFromPreset(preset: TodoSectionPreset): TodoSectionGroup {
  const groups = readTodoSectionGroups();
  const existing = groups.find(
    (g) => g.title === preset.title && g.emoji === preset.emoji,
  );
  if (existing) return existing;
  return createTodoSectionGroup({
    title: preset.title,
    emoji: preset.emoji,
  });
}

export function ensureTodoSectionGroup(
  input: Partial<TodoSectionPreset> & { id?: string },
): TodoSectionGroup {
  if (input.id) {
    const found = readTodoSectionGroup(input.id);
    if (found) return found;
  }
  const groups = readTodoSectionGroups();
  if (groups.length === 0) {
    return createTodoSectionGroup({
      title: input.title?.trim() || DEFAULT_TODO_SECTION.title,
      emoji: input.emoji || DEFAULT_TODO_SECTION.emoji,
    });
  }
  return groups[0]!;
}

/** Compat : réaffiche toute section masquée ou une section précise. */
export function showTodoSection(sectionId?: string) {
  if (typeof window === "undefined") return;
  if (sectionId) {
    showTodoSectionGroup(sectionId);
    return;
  }
  const groups = readTodoSectionGroups().map((g) =>
    g.hidden ? { ...g, hidden: false } : g,
  );
  writeTodoSectionGroups(groups);
  window.localStorage.removeItem(TODO_SECTION_HIDDEN_KEY);
  dispatchSectionsPref();
}
