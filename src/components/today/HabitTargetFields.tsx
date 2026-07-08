"use client";

import { Target } from "lucide-react";
import {
  HABIT_UNIT_PRESETS,
  formatMeasurableValue,
  getUnitPreset,
} from "@/lib/habit-measurable";
import type { HabitTrackingMode } from "@/types/today";
import { glassInputDarkClass } from "@/lib/glass";

const MINUTE_UNITS = new Set(["minutes", "min"]);

const DURATION_QUICK_ADDS = [
  { label: "+10 min", minutes: 10 },
  { label: "+20 min", minutes: 20 },
  { label: "+30 min", minutes: 30 },
  { label: "+45 min", minutes: 45 },
  { label: "+1 h", minutes: 60 },
] as const;

const DURATION_QUICK_TARGETS = [
  { label: "15 min", minutes: 15 },
  { label: "30 min", minutes: 30 },
  { label: "45 min", minutes: 45 },
  { label: "1 h", minutes: 60 },
  { label: "1 h 30", minutes: 90 },
  { label: "2 h", minutes: 120 },
] as const;

function isMinuteDuration(trackingMode: HabitTrackingMode, unit: string): boolean {
  return trackingMode === "duration" && MINUTE_UNITS.has(unit);
}

type HabitTargetFieldsProps = {
  trackingMode: HabitTrackingMode;
  onTrackingModeChange: (mode: HabitTrackingMode) => void;
  targetValue: number;
  onTargetValueChange: (value: number) => void;
  unit: string;
  onUnitChange: (unit: string) => void;
  incrementStep: number;
  onIncrementStepChange: (step: number) => void;
  compact?: boolean;
  hideTrackingMode?: boolean;
};

