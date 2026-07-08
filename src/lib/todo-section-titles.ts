export type TodoSectionPreset = {
  emoji: string;
  title: string;
};

export const TODO_SECTION_PRESETS: readonly TodoSectionPreset[] = [
  { emoji: "✅", title: "À faire" },
  { emoji: "📋", title: "J'ai à faire" },
  { emoji: "📝", title: "Tâches" },
  { emoji: "🎯", title: "Mission" },
  { emoji: "📌", title: "Priorités" },
  { emoji: "🗓️", title: "Cette semaine" },
  { emoji: "🏛️", title: "Administratif" },
  { emoji: "💼", title: "Travail" },
  { emoji: "🏠", title: "Maison" },
] as const;

/** Suggestions visibles par défaut dans les réglages de section. */
export const TODO_SECTION_QUICK_PRESETS = TODO_SECTION_PRESETS.slice(0, 4);

export const TODO_SECTION_EMOJI_OPTIONS = [
  "✅",
  "📋",
  "📝",
  "🎯",
  "⚡",
  "📌",
  "🗓️",
  "🏛️",
  "💼",
  "🏠",
  "✨",
  "🛒",
] as const;

/** Emojis visibles par défaut (le reste via « + »). */
export const TODO_SECTION_EMOJI_QUICK = TODO_SECTION_EMOJI_OPTIONS.slice(0, 6);

export const DEFAULT_TODO_SECTION: TodoSectionPreset = {
  emoji: "✅",
  title: "À faire",
};

export function todoSectionSubtitle(done: number, total: number): string {
  if (total === 0) {
    return "0 tâche · liste à cocher";
  }
  const taskLabel = `${total} tâche${total > 1 ? "s" : ""}`;
  const doneLabel = `${done} terminée${done > 1 ? "s" : ""}`;
  return `${taskLabel} · ${doneLabel}`;
}
