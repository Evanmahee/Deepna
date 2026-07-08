import type { HourlyCheckinRow, HourlyMood } from "@/types/hourly";
import { moodEmoji, moodLabel } from "@/types/hourly";

type CheckinDailySummaryProps = {
  rows: HourlyCheckinRow[];
};

function formatTodayHeading(): string {
  return new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function formatCheckinTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function summarizeMood(rows: HourlyCheckinRow[]): HourlyMood {
  if (rows.length === 0) return 2;
  const total = rows.reduce((sum, row) => sum + row.mood, 0);
  return Math.min(3, Math.max(1, Math.round(total / rows.length))) as HourlyMood;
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

export function CheckinDailySummary({ rows }: CheckinDailySummaryProps) {
  const globalMood = summarizeMood(rows);
  const checkinCount = rows.length;

  return (
    <div className="glass rounded-xl p-4 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Bilan de la journée</h2>
          <p className="mt-0.5 text-xs capitalize text-neutral-500">
            {formatTodayHeading()}
          </p>
        </div>
        {checkinCount > 0 ? (
          <div className="flex shrink-0 items-center gap-2 rounded-full bg-white/5 px-3 py-1.5">
            <span className="text-lg leading-none" aria-hidden>
              {moodEmoji(globalMood)}
            </span>
            <span className="text-xs text-neutral-400">
              {checkinCount} check-in{checkinCount > 1 ? "s" : ""}
            </span>
          </div>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <p className="text-sm leading-relaxed text-neutral-500">
          Ta journée est encore vide. Chaque check-in te rapproche de tes objectifs.
        </p>
      ) : (
        <>
          <p className="mb-3 text-xs text-white/50">
            Humeur globale :{" "}
            <span className="text-neutral-300">{moodLabel(globalMood)}</span>
          </p>
          <ul className="space-y-2">
            {rows.map((row) => (
              <li
                key={row.id}
                className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 ${moodRowClass(row.mood)}`}
              >
                <span className="shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted">
                  {formatCheckinTime(row.created_at)}
                </span>
                <span className="shrink-0 text-base leading-none" title={moodLabel(row.mood)}>
                  {moodEmoji(row.mood)}
                </span>
                <p className="min-w-0 flex-1 text-sm text-neutral-300">
                  {row.note?.trim() || "Check-in sans note"}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
