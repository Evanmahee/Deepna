"use client";

import { useCallback, useRef } from "react";
import { buildDurationRulerTicks, DURATION_DETAIL_RULER_MAX, DURATION_DETAIL_RULER_TICKS } from "@/lib/habit-duration-ui";

type HabitDurationRulerProps = {
  value: number;
  /** Échelle visuelle de la règle (ex. 60 min). */
  scaleMax: number;
  /** Plafond de la valeur sélectionnable (objectif du jour). */
  valueCap?: number;
  step: number;
  disabled?: boolean;
  /** Graduation fixe 0·15·30·45·60 (fiche durée). */
  fixedGraduation?: boolean;
  allowOverTarget?: boolean;
  onChange: (value: number) => void;
};

export function HabitDurationRuler({
  value,
  scaleMax,
  valueCap,
  step,
  disabled,
  fixedGraduation = false,
  allowOverTarget = false,
  onChange,
}: HabitDurationRulerProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const visualMax = fixedGraduation ? DURATION_DETAIL_RULER_MAX : scaleMax;
  const cap = allowOverTarget ? visualMax : (valueCap ?? scaleMax);
  const ticks = fixedGraduation
    ? [...DURATION_DETAIL_RULER_TICKS]
    : buildDurationRulerTicks(scaleMax);
  const pct =
    visualMax > 0 ? Math.min(100, Math.max(0, (value / visualMax) * 100)) : 0;

  const setFromClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track || visualMax <= 0) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const raw = ratio * visualMax;
      const stepped = Math.round(raw / step) * step;
      onChange(Math.min(cap, Math.max(0, stepped)));
    },
    [cap, onChange, step, visualMax],
  );

  return (
    <div className="habit-duration-ruler">
      <div
        ref={trackRef}
        className="habit-duration-ruler-track"
        onPointerDown={(e) => {
          if (disabled) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (disabled || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          setFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }}
      >
        <div className="habit-duration-ruler-rail" aria-hidden />
        <div
          className="habit-duration-ruler-fill"
          style={{ width: `${pct}%` }}
          aria-hidden
        />
        <div className="habit-duration-ruler-ticks" aria-hidden>
          {ticks.map((tick) => (
            <span
              key={tick}
              className="habit-duration-ruler-tick"
              style={{ left: `${visualMax > 0 ? (tick / visualMax) * 100 : 0}%` }}
            />
          ))}
        </div>
        <div
          className="habit-duration-ruler-thumb"
          style={{ left: `${pct}%` }}
          aria-hidden
        />
        <input
          type="range"
          min={0}
          max={visualMax}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Math.min(cap, Number(e.target.value)))}
          className="habit-duration-ruler-input"
          aria-label="Durée"
        />
      </div>
      <div className="habit-duration-ruler-labels" aria-hidden>
        {ticks.map((tick) => (
          <span
            key={tick}
            className="habit-duration-ruler-label"
            style={{ left: `${visualMax > 0 ? (tick / visualMax) * 100 : 0}%` }}
          >
            {tick}
          </span>
        ))}
      </div>
    </div>
  );
}
