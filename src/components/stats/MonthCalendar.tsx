"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { todayUtcString } from "@/lib/dates";
import { dayCompletionRatio, type HabitLite } from "@/lib/habit-stats";
import {
  COMPLETION_TIER_LEGEND,
  completionTier,
  completionTierClass,
} from "@/lib/stats-completion";
import type { HabitLogRow } from "@/types/today";

type MonthCalendarProps = {
  logs: HabitLogRow[];
  habits: HabitLite[];
  initialYear: number;
  initialMonth: number;
};

function monthBounds(year: number, month: number) {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const last = new Date(Date.UTC(year, month, 0));
  const end = last.toISOString().slice(0, 10);
  return { start, end };
}

function cellClass(
  ratio: number,
  hasHabits: boolean,
  isFuture: boolean,
): string {
  if (isFuture) return "stats-month-cell--future";
  if (!hasHabits) return "stats-month-cell--empty";
  return completionTierClass("stats-month-cell", completionTier(ratio));
}

export function MonthCalendar({
  logs,
  habits,
  initialYear,
  initialMonth,
}: MonthCalendarProps) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [open, setOpen] = useState(false);
  const today = todayUtcString();

  const monthLogs = useMemo(() => {
    const { start, end } = monthBounds(year, month);
    return logs.filter((l) => l.logged_on >= start && l.logged_on <= end);
  }, [logs, year, month]);

  const first = new Date(Date.UTC(year, month - 1, 1));
  const last = new Date(Date.UTC(year, month, 0));
  const startPad = first.getUTCDay();
  const daysInMonth = last.getUTCDate();
  const cells: { day: number | null; iso: string | null; ratio: number }[] = [];

  for (let i = 0; i < startPad; i++) {
    cells.push({ day: null, iso: null, ratio: 0 });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({
      day: d,
      iso,
      ratio: dayCompletionRatio(monthLogs, habits, iso),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: null, iso: null, ratio: 0 });
  }

  const wdays = ["D", "L", "M", "M", "J", "V", "S"];
  const hasHabits = habits.length > 0;
  const monthLabel = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(
    "fr-FR",
    { month: "long", year: "numeric", timeZone: "UTC" },
  );

  function shiftMonth(delta: number) {
    let m = month + delta;
    let y = year;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    setMonth(m);
    setYear(y);
  }

  return (
    <section className="stats-section-card">
      <div className="stats-month-header">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            shiftMonth(-1);
          }}
          className="stats-month-nav-btn"
          aria-label="Mois précédent"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="stats-month-toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <span className="stats-section-title capitalize">{monthLabel}</span>
          <ChevronDown
            className={[
              "stats-month-toggle-chevron h-4 w-4 shrink-0 text-neutral-500 transition-transform",
              open ? "rotate-180" : "",
            ].join(" ")}
            strokeWidth={2.2}
          />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            shiftMonth(1);
          }}
          className="stats-month-nav-btn"
          aria-label="Mois suivant"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {open ? (
        <div className="stats-month-body">
          <div className="stats-month-wdays">
            {wdays.map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </div>
          <div className="stats-month-grid">
            {cells.map((c, i) =>
              c.day === null ? (
                <div key={`e-${i}`} className="stats-month-cell stats-month-cell--pad" />
              ) : (
                <div
                  key={c.iso}
                  title={`${Math.round(c.ratio * 100)} %`}
                  className={`stats-month-cell ${cellClass(
                    c.ratio,
                    hasHabits,
                    Boolean(c.iso && c.iso > today),
                  )}`}
                >
                  {c.day}
                </div>
              ),
            )}
          </div>
          <div className="stats-week-legend" aria-hidden>
            {COMPLETION_TIER_LEGEND.map((item) => (
              <span key={item.label} className="stats-week-legend-item">
                <span
                  className={`stats-week-legend-swatch ${completionTierClass("stats-week-pill", item.tier)}`}
                />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
