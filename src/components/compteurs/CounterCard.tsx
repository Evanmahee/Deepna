"use client";

import {
  bestPeriodMs,
  counterFrozenElapsed,
  counterLiveStartIso,
  formatDurationMs,
  relapseCount,
} from "@/lib/quit-counter-utils";
import {
  counterDisplayEmoji,
  counterDisplayLabel,
} from "@/lib/quit-counter-templates";
import { counterColorClasses } from "@/lib/quit-counter-colors";
import type { QuitCounterWithPeriods } from "@/types/quit-counters";
import { LiveCounterDisplay } from "@/components/compteurs/LiveCounterDisplay";

type CounterCardProps = {
  counter: QuitCounterWithPeriods;
  onOpen: () => void;
};

export function CounterCard({ counter, onOpen }: CounterCardProps) {
  const frozen = counterFrozenElapsed(counter, counter.periods);
  const startIso = counterLiveStartIso(counter, counter.periods);
  const record = bestPeriodMs(counter.periods);
  const relapses = relapseCount(counter.periods);
  const colors = counterColorClasses(counter);

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`${colors.card} w-full rounded-2xl px-4 py-4 text-left transition-transform active:scale-[0.99]`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`${colors.emojiRing} flex h-12 w-12 shrink-0 items-center justify-center text-xl`}
          aria-hidden
        >
          {counterDisplayEmoji(counter)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {counterDisplayLabel(counter)}
          </p>
          {counter.is_discrete ? (
            <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">Mode discret</p>
          ) : counter.archived ? (
            <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">En pause</p>
          ) : null}
          <div className="mt-3">
            {frozen ? (
              <LiveCounterDisplay frozen={frozen} />
            ) : startIso ? (
              <LiveCounterDisplay startIso={startIso} />
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted">
            <span>Record {formatDurationMs(record)}</span>
            {relapses > 0 ? <span>{relapses} rechute{relapses > 1 ? "s" : ""}</span> : null}
          </div>
        </div>
      </div>
    </button>
  );
}
