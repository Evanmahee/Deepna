"use client";

import { useEffect, useState } from "react";
import { elapsedSince, type ElapsedTime } from "@/lib/quit-counter-utils";

const ZERO_ELAPSED: ElapsedTime = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  totalMs: 0,
};

export function useLiveElapsed(startIso: string | undefined): ElapsedTime {
  const [elapsed, setElapsed] = useState<ElapsedTime>(ZERO_ELAPSED);

  useEffect(() => {
    if (!startIso) {
      setElapsed(ZERO_ELAPSED);
      return;
    }
    const tick = () => setElapsed(elapsedSince(startIso));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [startIso]);

  return elapsed;
}

type LiveCounterDisplayProps = {
  startIso?: string;
  frozen?: ElapsedTime;
  size?: "card" | "hero";
};

function ElapsedGrid({
  e,
  hero,
}: {
  e: ElapsedTime;
  hero: boolean;
}) {
  return (
    <div
      className={`grid tabular-nums ${hero ? "grid-cols-4 gap-2" : "grid-cols-4 gap-1"}`}
      role="timer"
      aria-live={hero ? "polite" : "off"}
    >
      {[
        { value: e.days, label: "j" },
        { value: e.hours, label: "h" },
        { value: e.minutes, label: "m" },
        { value: e.seconds, label: "s" },
      ].map(({ value, label }) => (
        <div key={label} className="flex flex-col items-center">
          <span
            className={`font-bold leading-none text-white ${
              hero ? "text-2xl sm:text-3xl" : "text-lg"
            }`}
          >
            {value}
          </span>
          <span className={`mt-0.5 text-muted ${hero ? "text-xs" : "text-[10px]"}`}>{label}</span>
        </div>
      ))}
    </div>
  );
}

export function LiveCounterDisplay({ startIso, frozen, size = "card" }: LiveCounterDisplayProps) {
  const live = useLiveElapsed(frozen ? undefined : startIso);
  const e = frozen ?? live;
  const hero = size === "hero";

  return <ElapsedGrid e={e} hero={hero} />;
}
