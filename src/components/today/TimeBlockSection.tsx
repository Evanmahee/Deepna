"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { authedFetch, parseApiError } from "@/lib/ensure-server-session";
import { useToast } from "@/components/ui/ToastProvider";
import type { HabitLogRow, HabitRowData, TimeBlockRow } from "@/types/today";
import { HabitRow } from "@/components/today/HabitRow";
import { TodaySectionLabel } from "@/components/today/TodaySectionLabel";
import { useLongPress } from "@/lib/use-long-press";
import { applyHabitSortAndFilters } from "@/lib/sort-habits-display";
import { useHabitSortPrefs } from "@/lib/use-habit-sort-prefs";

export type EditGroupContext =
  | { type: "block"; block: TimeBlockRow }
  | { type: "unassigned"; habitIds: string[] };

type TimeBlockSectionProps = {
  block: TimeBlockRow | null;
  habits: HabitRowData[];
  logsByHabitId: Record<string, HabitLogRow | undefined>;
  streakByHabitId: Record<string, number>;
  logDate: string;
  onHabitCompletedChange: (habitId: string, completed: boolean) => void;
  onHabitLogChange?: (habitId: string, value: number, completed: boolean) => void;
  onEditGroup?: (context: EditGroupContext) => void;
  onAddHabitToGroup?: (blockId: string) => void;
  defaultOpen?: boolean;
  focus?: boolean;
  unassignedLabel?: string;
  accentByHabitId?: Map<string, string>;
};

