"use client";

import Link from "next/link";
import { useMemo } from "react";
import { LiquidGlassCanvas } from "@/components/ui/LiquidGlassCanvas";
import { addDaysUtc, todayUtcString } from "@/lib/dates";
import type { DayCompletionStatus } from "@/lib/day-completion";

type DateStripProps = {
  selectedDate: string;
  completionByDay?: Record<string, DayCompletionStatus>;
  /** % d'habitudes complétées pour le jour sélectionné. */
  selectedDayCompletionPct?: number;
};

const DAYS_EACH_SIDE = 3;

function dayLabel(iso: string): string {
  const d = new Date(Date.parse(`${iso}T12:00:00.000Z`));
  return d.toLocaleDateString("fr-FR", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function dayNumber(iso: string): number {
  return new Date(Date.parse(`${iso}T12:00:00.000Z`)).getUTCDate();
}

function dayLabelActive(iso: string): string {
  const label = dayLabel(iso).replace(/\.$/, "");
  return label.slice(0, 3).toUpperCase();
}

function dayLabelInactive(iso: string): string {
  const label = dayLabel(iso).replace(/\s/g, "");
  if (label.endsWith(".")) {
    return label.slice(0, 3).toUpperCase() + ".";
  }
  return `${label.slice(0, 3).toUpperCase()}.`;
}

function inactiveCircleClass(status: DayCompletionStatus): string {
  if (status === "full" || status === "partial") {
    return "date-strip-day-circle--done";
  }
  return "date-strip-day-circle--idle";
}

function InactiveDay({
  iso,
  status,
  isRealToday = false,
}: {
  iso: string;
  status: DayCompletionStatus;
  isRealToday?: boolean;
}) {
  const num = dayNumber(iso);

  return (
    <Link
      href={`/?date=${iso}`}
      scroll={false}
      className={[
        "date-strip-inactive-day",
        isRealToday ? "date-strip-inactive-day--real-today" : "",
      ].join(" ")}
      aria-label={
        isRealToday
          ? `Aujourd'hui, ${dayLabelInactive(iso)} ${num}`
          : `${dayLabelInactive(iso)} ${num}`
      }
    >
      <span className="date-strip-inactive-day__label">{dayLabelInactive(iso)}</span>
      <span className="date-strip-inactive-day__circle-wrap">
        <span
          className={[
            "date-strip-day-circle",
            inactiveCircleClass(status),
            isRealToday ? "date-strip-day-circle--real-today" : "",
          ].join(" ")}
        >
          {num}
        </span>
        {isRealToday ? (
          <span className="date-strip-today-mark" title="Aujourd'hui" aria-hidden />
        ) : null}
      </span>
    </Link>
  );
}

function ActiveDay({
  iso,
  selectedDayCompletionPct,
}: {
  iso: string;
  selectedDayCompletionPct: number;
}) {
  const num = dayNumber(iso);
  const pct = Math.min(100, Math.max(0, selectedDayCompletionPct));
  const rounded = Math.round(pct);

  return (
    <Link
      href={`/?date=${iso}`}
      scroll={false}
      className="date-strip-active-day"
      aria-current="date"
      aria-label={`${dayLabelActive(iso)} ${num}, ${rounded} %`}
    >
      <div className="date-capsule-halo" aria-hidden />
      <div
        className="date-capsule-active"
        role="progressbar"
        aria-valuenow={rounded}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <LiquidGlassCanvas tint={[0.31, 0.27, 0.9]} distortion={0.8} />
        <span className="date-capsule-day-label">{dayLabelActive(iso)}</span>
        <span className="date-capsule-day-num">{num}</span>
        <div className="date-capsule-progress-track" aria-hidden>
          <div className="date-capsule-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="date-capsule-pct-label">{rounded}%</span>
      </div>
    </Link>
  );
}

export function DateStrip({
  selectedDate,
  completionByDay = {},
  selectedDayCompletionPct = 0,
}: DateStripProps) {
  const { before, after } = useMemo(() => {
    const past: string[] = [];
    const future: string[] = [];
    for (let i = -DAYS_EACH_SIDE; i < 0; i++) {
      past.push(addDaysUtc(selectedDate, i));
    }
    for (let i = 1; i <= DAYS_EACH_SIDE; i++) {
      future.push(addDaysUtc(selectedDate, i));
    }
    return { before: past, after: future };
  }, [selectedDate]);

  const todayIso = todayUtcString();

  return (
    <div className="date-strip w-full min-w-0 px-3 pb-1 pt-1">
      <div className="date-strip__row">
        {before.map((iso) => (
          <InactiveDay
            key={iso}
            iso={iso}
            status={completionByDay[iso] ?? "empty"}
            isRealToday={iso === todayIso}
          />
        ))}
        <ActiveDay iso={selectedDate} selectedDayCompletionPct={selectedDayCompletionPct} />
        {after.map((iso) => (
          <InactiveDay
            key={iso}
            iso={iso}
            status={completionByDay[iso] ?? "empty"}
            isRealToday={iso === todayIso}
          />
        ))}
      </div>
    </div>
  );
}
