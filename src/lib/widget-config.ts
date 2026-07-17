import type {
  WidgetFamily,
  WidgetPrefsConfigs,
  WidgetPrefsPayload,
  WidgetSize,
  WidgetSlotConfig,
  WidgetSlotKey,
  WidgetSourceKind,
} from "@/types/widgets";
import type { HabitLogRow, HabitRowData, TimeBlockRow } from "@/types/today";
import type { QuitCounterRow } from "@/types/quit-counters";

export const WIDGET_SLOT_LABELS: Record<WidgetSlotKey, string> = {
  today_small: "Aujourd'hui — petit",
  today_medium: "Aujourd'hui — moyen",
  today_large: "Aujourd'hui — grand",
  counter_small: "Compteur — petit",
  counter_medium: "Compteur — moyen",
  counter_large: "Compteur — grand",
  focus_small: "Focus",
  mantra_small: "Mantra",
};

export const WIDGET_SLOT_SIZES: Record<WidgetSlotKey, WidgetSize> = {
  today_small: "small",
  today_medium: "medium",
  today_large: "large",
  counter_small: "small",
  counter_medium: "medium",
  counter_large: "large",
  focus_small: "small",
  mantra_small: "small",
};

export const WIDGET_SLOT_FAMILIES: Record<WidgetSlotKey, WidgetFamily> = {
  today_small: "today",
  today_medium: "today",
  today_large: "today",
  counter_small: "counter",
  counter_medium: "counter",
  counter_large: "counter",
  focus_small: "focus",
  mantra_small: "mantra",
};

export function defaultWidgetConfigs(): WidgetPrefsConfigs {
  return {};
}

export function normalizeWidgetConfigs(raw: unknown): WidgetPrefsConfigs {
  if (!raw || typeof raw !== "object") return defaultWidgetConfigs();
  const configs: WidgetPrefsConfigs = {};
  for (const key of Object.keys(WIDGET_SLOT_LABELS) as WidgetSlotKey[]) {
    const entry = (raw as Record<string, unknown>)[key];
    if (!entry || typeof entry !== "object") continue;
    const source_kind = (entry as WidgetSlotConfig).source_kind;
    if (!isWidgetSourceKind(source_kind)) continue;
    configs[key] = {
      source_kind,
      source_id:
        typeof (entry as WidgetSlotConfig).source_id === "string"
          ? (entry as WidgetSlotConfig).source_id
          : null,
    };
  }
  return configs;
}

function isWidgetSourceKind(value: unknown): value is WidgetSourceKind {
  return (
    value === "auto" ||
    value === "habit" ||
    value === "group" ||
    value === "counter" ||
    value === "team_share"
  );
}

export function getSlotConfig(
  prefs: WidgetPrefsPayload,
  slot: WidgetSlotKey,
): WidgetSlotConfig {
  const saved = prefs.configs[slot];
  if (saved) return saved;

  const family = WIDGET_SLOT_FAMILIES[slot];
  if (family === "focus" && prefs.focus_habit_id) {
    return { source_kind: "habit", source_id: prefs.focus_habit_id };
  }
  if (family === "counter" && prefs.counter_widget_id) {
    return { source_kind: "counter", source_id: prefs.counter_widget_id };
  }
  return { source_kind: "auto", source_id: null };
}

export function allowedSourceKinds(slot: WidgetSlotKey): WidgetSourceKind[] {
  const family = WIDGET_SLOT_FAMILIES[slot];
  switch (family) {
    case "today":
      return ["auto", "habit", "group", "team_share"];
    case "counter":
      return ["auto", "counter", "team_share"];
    case "focus":
      return ["auto", "habit", "group", "team_share"];
    case "mantra":
      return ["auto", "habit", "team_share"];
    default:
      return ["auto"];
  }
}

export type TeamShareRow = {
  id: string;
  title: string;
  icon_emoji: string | null;
  share_kind: string;
  habit_id: string | null;
  time_block_id: string | null;
  quit_counter_id: string | null;
  group_name: string;
};

export function filterHabitsForSlot(
  habits: HabitRowData[],
  config: WidgetSlotConfig,
  teamShares: TeamShareRow[],
): HabitRowData[] {
  if (config.source_kind === "habit" && config.source_id) {
    const habit = habits.find((h) => h.id === config.source_id);
    return habit ? [habit] : [];
  }

  if (config.source_kind === "group" && config.source_id) {
    return habits.filter((h) => h.time_block_id === config.source_id);
  }

  if (config.source_kind === "team_share" && config.source_id) {
    const share = teamShares.find((s) => s.id === config.source_id);
    if (!share) return habits;
    if (share.habit_id) {
      const habit = habits.find((h) => h.id === share.habit_id);
      return habit ? [habit] : [];
    }
    if (share.time_block_id) {
      return habits.filter((h) => h.time_block_id === share.time_block_id);
    }
  }

  return habits;
}

export function pickCounterForConfig(
  counters: QuitCounterRow[],
  config: WidgetSlotConfig,
  teamShares: TeamShareRow[],
  legacyId: string | null,
): QuitCounterRow | null {
  const active = counters.filter((c) => !c.archived);
  if (active.length === 0) return null;

  if (config.source_kind === "counter" && config.source_id) {
    return active.find((c) => c.id === config.source_id) ?? null;
  }

  if (config.source_kind === "team_share" && config.source_id) {
    const share = teamShares.find((s) => s.id === config.source_id);
    if (share?.quit_counter_id) {
      return active.find((c) => c.id === share.quit_counter_id) ?? null;
    }
  }

  if (legacyId) {
    const preferred = active.find((c) => c.id === legacyId);
    if (preferred) return preferred;
  }

  return [...active].sort(
    (a, b) =>
      (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
      a.name.localeCompare(b.name, "fr"),
  )[0]!;
}

export function pickFocusHabitForConfig(
  habits: HabitRowData[],
  logsByHabitId: Record<string, HabitLogRow | undefined>,
  config: WidgetSlotConfig,
  teamShares: TeamShareRow[],
  legacyHabitId: string | null,
): HabitRowData | null {
  const scoped = filterHabitsForSlot(habits, config, teamShares);
  const incomplete = scoped.filter((h) => !logsByHabitId[h.id]?.completed);

  if (config.source_kind === "habit" && config.source_id) {
    return incomplete.find((h) => h.id === config.source_id) ?? scoped.find((h) => h.id === config.source_id) ?? null;
  }

  if (legacyHabitId && config.source_kind === "auto") {
    const preferred = incomplete.find((h) => h.id === legacyHabitId);
    if (preferred) return preferred;
  }

  const duration = incomplete.find((h) => h.tracking_mode === "duration");
  if (duration) return duration;

  const deepWork = incomplete.find((h) =>
    /deep\s*work|focus|concentration/i.test(h.name),
  );
  if (deepWork) return deepWork;

  return incomplete[0] ?? scoped[0] ?? null;
}

export function groupLabel(block: TimeBlockRow): string {
  return block.title?.trim() || "Groupe";
}
