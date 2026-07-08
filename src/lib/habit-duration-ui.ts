import {
  isDurationHabit,
  normalizeNumericField,
  type HabitTrackingMode,
  type OnceHabitConfig,
} from "@/lib/habit-measurable";

export const DURATION_SHORTCUTS_MIN = [5, 10, 15, 30] as const;

/** Échelle fixe de la règle sur la fiche durée (maquette). */
export const DURATION_DETAIL_RULER_MAX = 60;
export const DURATION_DETAIL_RULER_TICKS = [0, 15, 30, 45, 60] as const;

export function isTimeBasedDetailHabit(
  habit: {
    tracking_mode?: HabitTrackingMode | null;
    unit?: string | null;
    target_value?: number | null;
  },
  onceConfig: OnceHabitConfig,
): boolean {
  if (onceConfig.simpleCheck) return false;
  if (isDurationHabit(habit) || onceConfig.trackingMode === "duration") return true;
  const unit = (habit.unit ?? onceConfig.unit ?? "").toLowerCase();
  const target =
    normalizeNumericField(habit.target_value) ?? onceConfig.target ?? 0;
  return (unit === "min" || unit === "minutes") && target > 1;
}

export function durationUnitShort(unit: string | null | undefined): string {
  const u = (unit ?? "minutes").toLowerCase();
  if (u === "minutes" || u === "minute" || u === "min") return "min";
  return u;
}

export function formatDurationAmount(
  value: number,
  unit: string | null | undefined,
): string {
  const short = durationUnitShort(unit);
  return `${value} ${short}`;
}

export function durationInputQuestion(habitName: string): string {
  const name = habitName.toLowerCase();
  if (name.includes("lir")) return "Combien as-tu lu ?";
  if (name.includes("médit") || name.includes("medit")) return "Combien as-tu médité ?";
  if (name.includes("écri") || name.includes("ecri")) return "Combien as-tu écrit ?";
  if (name.includes("cour") || name.includes("marche") || name.includes("sport")) {
    return "Combien as-tu bougé ?";
  }
  if (name.includes("étud") || name.includes("etud")) return "Combien as-tu étudié ?";
  return "Combien de temps ?";
}

export function durationSaveLabel(value: number, unit: string | null | undefined): string {
  const short = durationUnitShort(unit);
  if (short === "min") {
    return `Enregistrer ${value} minute${value > 1 ? "s" : ""}`;
  }
  return `Enregistrer ${value} ${short}`;
}

export function durationFinishSubtext(
  target: number,
  unit: string | null | undefined,
): string {
  const short = durationUnitShort(unit);
  return `Marquer ${target} ${short} d'un coup`;
}

export function buildDurationRulerTicks(rulerMax: number): number[] {
  if (rulerMax <= 0) return [0];
  if (rulerMax <= 60) return [0, 15, 30, 45, 60];
  if (rulerMax <= 90) return [0, 30, 60, 90];
  if (rulerMax <= 120) return [0, 30, 60, 90, 120];
  const step = rulerMax <= 180 ? 30 : 60;
  const ticks = [0];
  for (let tick = step; tick < rulerMax; tick += step) {
    ticks.push(tick);
  }
  ticks.push(rulerMax);
  return [...new Set(ticks)].sort((a, b) => a - b);
}

export function durationLogRulerMax(_target: number, _value = 0): number {
  return DURATION_DETAIL_RULER_MAX;
}

export function durationTargetRulerMax(value: number): number {
  const steps = [60, 90, 120, 180, 240, 300];
  for (const max of steps) {
    if (value <= max) return max;
  }
  return Math.ceil(value / 60) * 60;
}

/** Pourcentage affiché sur la fiche durée (peut dépasser 100 %). */
export function durationDisplayProgressPct(value: number, target: number): number {
  if (target <= 0) return 0;
  return (value / target) * 100;
}

/** Largeur de la barre de progression (plafonnée à 100 % même si le % affiché est plus haut). */
export function durationProgressBarWidthPct(displayPct: number): number {
  return Math.min(100, Math.max(0, displayPct));
}

export function durationTargetQuestion(habitName?: string): string {
  if (habitName?.trim()) {
    return durationInputQuestion(habitName.trim());
  }
  return "Quelle durée veux-tu viser ?";
}
