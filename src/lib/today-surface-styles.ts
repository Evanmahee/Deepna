import type { CSSProperties } from "react";
import {
  habitCardSurfaceStyle,
  habitEmojiRingPastelStyle,
} from "@/lib/habit-color-utils";

/** Dimensions unifiées — page Aujourd'hui (habitudes & groupes). */
export const TODAY_SURFACE = {
  minHeight: "4.75rem",
  radius: "1.375rem",
  iconSize: "2.625rem",
  actionSize: "2.0625rem",
  stackGap: "0.625rem",
  groupRadius: "1.375rem",
  groupMinHeight: "4.75rem",
  groupPaddingY: "1.0625rem",
  groupPaddingX: "1rem",
} as const;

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
