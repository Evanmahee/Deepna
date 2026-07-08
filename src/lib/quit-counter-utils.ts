import type { QuitCounterPeriodRow } from "@/types/quit-counters";

export type ElapsedTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
};

export function elapsedFromMs(totalMs: number): ElapsedTime {
  const totalSec = Math.floor(Math.max(0, totalMs) / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, totalMs: Math.max(0, totalMs) };
}

export function elapsedSince(startIso: string, now = Date.now()): ElapsedTime {
  const start = Date.parse(startIso);
  return elapsedFromMs(Math.max(0, now - start));
}

export function formatElapsedCompact(e: ElapsedTime): string {
  if (e.days > 0) {
    return `${e.days}j ${e.hours}h ${e.minutes}m`;
  }
  if (e.hours > 0) {
    return `${e.hours}h ${e.minutes}m ${e.seconds}s`;
  }
  if (e.minutes > 0) {
    return `${e.minutes}m ${e.seconds}s`;
  }
  return `${e.seconds}s`;
}

export function periodDurationMs(period: QuitCounterPeriodRow): number {
  const start = Date.parse(period.started_at);
  const end = period.ended_at ? Date.parse(period.ended_at) : Date.now();
  return Math.max(0, end - start);
}

export function bestPeriodMs(periods: QuitCounterPeriodRow[]): number {
  let best = 0;
  for (const p of periods) {
    best = Math.max(best, periodDurationMs(p));
  }
  return best;
}

export function totalCleanMs(periods: QuitCounterPeriodRow[]): number {
  return periods.reduce((sum, p) => sum + periodDurationMs(p), 0);
}

export function currentPeriod(
  periods: QuitCounterPeriodRow[],
): QuitCounterPeriodRow | undefined {
  return periods.find((p) => !p.ended_at);
}

export function relapseCount(periods: QuitCounterPeriodRow[]): number {
  return periods.filter((p) => p.end_reason === "relapse").length;
}

/** Note de repli si la migration `archive` n'est pas encore appliquée en base. */
export const ARCHIVE_PAUSE_NOTE = "__archive_pause__";

export function isArchivePausePeriod(period: QuitCounterPeriodRow): boolean {
  return (
    period.end_reason === "archive" ||
    (period.end_reason === "manual" && period.note === ARCHIVE_PAUSE_NOTE)
  );
}

export function lastArchivePausePeriod(
  periods: QuitCounterPeriodRow[],
): QuitCounterPeriodRow | undefined {
  return periods
    .filter((p) => isArchivePausePeriod(p) && p.ended_at)
    .sort((a, b) => Date.parse(b.ended_at!) - Date.parse(a.ended_at!))[0];
}

/** ISO de départ pour un compteur actif (null si archivé / en pause). */
export function counterLiveStartIso(
  counter: Pick<QuitCounterRowLite, "archived" | "started_at">,
  periods: QuitCounterPeriodRow[],
): string | null {
  if (counter.archived) return null;
  const active = currentPeriod(periods);
  return active?.started_at ?? counter.started_at;
}

type QuitCounterRowLite = {
  archived: boolean;
  started_at: string;
  updated_at?: string;
};

/** Temps figé affiché quand le compteur est archivé. */
export function counterFrozenElapsed(
  counter: Pick<QuitCounterRowLite, "archived" | "updated_at">,
  periods: QuitCounterPeriodRow[],
): ElapsedTime | null {
  if (!counter.archived) return null;

  const paused = lastArchivePausePeriod(periods);
  if (paused) {
    return elapsedFromMs(periodDurationMs(paused));
  }

  const active = currentPeriod(periods);
  if (active && counter.updated_at) {
    return elapsedFromMs(
      periodDurationMs({ ...active, ended_at: counter.updated_at }),
    );
  }

  return elapsedFromMs(0);
}

/** Période active en premier, puis archivées (plus récentes d'abord). */
export function periodsForHistory(
  periods: QuitCounterPeriodRow[],
): QuitCounterPeriodRow[] {
  const active = periods.filter((p) => !p.ended_at);
  const closed = periods
    .filter((p) => p.ended_at)
    .sort((a, b) => Date.parse(b.ended_at!) - Date.parse(a.ended_at!));
  return [...active, ...closed];
}

export function periodStatusLabel(period: QuitCounterPeriodRow): string {
  if (!period.ended_at) return "En cours";
  if (period.end_reason === "relapse") return "Rechute";
  if (isArchivePausePeriod(period)) return "En pause";
  if (period.end_reason === "manual") return "Arrêt manuel";
  return "Terminée";
}

export function formatPeriodDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatPeriodRange(period: QuitCounterPeriodRow): string {
  const start = formatPeriodDate(period.started_at);
  if (!period.ended_at) return `Depuis le ${start}`;
  return `${start} → ${formatPeriodDate(period.ended_at)}`;
}

export function formatDurationMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  if (days > 0) return `${days} jour${days > 1 ? "s" : ""}`;
  if (hours > 0) return `${hours} h`;
  const minutes = Math.floor((totalSec % 3600) / 60);
  return `${minutes} min`;
}

/** Badge compact type « 17h54m » (écran équipe). */
export function formatElapsedBadge(e: ElapsedTime): string {
  if (e.days > 0) return `${e.days}j ${e.hours}h`;
  if (e.hours > 0) {
    const mins = String(e.minutes).padStart(2, "0");
    return `${e.hours}h${mins}m`;
  }
  if (e.minutes > 0) return `${e.minutes}m ${e.seconds}s`;
  return `${e.seconds}s`;
}

/** Record type « 18 h » pour sous-titre compteur groupe. */
export function formatBestRecordMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  if (days > 0) return `${days}j ${hours}h`;
  if (hours > 0) return `${hours} h`;
  const minutes = Math.floor((totalSec % 3600) / 60);
  return `${minutes} min`;
}
