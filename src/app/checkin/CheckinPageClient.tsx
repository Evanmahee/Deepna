"use client";

import { useCallback, useMemo, useReducer } from "react";
import { flushSync } from "react-dom";
import { CheckinDailySummary } from "@/components/checkin/CheckinDailySummary";
import { CheckinForm } from "@/components/checkin/CheckinForm";
import { CheckinRecentHistory } from "@/components/checkin/CheckinRecentHistory";
import { PageErrorState } from "@/components/ui/PageErrorState";
import { filterTodayCheckins } from "@/lib/hourly-checkins";
import { formatElapsedSince } from "@/types/hourly";
import type { HourlyCheckinRow } from "@/types/hourly";

type CheckinPageClientProps = {
  rows: HourlyCheckinRow[];
  loadError?: string | null;
  onSubmitTap?: () => void;
};

type CheckinListsAction = { type: "add"; row: HourlyCheckinRow };

function formatLastCheckinTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function sortCheckins(
  rows: HourlyCheckinRow[],
  direction: "asc" | "desc",
): HourlyCheckinRow[] {
  return [...rows].sort((a, b) => {
    const diff =
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    return direction === "asc" ? diff : -diff;
  });
}

function mergeCheckinRow(
  rows: HourlyCheckinRow[],
  row: HourlyCheckinRow,
): HourlyCheckinRow[] {
  return sortCheckins(
    [...rows.filter((item) => item.id !== row.id), row],
    "desc",
  );
}

function checkinRowsReducer(
  rows: HourlyCheckinRow[],
  action: CheckinListsAction,
): HourlyCheckinRow[] {
  return mergeCheckinRow(rows, action.row);
}

export function CheckinPageClient({
  rows: initialRows,
  loadError = null,
  onSubmitTap,
}: CheckinPageClientProps) {
  const [rows, dispatch] = useReducer(checkinRowsReducer, initialRows);

  const sortedRows = useMemo(() => sortCheckins(rows, "desc"), [rows]);
  const todayRows = useMemo(
    () => sortCheckins(filterTodayCheckins(rows), "desc"),
    [rows],
  );

  const handleSuccess = useCallback((row: HourlyCheckinRow) => {
    flushSync(() => {
      dispatch({ type: "add", row });
    });
  }, []);

  const last = sortedRows[0];

  return (
    <>
      {loadError ? (
        <PageErrorState
          message="Tes check-ins n'ont pas pu être chargés. Tu peux quand même en enregistrer un nouveau ci-dessous."
        />
      ) : null}
      {last ? (
        <div className="glass rounded-xl px-4 py-3">
          <p className="text-sm text-neutral-300">
            Dernier check-in{" "}
            <span className="font-medium text-white">
              {formatElapsedSince(last.created_at)}
            </span>
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Enregistré à {formatLastCheckinTime(last.created_at)}
          </p>
        </div>
      ) : null}
      <CheckinForm onSuccess={handleSuccess} onSubmitTap={onSubmitTap} />
      <CheckinDailySummary rows={todayRows} />
      <CheckinRecentHistory rows={sortedRows} />
    </>
  );
}