export function HabitTargetFields({
  trackingMode,
  onTrackingModeChange,
  targetValue,
  onTargetValueChange,
  unit,
  onUnitChange,
  incrementStep,
  onIncrementStepChange,
  compact = false,
  hideTrackingMode = false,
}: HabitTargetFieldsProps) {
  const preset = getUnitPreset(unit);
  const decimals = preset?.decimals ?? 1;

  function selectUnit(nextUnit: string) {
    const nextPreset = getUnitPreset(nextUnit);
    onUnitChange(nextUnit);
    if (nextPreset) {
      onIncrementStepChange(nextPreset.increment);
      if (trackingMode === "measurable" || trackingMode === "duration") {
        onTargetValueChange(nextPreset.defaultTarget);
      }
    }
  }

  function adjustTarget(delta: number) {
    const step = incrementStep || preset?.increment || 1;
    const next = Math.max(step, targetValue + delta * step);
    onTargetValueChange(Number(next.toFixed(decimals)));
  }

  function addDurationMinutes(minutes: number) {
    const step = incrementStep || preset?.increment || 1;
    const next = Math.max(step, targetValue + minutes);
    onTargetValueChange(Number(next.toFixed(decimals)));
  }

  function setDurationMinutes(minutes: number) {
    onTargetValueChange(minutes);
  }

  return (
    <div className={compact ? "space-y-4" : "space-y-5"}>
      {!hideTrackingMode ? (
      <div>
        {!compact ? (
          <p className="mb-2 px-1 text-xs font-medium uppercase tracking-wide text-neutral-500">
            Type de suivi
          </p>
        ) : null}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onTrackingModeChange("boolean")}
            className={`rounded-xl border px-2 py-3 text-sm font-medium transition-colors ${
              trackingMode === "boolean"
                ? "border-primary/40 bg-primary/20 text-white"
                : "border-white/10 bg-white/5 text-neutral-400 hover:bg-white/10"
            }`}
          >
            Simple ✓
          </button>
          <button
            type="button"
            onClick={() => {
              onTrackingModeChange("measurable");
              if (!unit || unit === "minutes") {
                selectUnit("L");
              }
            }}
            className={`rounded-xl border px-2 py-3 text-sm font-medium transition-colors ${
              trackingMode === "measurable"
                ? "border-primary/40 bg-primary/20 text-white"
                : "border-white/10 bg-white/5 text-neutral-400 hover:bg-white/10"
            }`}
          >
            Mesurable
          </button>
          <button
            type="button"
            onClick={() => {
              onTrackingModeChange("duration");
              selectUnit("minutes");
            }}
            className={`rounded-xl border px-2 py-3 text-sm font-medium transition-colors ${
              trackingMode === "duration"
                ? "border-primary/40 bg-primary/20 text-white"
                : "border-white/10 bg-white/5 text-neutral-400 hover:bg-white/10"
            }`}
          >
            Durée
          </button>
        </div>
      </div>
      ) : null}

      {trackingMode === "measurable" || trackingMode === "duration" ? (
        <>
          <div>
            <label className="mb-2 block px-1 text-xs text-neutral-500">Unité</label>
            <div className="relative">
              <Target
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                strokeWidth={2}
              />
              <select
                value={unit}
                onChange={(e) => selectUnit(e.target.value)}
                className={`${glassInputDarkClass} w-full appearance-none py-3 pl-10 pr-10 text-base`}
              >
                {(trackingMode === "duration"
                  ? HABIT_UNIT_PRESETS.filter((item) =>
                      ["minutes", "min", "fois"].includes(item.id),
                    )
                  : HABIT_UNIT_PRESETS
                ).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <span
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500"
                aria-hidden
              >
                ▾
              </span>
            </div>
          </div>

          <div>
            <p className="mb-2 px-1 text-xs text-neutral-500">
              {trackingMode === "duration" ? "Durée cible" : "Cible quotidienne"}
            </p>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-3">
              <button
                type="button"
                onClick={() => adjustTarget(-1)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-2xl text-white hover:bg-white/10"
                aria-label="Diminuer la cible"
              >
                −
              </button>
              <div className="min-w-0 flex-1 text-center">
                <p className="text-2xl font-semibold tabular-nums text-white">
                  {formatMeasurableValue(targetValue, unit)}
                </p>
                <p className="mt-0.5 text-sm text-neutral-400">{preset?.label ?? unit}</p>
              </div>
              <button
                type="button"
                onClick={() => adjustTarget(1)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-2xl text-white hover:bg-white/10"
                aria-label="Augmenter la cible"
              >
                +
              </button>
            </div>

            {isMinuteDuration(trackingMode, unit) ? (
              <>
                <div className="mt-3">
                  <p className="mb-2 px-1 text-xs text-neutral-500">Ajouter rapidement</p>
                  <div className="flex flex-wrap gap-2">
                    {DURATION_QUICK_ADDS.map(({ label, minutes }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => addDurationMinutes(minutes)}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:bg-white/10 active:scale-[0.98]"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3">
                  <p className="mb-2 px-1 text-xs text-neutral-500">Objectifs courants</p>
                  <div className="flex flex-wrap gap-2">
                    {DURATION_QUICK_TARGETS.map(({ label, minutes }) => {
                      const active = targetValue === minutes;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setDurationMinutes(minutes)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.98] ${
                            active
                              ? "border-primary/40 bg-primary/20 text-white"
                              : "border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : null}
          </div>

          <div>
            <label className="mb-2 block px-1 text-xs text-neutral-500">
              Pas d&apos;incrément
            </label>
            <select
              value={incrementStep}
              onChange={(e) => onIncrementStepChange(Number(e.target.value))}
              className={`${glassInputDarkClass} w-full appearance-none px-3 py-3 text-base`}
            >
              {(preset
                ? [preset.increment, preset.increment * 2, preset.increment * 4].filter(
                    (v, i, arr) => arr.indexOf(v) === i,
                  )
                : [1, 2, 5]
              ).map((step) => (
                <option key={step} value={step}>
                  +{formatMeasurableValue(step, unit)} par tap
                </option>
              ))}
            </select>
          </div>
        </>
      ) : (
        <p className="px-1 text-sm leading-relaxed text-neutral-500">
          Mode simple : coche l&apos;habitude une fois par jour, sans quantité.
        </p>
      )}
    </div>
  );
}
