"use client";

import { useMemo, type MouseEvent } from "react";
import { Wind } from "lucide-react";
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
import {
  counterColorClasses,
  counterIconRingStyle,
  counterIconSymbolColor,
} from "@/lib/quit-counter-colors";
import type { QuitCounterWithPeriods } from "@/types/quit-counters";
import { LiveCounterDisplay } from "@/components/compteurs/LiveCounterDisplay";
import { LiquidGlassButton } from "@/components/ui/apple-tahoe-liquid-glass-button";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { useResolvedColorScheme } from "@/components/ThemeProvider";

type CounterCardProps = {
  counter: QuitCounterWithPeriods;
  onOpen: () => void;
  /** Ouverture 1-tap du parcours envie (sans ouvrir le détail). */
  onUrge?: () => void;
};

export function CounterCard({ counter, onOpen, onUrge }: CounterCardProps) {
  const colorScheme = useResolvedColorScheme();
  const frozen = counterFrozenElapsed(counter, counter.periods);
  const startIso = counterLiveStartIso(counter, counter.periods);
  const record = bestPeriodMs(counter.periods);
  const relapses = relapseCount(counter.periods);
  const colors = counterColorClasses(counter);
  const iconRingStyle = useMemo(
    () => counterIconRingStyle(counter, colorScheme),
    [counter, colorScheme],
  );
  const iconSymbolColor = useMemo(
    () => counterIconSymbolColor(counter, colorScheme),
    [counter, colorScheme],
  );
  const showUrge = !counter.archived && Boolean(onUrge);

  function handleUrge(e: MouseEvent) {
    e.stopPropagation();
    e.preventDefault();
    onUrge?.();
  }

  return (
    <div className="counter-card-wrap">
      <LiquidGlassButton
        layout="card"
        onClick={onOpen}
        className={`${colors.card} liquid-glass-counter-card block active:scale-[0.99]`}
      >
        <div className={`flex items-start gap-3 ${showUrge ? "pr-14" : ""}`}>
          <span
            className={`${colors.emojiRing} counter-icon-badge flex h-12 w-12 shrink-0 items-center justify-center`}
            style={iconRingStyle}
            aria-hidden
          >
            <HabitEmojiDisplay
              emoji={counterDisplayEmoji(counter)}
              size={22}
              className="counter-icon-badge__symbol"
              style={{ color: iconSymbolColor }}
            />
          </span>
          <div className="min-w-0 flex-1">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {counterDisplayLabel(counter)}
              </p>
              {counter.is_discrete ? (
                <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">
                  Mode discret
                </p>
              ) : counter.archived ? (
                <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">
                  En pause
                </p>
              ) : null}
            </div>
            <div className="mt-3">
              {frozen ? (
                <LiveCounterDisplay frozen={frozen} />
              ) : startIso ? (
                <LiveCounterDisplay startIso={startIso} />
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted">
              <span>Record {formatDurationMs(record)}</span>
              {relapses > 0 ? (
                <span>
                  {relapses} rechute{relapses > 1 ? "s" : ""}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </LiquidGlassButton>
      {showUrge ? (
        <button
          type="button"
          onClick={handleUrge}
          className="counter-card-urge-btn"
          aria-label={`Envie — ${counterDisplayLabel(counter)}`}
        >
          <Wind className="h-3.5 w-3.5" strokeWidth={2.4} />
          Envie
        </button>
      ) : null}
    </div>
  );
}
