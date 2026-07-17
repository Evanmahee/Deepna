"use client";

import Link from "next/link";
import { useMemo } from "react";
import { addDaysUtc, todayUtcString } from "@/lib/dates";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import type { DayCompletionStatus } from "@/lib/day-completion";

type DateStripProps = {
  selectedDate: string;
  completionByDay?: Record<string, DayCompletionStatus>;
};

const DAYS_EACH_SIDE = 3;

function dayLabelShort(iso: string): string {
  const d = new Date(Date.parse(`${iso}T12:00:00.000Z`));
  const label = d
    .toLocaleDateString("fr-FR", { weekday: "short", timeZone: "UTC" })
    .replace(/\.$/, "");
  return label.slice(0, 3).toUpperCase();
}

function dayNumber(iso: string): number {
  return new Date(Date.parse(`${iso}T12:00:00.000Z`)).getUTCDate();
}

function DateStripTodayNum({ num }: { num: number }) {
  return (
    <span className="date-strip-day__num date-strip-day__num--today">
      <span className="date-strip-day__today-halo motion-breathe-halo" aria-hidden />
      <span className="date-strip-day__today-ring" aria-hidden />
      <span className="date-strip-day__today-specular" aria-hidden />
      <span className="date-strip-day__num-text">{num}</span>
    </span>
  );
}

function DateStripDay({
  iso,
  isSelected,
  isToday,
}: {
  iso: string;
  isSelected: boolean;
  isToday: boolean;
}) {
  const num = dayNumber(iso);
  const label = dayLabelShort(iso);

  return (
    <Link
      href={`/?date=${iso}`}
      scroll={false}
      className={[
        "date-strip-day motion-press-subtle",
        isToday ? "date-strip-day--today" : "",
        isSelected && !isToday ? "date-strip-day--selected" : "",
      ].join(" ")}
      aria-current={isSelected ? "date" : undefined}
      aria-label={`${label} ${num}`}
      onClick={() => {
        if (!isSelected) {
          triggerMotionHaptic("selection", { key: "date-strip" });
        }
      }}
    >
      <span
        className={[
          "date-strip-day__label",
          isToday ? "date-strip-day__label--today" : "",
          isSelected && !isToday ? "date-strip-day__label--selected" : "",
        ].join(" ")}
      >
        {label}
      </span>
      {isToday ? (
        <DateStripTodayNum num={num} />
      ) : (
        <span
          className={[
            "date-strip-day__num",
            isSelected ? "date-strip-day__num--selected" : "date-strip-day__num--idle",
          ].join(" ")}
        >
          <span className="date-strip-day__num-text">{num}</span>
        </span>
      )}
    </Link>
  );
}

export function DateStrip({ selectedDate, completionByDay }: DateStripProps) {
  const today = todayUtcString();
  const days = useMemo(() => {
    const center = selectedDate;
    return Array.from({ length: DAYS_EACH_SIDE * 2 + 1 }, (_, i) =>
      addDaysUtc(center, i - DAYS_EACH_SIDE),
    );
  }, [selectedDate]);

  return (
    <nav className="date-strip w-full min-w-0" aria-label="Jours de la semaine">
      <div className="date-strip__row">
        {days.map((iso) => (
          <DateStripDay
            key={iso}
            iso={iso}
            isSelected={iso === selectedDate}
            isToday={iso === today}
          />
        ))}
      </div>
    </nav>
  );
}
