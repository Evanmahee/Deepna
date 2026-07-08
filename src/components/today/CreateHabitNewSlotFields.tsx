"use client";

import { Clock, Folder } from "lucide-react";
import { formatSuggestionTimeRange } from "@/lib/time-block-suggestions";
import { glassInputClass, glassInputDarkClass } from "@/lib/glass";

type Props = {
  newLabel: string;
  setNewLabel: (v: string) => void;
  newStart: string;
  setNewStart: (v: string) => void;
  newEnd: string;
  setNewEnd: (v: string) => void;
  variant?: "light" | "dark";
  showRangePreview?: boolean;
};

export function CreateHabitNewSlotFields({
  newLabel,
  setNewLabel,
  newStart,
  setNewStart,
  newEnd,
  setNewEnd,
  variant = "light",
  showRangePreview = false,
}: Props) {
  const isDark = variant === "dark";
  const inputClass = isDark ? glassInputDarkClass : glassInputClass;

  return (
    <div className={`group-slot-fields ${isDark ? "group-slot-fields--dark" : ""}`}>
      <div className="group-slot-field">
        <span className="group-slot-field__label">Nom du groupe</span>
        <div className="group-slot-field__row">
          <span className="group-slot-field__icon" aria-hidden>
            <Folder className="h-4 w-4" strokeWidth={2} />
          </span>
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className={`group-slot-field__input ${inputClass}`}
            placeholder="Matin, Soir, Travail…"
          />
        </div>
      </div>

      <div className="group-slot-field">
        <span className="group-slot-field__label">Horaires</span>
        <div className="group-slot-time-grid">
          <label className="group-slot-time">
            <span className="group-slot-time__label">Début</span>
            <div className="group-slot-time__input-wrap">
              <Clock className="group-slot-time__clock" strokeWidth={2} aria-hidden />
              <input
                type="time"
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className={`group-slot-time__input ${inputClass}`}
              />
            </div>
          </label>
          <span className="group-slot-time__sep" aria-hidden>
            →
          </span>
          <label className="group-slot-time">
            <span className="group-slot-time__label">Fin</span>
            <div className="group-slot-time__input-wrap">
              <Clock className="group-slot-time__clock" strokeWidth={2} aria-hidden />
              <input
                type="time"
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className={`group-slot-time__input ${inputClass}`}
              />
            </div>
          </label>
        </div>
        {showRangePreview ? (
          <p className="group-slot-range-preview tabular-nums">
            {formatSuggestionTimeRange(newStart, newEnd)}
          </p>
        ) : null}
      </div>
    </div>
  );
}
