import type { HourlyCheckinRow, HourlyMood } from "@/types/hourly";

export const HOURLY_CHECKIN_SELECT =
  "id, user_id, slot_hour, note, mood, productive, created_at";

type RawHourlyCheckin = {
  id: string;
  user_id: string;
  slot_hour: number | null;
  note: string | null;
  mood: number | null;
  productive?: boolean | null;
  created_at?: string | null;
  logged_at?: string | null;
};

export function normalizeHourlyCheckinRow(
  raw: RawHourlyCheckin,
): HourlyCheckinRow | null {
  const mood = Number(raw.mood);
  const slot_hour = Number(raw.slot_hour);

  if (
    !raw.id ||
    !raw.user_id ||
    Number.isNaN(slot_hour) ||
    Number.isNaN(mood) ||
    ![1, 2, 3].includes(mood)
  ) {
    return null;
  }

  const created_at = raw.created_at ?? raw.logged_at;
  if (!created_at) {
    return null;
  }

  return {
    id: raw.id,
    user_id: raw.user_id,
    slot_hour,
    note: raw.note,
    mood: mood as HourlyMood,
    productive: raw.productive ?? true,
    created_at,
  };
}

/** Construit une ligne fiable côté client après POST (note/humeur du formulaire). */
export function buildHourlyCheckinRowFromSubmit(
  apiRow: Partial<HourlyCheckinRow> & { id: string },
  draft: { note: string; mood: HourlyMood; productive: boolean },
): HourlyCheckinRow {
  return {
    id: apiRow.id,
    user_id: apiRow.user_id ?? "",
    slot_hour: Number.isNaN(Number(apiRow.slot_hour))
      ? currentUtcHour()
      : Number(apiRow.slot_hour),
    mood: draft.mood,
    productive: draft.productive,
    note: draft.note.trim() || null,
    created_at: apiRow.created_at ?? new Date().toISOString(),
  };
}

export function normalizeHourlyCheckinRows(
  rows: RawHourlyCheckin[] | null | undefined,
): HourlyCheckinRow[] {
  return (rows ?? [])
    .map((row) => normalizeHourlyCheckinRow(row))
    .filter((row): row is HourlyCheckinRow => row !== null);
}

export function startOfUtcDayIso(): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Check-in du jour calendaire local (réinitialisation à minuit). */
export function isCheckinOnLocalDay(iso: string, day = new Date()): boolean {
  const when = new Date(iso);
  return (
    when.getFullYear() === day.getFullYear() &&
    when.getMonth() === day.getMonth() &&
    when.getDate() === day.getDate()
  );
}

export function filterTodayCheckins(rows: HourlyCheckinRow[]): HourlyCheckinRow[] {
  return rows.filter((row) => isCheckinOnLocalDay(row.created_at));
}

export type CheckinDaySummary = {
  dayKey: string;
  label: string;
  checkinCount: number;
  averageMood: HourlyMood;
  rows: HourlyCheckinRow[];
};

function localDayKey(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatLocalDayLabel(dayKey: string): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** Regroupe les check-ins par jour calendaire local (du plus récent au plus ancien). */
export function groupCheckinsByLocalDay(
  rows: HourlyCheckinRow[],
): CheckinDaySummary[] {
  const byDay = new Map<string, HourlyCheckinRow[]>();

  for (const row of rows) {
    const key = localDayKey(row.created_at);
    const list = byDay.get(key) ?? [];
    list.push(row);
    byDay.set(key, list);
  }

  return [...byDay.entries()]
    .map(([dayKey, dayRows]) => {
      const sortedRows = [...dayRows].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      const total = sortedRows.reduce((sum, row) => sum + row.mood, 0);
      const averageMood = Math.min(
        3,
        Math.max(1, Math.round(total / sortedRows.length)),
      ) as HourlyMood;

      return {
        dayKey,
        label: formatLocalDayLabel(dayKey),
        checkinCount: sortedRows.length,
        averageMood,
        rows: sortedRows,
      };
    })
    .sort((a, b) => b.dayKey.localeCompare(a.dayKey));
}

export function currentUtcHour(): number {
  return new Date().getUTCHours();
}