function formatBlockTime(iso: string): string {
  const timeOnly = iso.match(/^(\d{1,2}):(\d{2})(?::\d{2})?/);
  if (timeOnly && !iso.includes("T")) {
    return `${timeOnly[1].padStart(2, "0")}:${timeOnly[2]}`;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso.slice(0, 5);
  }
  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export function TimeBlockSection({
  block,
  habits,
  logsByHabitId,
  streakByHabitId,
  logDate,
  onHabitCompletedChange,
  onHabitLogChange,
  onEditGroup,
  onAddHabitToGroup,
  defaultOpen = true,
  focus = false,
  unassignedLabel,
  accentByHabitId,
}: TimeBlockSectionProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const sortPrefs = useHabitSortPrefs();
  const sectionRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(defaultOpen || focus);
  const [localOrderIds, setLocalOrderIds] = useState<string[] | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const orderedHabits = useMemo(() => {
    if (!localOrderIds) return habits;
    const byId = new Map(habits.map((h) => [h.id, h]));
    const ordered = localOrderIds
      .map((id) => byId.get(id))
      .filter((h): h is HabitRowData => h != null);
    if (ordered.length !== habits.length) return habits;
    return ordered;
  }, [habits, localOrderIds]);

  const persistOrder = useCallback(
    async (next: HabitRowData[], previousIds: string[]) => {
      try {
        const res = await authedFetch("/api/habits/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            groups: [
              {
                time_block_id: block?.id ?? null,
                habit_ids: next.map((h) => h.id),
              },
            ],
          }),
        });
        if (!res.ok) {
          throw new Error(await parseApiError(res, "Impossible de réorganiser"));
        }
        router.refresh();
      } catch (e) {
        setLocalOrderIds(previousIds);
        showToast(
          e instanceof Error ? e.message : "Impossible de réorganiser",
          { type: "error" },
        );
      }
    },
    [block?.id, router, showToast],
  );

  const isHabitCompleted = useCallback(
    (habitId: string) => Boolean(logsByHabitId[habitId]?.completed),
    [logsByHabitId],
  );

  const title = block
    ? `${block.icon_emoji ? `${block.icon_emoji} ` : ""}${block.title}`
    : (unassignedLabel ?? "Sans créneau");
  const timeRange = block
    ? `${formatBlockTime(block.starts_at)} – ${formatBlockTime(block.ends_at)}`
    : null;

  const canEdit = Boolean(onEditGroup);
  const canAddHabit = Boolean(block && onAddHabitToGroup);

  const openEdit = useCallback(() => {
    if (!onEditGroup) return;
    if (block) {
      onEditGroup({ type: "block", block });
      return;
    }
    if (habits.length === 0) return;
    onEditGroup({ type: "unassigned", habitIds: habits.map((h) => h.id) });
  }, [block, habits, onEditGroup]);

  const { longPressProps, didLongPress, resetLongPress } = useLongPress({
    onLongPress: openEdit,
    delay: 500,
  });

  const sortedHabits = useMemo(
    () => applyHabitSortAndFilters(orderedHabits, logsByHabitId, logDate, sortPrefs),
    [orderedHabits, logsByHabitId, logDate, sortPrefs],
  );

  const allHabitsDone =
    habits.length > 0 && habits.every((h) => Boolean(logsByHabitId[h.id]?.completed));

  useEffect(() => {
    if (focus || !sortPrefs.closeCompletedGroups || !allHabitsDone) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- replie le groupe quand tout est fini
    setOpen(false);
  }, [focus, sortPrefs.closeCompletedGroups, allHabitsDone]);

  useEffect(() => {
    if (!focus) return;
    setOpen(true);
    const el = sectionRef.current;
    if (!el) return;
    const timer = window.setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focus]);

  if (!block && habits.length === 0) {
    return null;
  }

  function handleDrop(targetId: string, sourceId: string) {
    if (targetId === sourceId) return;
    const ids = sortedHabits.map((h) => h.id);
    const from = ids.indexOf(sourceId);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0) return;
    const previousIds = ids;
    const next = [...sortedHabits];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setLocalOrderIds(next.map((h) => h.id));
    void persistOrder(next, previousIds);
  }

  const detailsKey = `${block?.id ?? "unassigned"}-${defaultOpen}`;

  return (
    <section
      ref={sectionRef}
      key={detailsKey}
      id={block ? `today-group-${block.id}` : undefined}
      className="today-block-section"
    >
      <div
        className={[
          "today-block-panel",
          open ? "today-block-panel--open" : "today-block-panel--collapsed",
        ].join(" ")}
      >
        <TodaySectionLabel
          title={title}
          timeRange={timeRange}
          open={open}
          onClick={() => {
            if (didLongPress()) {
              resetLongPress();
              return;
            }
            triggerMotionHaptic("light", { key: "today-accordion" });
            setOpen((v) => !v);
          }}
          onLongPressProps={canEdit ? longPressProps : undefined}
        />

        <div
          className={[
            "motion-accordion-content",
            open ? "motion-accordion-content--open" : "",
          ].join(" ")}
          aria-hidden={!open}
        >
          <div className="motion-accordion-content__inner today-habit-stack motion-stagger">
            {sortedHabits.length === 0 && canAddHabit ? (
              <button
                type="button"
                className="today-block-add-habit today-block-add-habit--empty"
                onClick={() => onAddHabitToGroup!(block!.id)}
              >
                <span className="today-block-add-habit__icon" aria-hidden>
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                </span>
                <span>Ajouter une habitude à ce groupe</span>
              </button>
            ) : sortedHabits.length === 0 ? (
              <p className="today-empty-slot">
                Aucune habitude — appui long pour créer un groupe
              </p>
            ) : null}
            {sortedHabits.map((h, index) => (
              <HabitRow
                key={h.id}
                habit={h}
                webGlPriority={index}
                accentColor={accentByHabitId?.get(h.id)}
                logDate={logDate}
                completedToday={isHabitCompleted(h.id)}
                currentValue={logsByHabitId[h.id]?.value ?? 0}
                streak={streakByHabitId[h.id] ?? 0}
                draggable
                isDragOver={dragOverId === h.id}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/habit-id", h.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverId(h.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverId(null);
                  const sourceId = e.dataTransfer.getData("text/habit-id");
                  if (sourceId) handleDrop(h.id, sourceId);
                }}
                onCompletedChange={(next) => onHabitCompletedChange(h.id, next)}
                onLogChange={(value, completed) =>
                  onHabitLogChange?.(h.id, value, completed)
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
