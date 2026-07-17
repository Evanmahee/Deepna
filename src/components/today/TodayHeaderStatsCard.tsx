"use client";

import { useEffect, useMemo, useRef } from "react";
import { LiquidMetalSurface } from "@/components/ui/LiquidMetalSurface";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

type TodayHeaderStatsCardProps = {
  selectedDate: string;
  completedCount: number;
  totalCount: number;
};

const RING_R = 26;
const RING_C = 2 * Math.PI * RING_R;
const ANIM_MS = 420;

function weekdayUpper(iso: string): string {
  const d = new Date(`${iso}T12:00:00.000Z`);
  return d
    .toLocaleDateString("fr-FR", { weekday: "long", timeZone: "UTC" })
    .toUpperCase();
}

function dayNumber(iso: string): number {
  return new Date(`${iso}T12:00:00.000Z`).getUTCDate();
}

export function TodayHeaderStatsCard({
  selectedDate,
  completedCount,
  totalCount,
}: TodayHeaderStatsCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prevCompletedRef = useRef(completedCount);

  const exactPct = useMemo(
    () => (totalCount > 0 ? (completedCount / totalCount) * 100 : 0),
    [completedCount, totalCount],
  );
  const animatedPct = useAnimatedNumber(exactPct, ANIM_MS);
  const displayPct = Math.min(100, Math.max(0, animatedPct));
  const rounded = Math.round(displayPct);
  const weekday = weekdayUpper(selectedDate);
  const dayNum = dayNumber(selectedDate);
  const ringDash = (displayPct / 100) * RING_C;
  const ringCap = displayPct > 0 ? ringDash : 3.5;

  useEffect(() => {
    if (completedCount <= prevCompletedRef.current) {
      prevCompletedRef.current = completedCount;
      return;
    }
    prevCompletedRef.current = completedCount;
    const el = cardRef.current;
    if (!el) return;
    el.classList.remove("today-header-stats__card--pulse");
    void el.offsetWidth;
    el.classList.add("today-header-stats__card--pulse");
    const t = window.setTimeout(() => el.classList.remove("today-header-stats__card--pulse"), ANIM_MS);
    return () => window.clearTimeout(t);
  }, [completedCount]);

  return (
    <div className="today-header-stats">
      <div
        ref={cardRef}
        className="today-header-stats__card"
        role="group"
        aria-label={`${weekday}, ${rounded} % complété`}
      >
        <LiquidMetalSurface className="today-header-stats__metal" speed={0.45} />
        <span className="today-header-stats__inner-rim" aria-hidden />
        <div className="today-header-stats__content">
          <div className="today-header-stats__left">
            <p className="today-header-stats__weekday">{weekday}</p>
            <p className="today-header-stats__pct" aria-hidden>
              {rounded}%
            </p>
            <p className="today-header-stats__sub">complété aujourd&apos;hui</p>
          </div>
          <div
            className="today-header-stats__ring-wrap"
            role="progressbar"
            aria-valuenow={rounded}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Jour ${dayNum}, ${rounded} %`}
          >
            <svg className="today-header-stats__ring" viewBox="0 0 64 64" aria-hidden>
              <circle
                className="today-header-stats__ring-track"
                cx="32"
                cy="32"
                r={RING_R}
                fill="none"
              />
              <circle
                className="today-header-stats__ring-progress"
                cx="32"
                cy="32"
                r={RING_R}
                fill="none"
                strokeDasharray={`${ringCap} ${RING_C}`}
                transform="rotate(-90 32 32)"
              />
            </svg>
            <span className="today-header-stats__ring-day">{dayNum}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
