"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { HabitDurationRuler } from "@/components/today/HabitDurationRuler";
import {
  DURATION_SHORTCUTS_MIN,
  durationLogRulerMax,
  durationUnitShort,
} from "@/lib/habit-duration-ui";
import { formatMeasurableValue, roundMeasurableValue } from "@/lib/habit-measurable";

type HabitDurationInputGridProps = {
  question: string;
  value: number;
  onChange: (value: number) => void;
  unit: string;
  step: number;
  /** Plafond de la valeur (objectif du jour), ignoré si allowOverTarget. */
  valueCap: number;
  /** Autoriser une saisie au-delà de l'objectif (fiche durée du jour). */
  allowOverTarget?: boolean;
  disabled?: boolean;
  accentColor?: string;
  habitColorTint?: (hex: string, alpha: number) => string;
  /** Graduation fixe 0·15·30·45·60 sur 60 min (fiche durée). */
  fixedGraduation?: boolean;
};

function defaultTint(hex: string, alpha: number): string {
  return `color-mix(in srgb, ${hex} ${Math.round(alpha * 100)}%, transparent)`;
}

export function HabitDurationInputGrid({
  question,
  value,
  onChange,
  unit,
  step,
  valueCap,
  allowOverTarget = false,
  disabled = false,
  accentColor = "#5aadff",
  habitColorTint = defaultTint,
  fixedGraduation = true,
}: HabitDurationInputGridProps) {
  const [lastShortcut, setLastShortcut] = useState<number | null>(null);
  const unitShort = durationUnitShort(unit);
  const scaleMax = durationLogRulerMax(valueCap, value);
  const atCap = !allowOverTarget && value >= valueCap;
  const maxValue = allowOverTarget ? Infinity : valueCap;

  function setValue(next: number) {
    onChange(Math.min(maxValue, Math.max(0, next)));
  }

  function adjust(delta: number) {
    const next = roundMeasurableValue(
      Math.min(maxValue, Math.max(0, value + delta * step)),
      unit,
    );
    onChange(next);
  }

  function applyShortcut(minutes: number) {
    setLastShortcut(minutes);
    const next = roundMeasurableValue(
      Math.min(maxValue, value + minutes),
      unit,
    );
    onChange(next);
  }

  return (
    <div className="habit-duration-input-grid grid grid-cols-[1fr_6.75rem] gap-2.5">
      <div className="habit-duration-input-card rounded-2xl border border-white/8 bg-white/[0.04] p-4">
        <p className="habit-duration-input-card__question">{question}</p>

        <div className="habit-duration-input-card__controls">
          <button
            type="button"
            disabled={disabled || value <= 0}
            onClick={() => adjust(-1)}
            className="habit-duration-step-btn"
            aria-label="Diminuer"
          >
            <Minus className="h-4 w-4" strokeWidth={2.25} />
          </button>

          <div className="habit-duration-input-card__value" aria-live="polite">
            <span className="habit-duration-input-card__number tabular-nums">
              {formatMeasurableValue(value, unit)}
            </span>
            <span className="habit-duration-input-card__unit">{unitShort}</span>
          </div>

          <button
            type="button"
            disabled={disabled || atCap}
            onClick={() => adjust(1)}
            className="habit-duration-step-btn"
            aria-label="Augmenter"
          >
            <Plus className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>

        <HabitDurationRuler
          value={value}
          scaleMax={scaleMax}
          valueCap={allowOverTarget ? undefined : valueCap}
          step={step}
          disabled={disabled}
          fixedGraduation={fixedGraduation}
          allowOverTarget={allowOverTarget}
          onChange={setValue}
        />
      </div>

      <div className="habit-duration-shortcuts-card rounded-2xl border border-white/8 bg-white/[0.04] p-3">
        <p className="habit-duration-shortcuts-card__title">Raccourcis</p>
        <div className="habit-duration-shortcuts-card__grid">
          {DURATION_SHORTCUTS_MIN.map((minutes) => {
            const active = lastShortcut === minutes;
            return (
              <button
                key={minutes}
                type="button"
                disabled={disabled || atCap}
                onClick={() => applyShortcut(minutes)}
                className={[
                  "habit-duration-shortcut-btn",
                  active ? "habit-duration-shortcut-btn--active" : "",
                ].join(" ")}
                style={
                  active
                    ? {
                        borderColor: accentColor,
                        boxShadow: `0 0 0 1px ${habitColorTint(accentColor, 0.4)}, 0 0 16px ${habitColorTint(accentColor, 0.28)}`,
                        color: accentColor,
                      }
                    : undefined
                }
              >
                +{minutes} min
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
