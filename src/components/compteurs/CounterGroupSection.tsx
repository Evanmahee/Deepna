"use client";

import { useState } from "react";
import { TodaySectionLabel } from "@/components/today/TodaySectionLabel";
import { CounterCard } from "@/components/compteurs/CounterCard";
import type { QuitCounterWithPeriods } from "@/types/quit-counters";

type CounterGroupSectionProps = {
  section: string;
  emoji: string;
  counters: QuitCounterWithPeriods[];
  onOpenCounter: (id: string) => void;
  onUrgeCounter?: (id: string) => void;
  defaultOpen?: boolean;
};

export function CounterGroupSection({
  section,
  emoji,
  counters,
  onOpenCounter,
  onUrgeCounter,
  defaultOpen = true,
}: CounterGroupSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const subtitle = `${counters.length} compteur${counters.length > 1 ? "s" : ""}`;

  return (
    <section className="today-block-section">
      <TodaySectionLabel
        title={`${emoji} ${section}`}
        timeRange={subtitle}
        open={open}
        onClick={() => setOpen((value) => !value)}
      />
      {open ? (
        <div className="today-habit-stack">
          {counters.map((counter) => (
            <CounterCard
              key={counter.id}
              counter={counter}
              onOpen={() => onOpenCounter(counter.id)}
              onUrge={
                onUrgeCounter && !counter.archived
                  ? () => onUrgeCounter(counter.id)
                  : undefined
              }
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
