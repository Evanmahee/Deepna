"use client";

import { useEffect, useMemo, useState } from "react";
import { dayTimeProgressPct } from "@/lib/dates";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

type TodayHeaderProgressBarProps = {
  selectedDate: string;
};

const ANIM_MS = 420;
const TICK_MS = 30_000;

export function TodayHeaderProgressBar({ selectedDate }: TodayHeaderProgressBarProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  const exactPct = useMemo(
    () => (now ? dayTimeProgressPct(selectedDate, now) : 0),
    [selectedDate, now],
  );
  const animatedPct = useAnimatedNumber(exactPct, ANIM_MS);
  const pct = Math.min(100, Math.max(0, animatedPct));
  const rounded = Math.round(pct);
  const widthPct = Number(pct.toFixed(2));

  return (
    <div className="today-screen-progress">
      <div
        className="today-screen-progress__track"
        role="progressbar"
        aria-valuenow={rounded}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Avancement de la journée : ${rounded} %`}
      >
        <div
          className="today-screen-progress__fill"
          style={{ width: `${widthPct}%` }}
        />
      </div>
    </div>
  );
}
