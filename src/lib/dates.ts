/** Date locale (YYYY-MM-DD) en UTC pour alignement avec colonne `date` / `logged_on`. */
export function utcDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function todayUtcString(): string {
  return utcDateString(new Date());
}

/** Valide `YYYY-MM-DD` ; sinon retourne aujourd'hui UTC. */
export function parseLoggedOnParam(raw: string | undefined): string {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return todayUtcString();
  }
  const t = Date.parse(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(t)) {
    return todayUtcString();
  }
  return raw;
}

export function addDaysUtc(isoDay: string, delta: number): string {
  const t = Date.parse(`${isoDay}T12:00:00.000Z`);
  const d = new Date(t + delta * 86400000);
  return utcDateString(d);
}

/** Liste inclusive de jours ISO entre `fromDay` et `toDay`. */
export function daysInRange(fromDay: string, toDay: string): string[] {
  const days: string[] = [];
  let t = Date.parse(`${fromDay}T12:00:00.000Z`);
  const end = Date.parse(`${toDay}T12:00:00.000Z`);
  while (t <= end) {
    days.push(new Date(t).toISOString().slice(0, 10));
    t += 86400000;
  }
  return days;
}

/** Jour calendaire local (YYYY-MM-DD). */
export function localDayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Part de la journée locale écoulée (0–100) pour `logDate` ; passé = 100 %, futur = 0 %. */
export function dayTimeProgressPct(logDate: string, now = new Date()): number {
  const today = localDayKey(now);
  if (logDate < today) {
    return 100;
  }
  if (logDate > today) {
    return 0;
  }
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const elapsed = now.getTime() - start.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  return Math.min(100, Math.max(0, (elapsed / dayMs) * 100));
}
