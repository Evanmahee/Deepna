export type HabitTrackingMode = "boolean" | "measurable" | "duration";

export type HabitUnitPreset = {
  id: string;
  label: string;
  increment: number;
  decimals: number;
  /** Valeur cible suggérée à la sélection */
  defaultTarget: number;
};

export const HABIT_UNIT_PRESETS: HabitUnitPreset[] = [
  { id: "L", label: "Litre", increment: 0.25, decimals: 1, defaultTarget: 1.5 },
  { id: "ml", label: "Millilitre", increment: 250, decimals: 0, defaultTarget: 2000 },
  { id: "verre", label: "Verre", increment: 1, decimals: 0, defaultTarget: 8 },
  { id: "pas", label: "Pas", increment: 1000, decimals: 0, defaultTarget: 10000 },
  { id: "min", label: "Minute", increment: 5, decimals: 0, defaultTarget: 30 },
  { id: "minutes", label: "Minutes", increment: 1, decimals: 0, defaultTarget: 5 },
  { id: "fois", label: "Fois", increment: 1, decimals: 0, defaultTarget: 1 },
];

export function getUnitPreset(unit: string | null | undefined): HabitUnitPreset | null {
  if (!unit) return null;
  return HABIT_UNIT_PRESETS.find((p) => p.id === unit) ?? null;
}

