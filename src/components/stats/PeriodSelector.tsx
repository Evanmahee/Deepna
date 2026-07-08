"use client";

import type { StatsPeriod } from "@/lib/stats-period";
import { PERIOD_OPTIONS } from "@/lib/stats-period";

type PeriodSelectorProps = {
  value: StatsPeriod;
  onChange: (p: StatsPeriod) => void;
};

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  return (
    <div className="stats-period-track" role="tablist" aria-label="Période">
      {PERIOD_OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`stats-period-option ${active ? "stats-period-option--active" : ""}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
