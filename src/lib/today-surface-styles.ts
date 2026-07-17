import type { CSSProperties } from "react";
import type { ResolvedColorScheme } from "@/lib/color-scheme-prefs";
import { CLARTE } from "@/lib/clarte-palette";
import {
  habitCardSurfaceStyle,
  habitEmojiRingPastelStyle,
  habitPastelAccentHex,
  hexToRgb01,
  resolveSectionAccentColor,
} from "@/lib/habit-color-utils";
import { resolveVividHabitColor } from "@/lib/habit-colors";
import { getHabitPastelAccent } from "@/lib/habit-pillars";
import { MAX_HABIT_WEBGL_PRIORITY } from "@/lib/liquid-glass-pool";

/** Dimensions unifiées — page Aujourd'hui (pilule glass maquette). */
export const TODAY_SURFACE = {
  minHeight: "4.625rem",
  radius: "9999px",
  iconSize: "3.25rem",
  actionSize: "2.5rem",
  stackGap: "0.75rem",
  groupRadius: "9999px",
  groupMinHeight: "4.625rem",
  groupPaddingY: "1rem",
  groupPaddingX: "1.125rem",
} as const;

/** Classes obligatoires — même enveloppe que HabitRow. */
export const TODAY_HABIT_GLASS_CARD_CLASS =
  "today-surface-card today-surface-card--habit habit-glass-card habit-glass-card--pill relative isolate flex w-full select-none items-center overflow-hidden";

export type TodayLiquidGlassKind = "habit" | "team" | "task";

const { tint: teamTint } = CLARTE.counter.amber;
const indigoTint = CLARTE.habitCategories.find((c) => c.id === "indigo")!.tint;

/** Teintes WebGL fixes — équipes (ambre) et tâches (indigo). */
export const TODAY_LIQUID_TINT_TEAM: [number, number, number] = [
  teamTint.r / 255,
  teamTint.g / 255,
  teamTint.b / 255,
];

export const TODAY_LIQUID_TINT_TASK: [number, number, number] = [
  indigoTint.r / 255,
  indigoTint.g / 255,
  indigoTint.b / 255,
];

export const TODAY_LIQUID_DISTORTION: Record<TodayLiquidGlassKind, number> = {
  habit: 0.5,
  team: 0.6,
  task: 0.5,
};

export function resolveTodayLiquidGlassTint(
  kind: TodayLiquidGlassKind,
  accentHex: string,
): [number, number, number] {
  if (kind === "team") return TODAY_LIQUID_TINT_TEAM;
  if (kind === "task") return TODAY_LIQUID_TINT_TASK;
  return hexToRgb01(accentHex);
}

export function isTodayHabitWebGlEnabled(priority?: number): boolean {
  if (priority == null) return true;
  return priority < MAX_HABIT_WEBGL_PRIORITY;
}

export function buildTodayHabitGlassCardStyle(
  accentHex: string,
  scheme: ResolvedColorScheme,
): CSSProperties {
  const accent = resolveVividHabitColor(accentHex);
  return {
    ...habitCardSurfaceStyle(accent, true, scheme),
    ["--habit-accent" as string]: accent,
    ["--habit-accent-pastel" as string]: habitPastelAccentHex(accent),
  };
}

type LinkedHabitAccent = {
  id: string;
  icon_color?: string | null;
};

/** Teinte d'en-tête équipe / tâche — hérite des habitudes enfants si possible. */
export function resolveTodaySectionAccent(options: {
  sectionId: string;
  accentByHabitId?: Map<string, string>;
  linkedHabitIds?: (string | null | undefined)[];
  linkedHabits?: LinkedHabitAccent[];
  fallbackEntityId?: string;
}): string {
  const {
    sectionId,
    accentByHabitId,
    linkedHabitIds = [],
    linkedHabits = [],
    fallbackEntityId,
  } = options;

  for (const id of linkedHabitIds) {
    if (id && accentByHabitId?.has(id)) {
      return accentByHabitId.get(id)!;
    }
  }

  for (const habit of linkedHabits) {
    if (habit.icon_color) {
      return resolveVividHabitColor(habit.icon_color);
    }
  }

  for (const id of linkedHabitIds) {
    if (id) {
      return getHabitPastelAccent(id);
    }
  }

  if (fallbackEntityId) {
    return getHabitPastelAccent(fallbackEntityId);
  }
  return resolveSectionAccentColor(sectionId);
}

export function todayHabitSurfaceStyle(accentHex: string, pastel: boolean): CSSProperties {
  return habitCardSurfaceStyle(accentHex, pastel);
}

export function todayGroupSurfaceStyle(): CSSProperties {
  return {
    background: "var(--surface-group-card)",
    borderColor: "var(--border-medium)",
    boxShadow: "var(--shadow-soft), inset 0 1px 0 var(--glass-rim-top)",
  };
}

export function todayGroupIconStyle(): CSSProperties {
  return {
    background: "rgba(255, 180, 80, 0.14)",
    borderColor: "rgba(255, 180, 80, 0.28)",
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
  };
}

export { habitEmojiRingPastelStyle };