export function normalizeNumericField(
  value: number | string | null | undefined,
): number | null {
  if (value == null || value === "") return null;
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isMeasurableHabit(habit: {
  tracking_mode?: HabitTrackingMode | null;
  target_value?: number | null;
}): boolean {
  return (
    habit.tracking_mode === "measurable" &&
    (normalizeNumericField(habit.target_value) ?? 0) > 0
  );
}

export function isDurationHabit(habit: {
  tracking_mode?: HabitTrackingMode | null;
  target_value?: number | null;
}): boolean {
  if (habit.tracking_mode === "duration") {
    return (normalizeNumericField(habit.target_value) ?? 5) > 0;
  }
  return false;
}

/** Habitude « une fois par jour » (boolean ou duration), pas mesurable cumulatif. */
export function isOnceHabit(habit: {
  tracking_mode?: HabitTrackingMode | null;
  target_value?: number | null;
}): boolean {
  return !isMeasurableHabit(habit);
}

export type OnceHabitConfig = {
  trackingMode: "boolean" | "duration";
  target: number;
  unit: string;
  incrementStep: number;
  /** Affichage coche simple (ex. 1×/jour) plutôt qu'un compteur. */
  simpleCheck: boolean;
};

export function resolveOnceHabit(
  habit: {
    tracking_mode?: HabitTrackingMode | null;
    target_value?: number | null;
    unit?: string | null;
    increment_step?: number | null;
  },
  durationTemplate?: {
    target_value?: number;
    unit?: string;
    increment_step?: number;
  } | null,
): OnceHabitConfig {
  const isDurationMode =
    habit.tracking_mode === "duration" ||
    (habit.tracking_mode !== "measurable" && durationTemplate != null);

  if (isDurationMode) {
    const target =
      normalizeNumericField(habit.target_value) ??
      durationTemplate?.target_value ??
      5;
    const unit = habit.unit?.trim() || durationTemplate?.unit || "minutes";
    const incrementStep =
      normalizeNumericField(habit.increment_step) ??
      durationTemplate?.increment_step ??
      1;
    return {
      trackingMode: "duration",
      target,
      unit,
      incrementStep,
      simpleCheck: unit === "fois" && target === 1,
    };
  }

  const target = Math.max(1, normalizeNumericField(habit.target_value) ?? 1);
  const unit = habit.unit?.trim() || "fois";
  const incrementStep = normalizeNumericField(habit.increment_step) ?? 1;
  return {
    trackingMode: "boolean",
    target,
    unit,
    incrementStep,
    simpleCheck: target === 1 && unit === "fois",
  };
}

export function onceCardLabel(config: OnceHabitConfig): string {
  if (config.simpleCheck) return "Chaque jour";
  return durationCardLabel(config.target, config.unit);
}

export function onceProgressLabel(
  current: number,
  completed: boolean,
  config: OnceHabitConfig,
): string {
  if (config.simpleCheck) {
    return completed || current >= config.target ? "Fait aujourd'hui" : "À faire";
  }
  return durationProgressLabel(current, config.target, config.unit);
}

export function isQuantifiedHabit(habit: {
  tracking_mode?: HabitTrackingMode | null;
  target_value?: number | null;
}): boolean {
  return isMeasurableHabit(habit) || isDurationHabit(habit);
}

export function formatMeasurableValue(
  value: number,
  unit: string | null | undefined,
): string {
  const preset = getUnitPreset(unit);
  const decimals = preset?.decimals ?? (Number.isInteger(value) ? 0 : 1);
  return value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function formatUnitLabel(unit: string | null | undefined): string {
  const preset = getUnitPreset(unit);
  if (preset) {
    return preset.id === "L" ? "litre" : preset.label.toLowerCase();
  }
  return unit?.toLowerCase() ?? "";
}

export function measurableProgressLabel(
  current: number,
  target: number,
  unit: string | null | undefined,
): string {
  const unitLabel = formatUnitLabel(unit);
  const plural = target > 1 && unitLabel !== "litre" ? "s" : "";
  return `Chaque jour, ${formatMeasurableValue(current, unit)}/${formatMeasurableValue(target, unit)} ${unitLabel}${plural}`;
}

export function durationCardLabel(
  target: number,
  unit: string | null | undefined,
): string {
  const unitLabel = formatUnitLabel(unit);
  const plural = target > 1 && unitLabel !== "litre" ? "s" : "";
  return `Chaque jour · ${formatMeasurableValue(target, unit)} ${unitLabel}${plural}`;
}

export function durationProgressLabel(
  current: number,
  target: number,
  unit: string | null | undefined,
): string {
  const unitLabel = formatUnitLabel(unit);
  const plural = target > 1 && unitLabel !== "litre" ? "s" : "";
  return `${formatMeasurableValue(current, unit)}/${formatMeasurableValue(target, unit)} ${unitLabel}${plural}`;
}

export function measurableRemaining(
  current: number,
  target: number,
): number {
  return Math.max(0, target - current);
}

export function isTargetReached(current: number, target: number): boolean {
  return current >= target;
}

/** Timer intégré : uniquement pour les habitudes « durée », pas les coches simples. */
export function shouldShowHabitTimer(
  habit: {
    duration_minutes?: number | null;
    tracking_mode?: HabitTrackingMode | null;
  },
  onceConfig: OnceHabitConfig,
): boolean {
  if (habit.duration_minutes == null) return false;
  if (onceConfig.simpleCheck) return false;
  if (habit.tracking_mode === "boolean") return false;
  return onceConfig.trackingMode === "duration" || isDurationHabit(habit);
}

export function formatIncrementToast(
  step: number,
  unit: string | null | undefined,
): string {
  const value = formatMeasurableValue(step, unit);
  if (unit === "L") {
    return `${value} L ajouté ✓`;
  }
  const label = formatUnitLabel(unit);
  return `${value} ${label} ajouté ✓`;
}

export function formatQuickAddLabel(
  remaining: number,
  unit: string,
  options?: { simpleCheck?: boolean },
): string {
  if (options?.simpleCheck) {
    return "Valider";
  }
  const formatted = formatMeasurableValue(remaining, unit);
  if (unit === "L") {
    return `+${formatted} L`;
  }
  const label = formatUnitLabel(unit);
  return `+${formatted} ${label}`;
}

export function detailSheetSubtitle(
  value: number,
  completed: boolean,
  habit: {
    tracking_mode?: HabitTrackingMode | null;
    target_value?: number | null;
    unit?: string | null;
  },
  onceConfig: OnceHabitConfig,
  isMeasurable: boolean,
): string {
  if (isMeasurable) {
    const target = normalizeNumericField(habit.target_value) ?? 1;
    const unit = habit.unit ?? "";
    return measurableProgressLabel(value, target, unit);
  }
  return onceProgressLabel(value, completed, onceConfig);
}

export function roundMeasurableValue(value: number, unit: string | null | undefined): number {
  const preset = getUnitPreset(unit);
  const factor = 10 ** (preset?.decimals ?? 2);
  return Math.round(value * factor) / factor;
}
