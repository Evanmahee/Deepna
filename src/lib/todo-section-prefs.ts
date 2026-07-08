import {
  DEFAULT_TODO_SECTION,
  type TodoSectionPreset,
} from "@/lib/todo-section-titles";

export const TODO_SECTION_TITLE_KEY = "deepna-todo-section-title";
export const TODO_SECTION_EMOJI_KEY = "deepna-todo-section-emoji";
export const TODO_SECTION_EXPANDED_KEY = "deepna-todo-section-expanded";
export const TODO_SECTION_HIDDEN_KEY = "deepna-todo-section-hidden";

export type TodoSectionPrefs = TodoSectionPreset & {
  expanded: boolean;
  hidden: boolean;
};

export function readTodoSectionPrefs(): TodoSectionPrefs {
  if (typeof window === "undefined") {
    return { ...DEFAULT_TODO_SECTION, expanded: true, hidden: false };
  }
  const title =
    window.localStorage.getItem(TODO_SECTION_TITLE_KEY)?.trim() ||
    DEFAULT_TODO_SECTION.title;
  const emoji =
    window.localStorage.getItem(TODO_SECTION_EMOJI_KEY)?.trim() ||
    DEFAULT_TODO_SECTION.emoji;
  const expanded =
    window.localStorage.getItem(TODO_SECTION_EXPANDED_KEY) !== "0";
  const hidden = window.localStorage.getItem(TODO_SECTION_HIDDEN_KEY) === "1";
  return { title, emoji, expanded, hidden };
}

export function hideTodoSection(): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TODO_SECTION_HIDDEN_KEY, "1");
  window.dispatchEvent(new Event("deepna-todo-section-pref"));
}

export function showTodoSection(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TODO_SECTION_HIDDEN_KEY);
  window.dispatchEvent(new Event("deepna-todo-section-pref"));
}

export function writeTodoSectionPrefs(
  prefs: Partial<TodoSectionPreset> & { expanded?: boolean },
): void {
  if (typeof window === "undefined") return;
  if (prefs.title != null) {
    window.localStorage.setItem(TODO_SECTION_TITLE_KEY, prefs.title.trim());
  }
  if (prefs.emoji != null) {
    window.localStorage.setItem(TODO_SECTION_EMOJI_KEY, prefs.emoji);
  }
  if (prefs.expanded != null) {
    window.localStorage.setItem(
      TODO_SECTION_EXPANDED_KEY,
      prefs.expanded ? "1" : "0",
    );
  }
  window.dispatchEvent(new Event("deepna-todo-section-pref"));
}
