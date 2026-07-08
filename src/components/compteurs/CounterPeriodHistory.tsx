"use client";

import { useMemo } from "react";
import { Flame, Timer } from "lucide-react";
import {
  formatDurationMs,
  formatPeriodDate,
  formatPeriodRange,
  isArchivePausePeriod,
  periodDurationMs,
  periodStatusLabel,
  periodsForHistory,
} from "@/lib/quit-counter-utils";
import type { QuitCounterPeriodRow } from "@/types/quit-counters";

type CounterPeriodHistoryProps = {
  periods: QuitCounterPeriodRow[];
};

function periodRowClass(period: QuitCounterPeriodRow): string {
  if (!period.ended_at) {
    return "counter-period-row--active";
  }
  if (period.end_reason === "relapse") {
    return "border-red-500/25 bg-red-500/8";
  }
  if (period.end_reason === "archive" || period.note === "__archive_pause__") {
    return "border-amber-500/20 bg-amber-500/8";
  }
  return "border-white/10 bg-white/5";
}

export function CounterPeriodHistory({ periods }: CounterPeriodHistoryProps) {
  const ordered = useMemo(() => periodsForHistory(periods), [periods]);
  const closedCount = periods.filter((p) => p.ended_at).length;

  return (
    <section className="mt-6">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">Historique</h3>
        <span className="text-xs text-muted">
          {closedCount === 0
            ? "1ère période"
            : `${closedCount} période${closedCount > 1 ? "s" : ""} archivée${closedCount > 1 ? "s" : ""}`}
        </span>
      </div>

      <ul className="space-y-2">
        {ordered.map((period) => {
          const isActive = !period.ended_at;
          const status = periodStatusLabel(period);
          const duration = formatDurationMs(periodDurationMs(period));
          const closedBefore = ordered.filter((p) => p.ended_at);
          const closedRank = closedBefore.findIndex((p) => p.id === period.id);
          const title = isActive
            ? "Période actuelle"
            : closedRank === 0
              ? "Période précédente"
              : formatPeriodDate(period.started_at);

          return (
            <li
              key={period.id}
              className={`rounded-xl border px-3 py-3 ${periodRowClass(period)}`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isActive
                      ? "counter-period-row__icon--active"
                      : period.end_reason === "relapse"
                        ? "bg-red-500/15 text-red-400"
                        : isArchivePausePeriod(period)
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-white/10 text-muted"
                  }`}
                  aria-hidden
                >
                  {period.end_reason === "relapse" ? (
                    <Flame className="h-4 w-4" />
                  ) : (
                    <Timer className="h-4 w-4" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white">{title}</p>
                    <span
                      className={`shrink-0 text-xs font-medium ${
                        isActive
                          ? "counter-period-row__status--active"
                          : period.end_reason === "relapse"
                            ? "text-red-400"
                            : isArchivePausePeriod(period)
                              ? "text-amber-300"
                              : "text-muted"
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-white">
                    {duration}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{formatPeriodRange(period)}</p>

                  {period.note?.trim() ? (
                    <p className="mt-2 rounded-lg border border-white/8 bg-black/20 px-2.5 py-2 text-xs text-neutral-300">
                      {period.note.trim()}
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {ordered.length === 1 && !ordered[0]?.ended_at ? (
        <p className="mt-2 text-center text-xs text-muted">
          Si tu rechutes, tes prochaines périodes apparaîtront ici.
        </p>
      ) : null}
    </section>
  );
}
