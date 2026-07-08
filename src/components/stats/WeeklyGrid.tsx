import Link from "next/link";
import { addDaysUtc } from "@/lib/dates";
import { dayCompletionRatio, type HabitLite } from "@/lib/habit-stats";
import {
  COMPLETION_TIER_LEGEND,
  completionTier,
  completionTierClass,
} from "@/lib/stats-completion";
import type { HabitLogRow } from "@/types/today";

type WeeklyGridProps = {
  habits: HabitLite[];
  logs: HabitLogRow[];
  endDay: string;
  today: string;
};

const WEEKDAY_LABELS = ["D", "L", "M", "M", "J", "V", "S"] as const;

function weekdayIndex(iso: string): number {
  return new Date(Date.parse(`${iso}T12:00:00.000Z`)).getUTCDay();
}

function lastSevenDays(endDay: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDaysUtc(endDay, i - 6));
}

function pillTone(ratio: number, isFuture: boolean): string {
  if (isFuture) return "stats-week-pill--future";
  return completionTierClass("stats-week-pill", completionTier(ratio));
}

function formatPct(ratio: number): string {
  return `${Math.round(ratio * 100)} %`;
}

export function WeeklyGrid({ habits, logs, endDay, today }: WeeklyGridProps) {
  const days = lastSevenDays(endDay);

  return (
    <section className="stats-section-card">
      <h2 className="stats-section-title mb-4">7 derniers jours</h2>
      {habits.length === 0 ? (
        <p className="text-sm text-white/40">Aucune habitude active.</p>
      ) : (
        <>
          <div className="stats-week-stack">
            <div className="stats-week-markers" aria-hidden>
              {days.map((day) => (
                <div key={`mark-${day}`} className="stats-week-marker-slot">
                  {day === today ? (
                    <span className="stats-week-today-label">Auj.</span>
                  ) : null}
                </div>
              ))}
            </div>
            <div className="stats-week-grid" role="group" aria-label="Activité des 7 derniers jours, aujourd'hui à droite">
              {days.map((day) => {
                const isToday = day === today;
                const isFuture = day > today;
                const ratio = isFuture ? 0 : dayCompletionRatio(logs, habits, day);
                const tone = pillTone(ratio, isFuture);
                const pillClass = `stats-week-pill ${tone}${isToday ? " stats-week-pill--today" : ""}`;
                const ariaLabel = isFuture
                  ? `${WEEKDAY_LABELS[weekdayIndex(day)]}, jour futur`
                  : isToday
                    ? `${WEEKDAY_LABELS[weekdayIndex(day)]}, aujourd'hui, ${formatPct(ratio)} complété`
                    : `Voir le ${WEEKDAY_LABELS[weekdayIndex(day)]}, ${formatPct(ratio)} complété`;

                return (
                  <div key={day} className="stats-week-cell">
                    {isFuture ? (
                      <div
                        className={pillClass}
                        title={undefined}
                        aria-label={ariaLabel}
                      />
                    ) : (
                      <Link
                        href={`/?date=${day}`}
                        scroll={false}
                        className={pillClass}
                        title={formatPct(ratio)}
                        aria-label={ariaLabel}
                      />
                    )}
                    <span
                      className={[
                        "stats-week-label",
                        isToday ? "stats-week-label--today" : "",
                      ].join(" ")}
                    >
                      {WEEKDAY_LABELS[weekdayIndex(day)]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="stats-week-legend" aria-hidden>
            {COMPLETION_TIER_LEGEND.map((item) => (
              <span key={item.label} className="stats-week-legend-item">
                <span
                  className={`stats-week-legend-swatch ${completionTierClass("stats-week-pill", item.tier)}`}
                />
                {item.label}
              </span>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
