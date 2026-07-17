"use client";

import Link from "next/link";
import { useMemo } from "react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { daysInRange } from "@/lib/dates";
import {
  aggregateCompletionRateInRange,
  aggregateCurrentStreak,
  completionRate30d,
  currentStreak,
  dayCompletionRatio,
  habitDayProgressRatio,
  type HabitLite,
} from "@/lib/habit-stats";
import type { HabitLogRow, TimeBlockRow } from "@/types/today";

export type StatsTeamRow = {
  id: string;
  name: string;
  emoji: string;
  habitIds: string[];
};

type StatsTableRow =
  | {
      kind: "team";
      id: string;
      name: string;
      emoji: string;
      habits: HabitLite[];
    }
  | {
      kind: "group";
      id: string;
      name: string;
      emoji: string;
      habits: HabitLite[];
    }
  | {
      kind: "habit";
      habit: HabitLite;
    };

type HabitStatsTableProps = {
  habits: HabitLite[];
  timeBlocks: Pick<TimeBlockRow, "id" | "title" | "icon_emoji" | "sort_order">[];
  teams: StatsTeamRow[];
  logs: HabitLogRow[];
  allLogs: HabitLogRow[];
  fromDay: string;
  toDay: string;
  today: string;
};

const WEEKDAY_LABELS = ["D", "L", "M", "M", "J", "V", "S"] as const;

function weekdayIndex(iso: string): number {
  return new Date(Date.parse(`${iso}T12:00:00.000Z`)).getUTCDay();
}

function dayHeaderLabel(day: string, totalDays: number): string {
  if (totalDays <= 14) return WEEKDAY_LABELS[weekdayIndex(day)];
  const d = new Date(Date.parse(`${day}T12:00:00.000Z`));
  if (totalDays <= 45) return String(d.getUTCDate());
  return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}

function dotState(
  ratio: number,
  isFuture: boolean,
): "future" | "done" | "partial" | "empty" {
  if (isFuture) return "future";
  if (ratio >= 1) return "done";
  if (ratio > 0) return "partial";
  return "empty";
}

function StatsDayDot({
  label,
  day,
  ratio,
  isFuture,
  isToday,
}: {
  label: string;
  day: string;
  ratio: number;
  isFuture: boolean;
  isToday: boolean;
}) {
  const state = dotState(ratio, isFuture);
  const className = [
    "stats-habit-sheet__dot",
    `stats-habit-sheet__dot--${state}`,
    isToday ? "stats-habit-sheet__dot--today" : "",
  ].join(" ");

  const ariaLabel =
    state === "future"
      ? `${label}, jour futur`
      : state === "done"
        ? `${label}, fait le ${day}`
        : state === "partial"
          ? `${label}, partiel le ${day}`
          : `${label}, non fait le ${day}`;

  if (isFuture) {
    return <span className={className} aria-label={ariaLabel} />;
  }

  return (
    <Link
      href={`/?date=${day}`}
      scroll={false}
      className={className}
      aria-label={ariaLabel}
      style={state === "partial" ? { opacity: 0.35 + ratio * 0.65 } : undefined}
    />
  );
}

function resolveHabits(habits: HabitLite[], ids: string[]): HabitLite[] {
  const byId = new Map(habits.map((h) => [h.id, h]));
  return ids.map((id) => byId.get(id)).filter((h): h is HabitLite => h != null);
}

function buildTableRows(
  habits: HabitLite[],
  timeBlocks: Pick<TimeBlockRow, "id" | "title" | "icon_emoji" | "sort_order">[],
  teams: StatsTeamRow[],
): StatsTableRow[] {
  const useTeamsAndGroups = teams.length > 0 || timeBlocks.length > 0;
  if (!useTeamsAndGroups) {
    return [...habits]
      .sort((a, b) => a.name.localeCompare(b.name, "fr"))
      .map((habit) => ({ kind: "habit", habit }));
  }

  const rows: StatsTableRow[] = [];

  for (const team of teams) {
    rows.push({
      kind: "team",
      id: team.id,
      name: team.name,
      emoji: team.emoji,
      habits: resolveHabits(habits, team.habitIds),
    });
  }

  for (const block of timeBlocks) {
    const blockHabits = habits.filter((h) => h.time_block_id === block.id);
    rows.push({
      kind: "group",
      id: block.id,
      name: block.title,
      emoji: block.icon_emoji || "📁",
      habits: blockHabits,
    });
  }

  return rows;
}

