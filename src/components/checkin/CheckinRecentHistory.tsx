"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { groupCheckinsByLocalDay } from "@/lib/hourly-checkins";
import type { HourlyCheckinRow, HourlyMood } from "@/types/hourly";
import { moodEmoji, moodLabel } from "@/types/hourly";

type CheckinRecentHistoryProps = {
  rows: HourlyCheckinRow[];
};

function formatCheckinTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function moodDayClass(mood: number): string {
  if (mood === 1) {
    return "border-primary/25 bg-primary/5";
  }
  if (mood === 3) {
    return "border-emerald-500/30 bg-emerald-500/5";

  }
  return "border-white/15 bg-white/[0.03]";
}

function moodRowClass(mood: HourlyMood): string {
  if (mood === 1) {
    return "border-primary/25 bg-primary/5";
  }
  if (mood === 3) {
    return "border-emerald-500/30 bg-emerald-500/5";
  }
  return "border-white/15 bg-white/[0.03]";
}

export function CheckinRecentHistory({ rows }: CheckinRecentHistoryProps) {
  const [openDayKey, setOpenDayKey] = useState<string | null>(null);
  const days = useMemo(() => groupCheckinsByLocalDay(rows), [rows]);

  function toggleDay(dayKey: string) {
    setOpenDayKey((prev) => (prev === dayKey ? null : dayKey));
  }

  return (
    <div className="glass rounded-xl p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-white">Historique</h2>
      <ul className="space-y-2">
        {days.length === 0 ? (
          <li className="text-sm text-neutral-500">Aucun check-in enregistré.</li>
        ) : (
          days.map((day) => {
            const isOpen = openDayKey === day.dayKey;

            return (
              <li
                key={day.dayKey}
                className={`overflow-hidden rounded-xl border transition-colors ${moodDayClass(day.averageMood)}`}
              >
                <button
                  type="button"
                  onClick={() => toggleDay(day.dayKey)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-start gap-2 px-3 py-2.5 text-left transition-colors hover:bg-white/5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="min-w-0 capitalize text-sm font-medium text-white">
                        {day.label}
                      </p>
                      <span
                        className="shrink-0 text-lg leading-none"
                        title={moodLabel(day.averageMood)}
                      >
                        {moodEmoji(day.averageMood)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-400">
                      {day.checkinCount} check-in{day.checkinCount > 1 ? "s" : ""} ·{" "}
                      Humeur : {moodLabel(day.averageMood)}
                    </p>
                  </div>
                  <ChevronDown
                    className={`mt-0.5 h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>

                {isOpen ? (
                  <ul className="space-y-2 border-t border-white/10 px-3 pb-3 pt-2">
                    {day.rows.map((row) => (
                      <li
                        key={row.id}
                        className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 ${moodRowClass(row.mood)}`}
                      >
                        <span className="shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted">
                          {formatCheckinTime(row.created_at)}
                        </span>
                        <span
                          className="shrink-0 text-base leading-none"
                          title={moodLabel(row.mood)}
                        >
                          {moodEmoji(row.mood)}
                        </span>
                        <p className="min-w-0 flex-1 text-sm text-neutral-300">
                          {row.note?.trim() || "Check-in sans note"}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
