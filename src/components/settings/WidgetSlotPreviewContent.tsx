"use client";

import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import {
  elapsedFromMs,
  formatBestRecordMs,
  formatElapsedBadge,
} from "@/lib/quit-counter-utils";
import { WIDGET_SLOT_SIZES } from "@/lib/widget-config";
import type { WidgetSlotKey, WidgetSlotPreview } from "@/types/widgets";

function HabitEmoji({ emoji }: { emoji: string }) {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/80">
      <HabitEmojiDisplay emoji={emoji} size={14} />
    </span>
  );
}

const FRAME_CLASS: Record<string, string> = {
  small: "h-40 w-40 p-3",
  medium: "min-h-[7.5rem] w-full max-w-[20rem] p-3.5",
  large: "min-h-[12rem] w-full max-w-[20rem] p-3.5",
};

export function WidgetSlotPreviewContent({
  slot,
  preview,
  framed = false,
}: {
  slot: WidgetSlotKey;
  preview: WidgetSlotPreview;
  framed?: boolean;
}) {
  const size = WIDGET_SLOT_SIZES[slot];

  const body = (() => {
    if (preview.today) {
      const today = preview.today;
      if (slot === "today_small") {
        return (
          <div className="flex w-full items-center gap-3">
            <div
              className="relative grid h-[3.25rem] w-[3.25rem] shrink-0 place-items-center rounded-full"
              style={{
                background: `conic-gradient(#5b8def ${today.progress_pct}%, rgba(210,218,232,0.45) 0)`,
              }}
            >
              <span className="absolute inset-[0.35rem] rounded-full bg-white/95" />
              <span className="relative z-10 text-xs font-bold text-neutral-900">
                {today.progress_pct}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-neutral-900">Aujourd&apos;hui</p>
              <p className="text-xs text-neutral-500">{today.remaining_count} restantes</p>
            </div>
          </div>
        );
      }
      if (slot === "today_medium") {
        return (
          <div className="w-full">
            <div className="mb-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-700">
              <span>
                <strong>{today.progress_pct}%</strong> du jour
              </span>
              <span>{today.remaining_count} restantes</span>
            </div>
            {today.next_habit ? (
              <div className="flex items-center gap-2 rounded-xl border border-neutral-200/60 bg-white/70 px-2.5 py-2">
                <HabitEmoji emoji={today.next_habit.emoji} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900">
                    {today.next_habit.name}
                  </p>
                  {today.next_habit.subtitle ? (
                    <p className="truncate text-xs text-neutral-500">
                      {today.next_habit.subtitle}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 text-xs font-semibold text-blue-600">Valider</span>
              </div>
            ) : (
              <p className="text-sm text-neutral-500">Journée terminée</p>
            )}
          </div>
        );
      }
      return (
        <div className="w-full">
          <p className="mb-2 text-xs font-semibold text-neutral-500">
            {today.completed_count}/{today.total_count} validées
          </p>
          <div className="flex flex-col gap-2">
            {today.priority_habits.map((habit) => (
              <div key={habit.id} className="flex items-center gap-2 text-sm text-neutral-900">
                <HabitEmoji emoji={habit.emoji} />
                <span className="min-w-0 flex-1 truncate">{habit.name}</span>
                <span className="shrink-0 text-xs text-neutral-500">
                  {habit.completed ? "✓" : habit.subtitle ?? "À faire"}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (preview.counter) {
      const counter = preview.counter;
      const elapsed = formatElapsedBadge(elapsedFromMs(counter.elapsed_seconds * 1000));
      const record = formatBestRecordMs(counter.record_seconds * 1000);
      return (
        <div className="w-full text-neutral-900">
          <div className="flex items-center gap-2">
            <HabitEmoji emoji={counter.emoji} />
            <span className="truncate text-sm font-semibold">{counter.name}</span>
          </div>
          <p className="mt-1 text-lg font-bold tabular-nums">{elapsed}</p>
          <p className="text-xs text-neutral-500">Record : {record}</p>
          {size !== "small" ? (
            <span className="mt-2 inline-flex rounded-full bg-red-100 px-2.5 py-1 text-[0.6875rem] font-semibold text-red-800">
              J&apos;ai rechuté
            </span>
          ) : null}
        </div>
      );
    }

    if (preview.focus) {
      return (
        <div className="w-full text-center text-neutral-900">
          <p className="text-sm font-bold">{preview.focus.habit.name}</p>
          <p className="mt-1 text-xs text-neutral-500">{preview.focus.remaining_label}</p>
        </div>
      );
    }

    if (preview.mantra) {
      return (
        <div className="flex w-full flex-col justify-center rounded-xl bg-gradient-to-br from-slate-100/80 to-white/60 px-3 py-2">
          <p className="text-xs font-medium leading-relaxed text-neutral-800">
            &ldquo;{preview.mantra.text}&rdquo;
          </p>
          {preview.mantra.source ? (
            <p className="mt-1 text-[0.6875rem] text-neutral-500">{preview.mantra.source}</p>
          ) : null}
        </div>
      );
    }

    return <p className="text-sm text-neutral-500">Aucune donnée</p>;
  })();

  if (!framed) return body;

  return (
    <div
      className={`flex shrink-0 flex-col items-stretch justify-center rounded-2xl border border-neutral-200/70 bg-gradient-to-br from-white to-slate-50 shadow-sm ${FRAME_CLASS[size]}`}
    >
      {body}
    </div>
  );
}