function rowMeta(
  row: StatsTableRow,
  logs: HabitLogRow[],
  allLogs: HabitLogRow[],
  fromDay: string,
  toDay: string,
): { streak: number; rate: number; label: string; emoji: string; key: string } {
  if (row.kind === "habit") {
    return {
      key: row.habit.id,
      label: row.habit.name,
      emoji: row.habit.icon_emoji || "•",
      streak: currentStreak(allLogs, row.habit.id, toDay),
      rate: completionRate30d(logs, row.habit.id, fromDay, toDay),
    };
  }

  return {
    key: row.id,
    label: row.name,
    emoji: row.emoji,
    streak: aggregateCurrentStreak(allLogs, row.habits, toDay),
    rate: aggregateCompletionRateInRange(logs, row.habits, fromDay, toDay),
  };
}

function rowHref(row: StatsTableRow): string | null {
  if (row.kind === "group") return `/?group=${encodeURIComponent(row.id)}`;
  if (row.kind === "team") return `/?team=${encodeURIComponent(row.id)}`;
  return null;
}

function StatsRowName({
  label,
  emoji,
  href,
}: {
  label: string;
  emoji: string;
  href: string | null;
}) {
  const content = (
    <>
      <span className="stats-habit-sheet__emoji" aria-hidden>
        <HabitEmojiDisplay emoji={emoji} size={20} />
      </span>
      <span className="stats-habit-sheet__label">{label}</span>
    </>
  );

  if (!href) {
    return <span className="stats-habit-sheet__name">{content}</span>;
  }

  return (
    <Link href={href} scroll className="stats-habit-sheet__name stats-habit-sheet__name-link">
      {content}
    </Link>
  );
}

function rowDayRatio(row: StatsTableRow, logs: HabitLogRow[], day: string): number {
  if (row.kind === "habit") {
    const log = logs.find((l) => l.habit_id === row.habit.id && l.logged_on === day);
    return habitDayProgressRatio(row.habit, log);
  }
  return dayCompletionRatio(logs, row.habits, day);
}

export function HabitStatsTable({
  habits,
  timeBlocks,
  teams,
  logs,
  allLogs,
  fromDay,
  toDay,
  today,
}: HabitStatsTableProps) {
  const days = useMemo(() => daysInRange(fromDay, toDay), [fromDay, toDay]);

  const tableRows = useMemo(
    () => buildTableRows(habits, timeBlocks, teams),
    [habits, timeBlocks, teams],
  );

  const showTeamsAndGroups = teams.length > 0 || timeBlocks.length > 0;
  const sectionTitle = "Compte rendu";
  const nameColLabel = showTeamsAndGroups ? "Équipe / Groupe" : "Habitude";

  const resolvedRows = useMemo(
    () =>
      tableRows.map((row) => ({
        row,
        ...rowMeta(row, logs, allLogs, fromDay, toDay),
      })),
    [tableRows, logs, allLogs, fromDay, toDay],
  );

  return (
    <section className="stats-section-card stats-habit-sheet">
      <h2 className="stats-section-title mb-3">{sectionTitle}</h2>

      {resolvedRows.length === 0 ? (
        <p className="text-sm text-neutral-500">
          {showTeamsAndGroups
            ? "Aucune équipe ni groupe d'habitudes."
            : "Aucune habitude active."}
        </p>
      ) : (
        <div className="stats-habit-sheet__scroll overflow-x-auto">
          <table className="stats-habit-sheet__table">
            <thead>
              <tr>
                <th className="stats-habit-sheet__name-col" scope="col">
                  {nameColLabel}
                </th>
                {days.map((day) => (
                  <th
                    key={day}
                    className={[
                      "stats-habit-sheet__day-col",
                      day === today ? "stats-habit-sheet__day-col--today" : "",
                    ].join(" ")}
                    scope="col"
                  >
                    <span className="stats-habit-sheet__day-label">
                      {dayHeaderLabel(day, days.length)}
                    </span>
                  </th>
                ))}
                <th className="stats-habit-sheet__meta-col" scope="col">
                  Série
                </th>
                <th className="stats-habit-sheet__meta-col" scope="col">
                  %
                </th>
              </tr>
            </thead>
            <tbody>
              {resolvedRows.map(({ row, key, label, emoji, streak, rate }) => (
                <tr key={key}>
                  <th className="stats-habit-sheet__name-col" scope="row">
                    <StatsRowName
                      label={label}
                      emoji={emoji}
                      href={rowHref(row)}
                    />
                  </th>
                  {days.map((day) => {
                    const ratio = rowDayRatio(row, logs, day);
                    const isFuture = day > today;
                    return (
                      <td
                        key={day}
                        className={[
                          "stats-habit-sheet__day-col",
                          day === today ? "stats-habit-sheet__day-col--today" : "",
                        ].join(" ")}
                      >
                        <StatsDayDot
                          label={label}
                          day={day}
                          ratio={ratio}
                          isFuture={isFuture}
                          isToday={day === today}
                        />
                      </td>
                    );
                  })}
                  <td className="stats-habit-sheet__meta-col stats-habit-sheet__meta">
                    {streak}j
                  </td>
                  <td className="stats-habit-sheet__meta-col stats-habit-sheet__meta">
                    {rate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
