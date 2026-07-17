"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Settings2 } from "lucide-react";
import { TodayHabitPlusButton } from "@/components/today/TodayHabitPlusButton";
import { HabitRow } from "@/components/today/HabitRow";
import { EditTodoSectionSheet } from "@/components/today/EditTodoSectionSheet";
import { TodayHabitGlassCardRow } from "@/components/ui/TodayHabitGlassCardRow";
import { useResolvedColorScheme } from "@/components/ThemeProvider";
import {
  habitEmojiRingPastelStyle,
} from "@/lib/habit-color-utils";
import { todoSectionSubtitle } from "@/lib/todo-section-titles";
import { resolveTodaySectionAccent } from "@/lib/today-surface-styles";
import {
  readTodoSectionGroup,
  TODO_SECTIONS_PREF_EVENT,
  updateTodoSectionGroup,
  type TodoSectionGroup,
} from "@/lib/todo-section-groups";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { authedFetch, parseApiError } from "@/lib/ensure-server-session";
import { useToast } from "@/components/ui/ToastProvider";
import { applyHabitSortAndFilters } from "@/lib/sort-habits-display";
import { useHabitSortPrefs } from "@/lib/use-habit-sort-prefs";
import { useLongPress } from "@/lib/use-long-press";
import type { HabitLogRow, HabitRowData } from "@/types/today";

type TodoPinnedSectionProps = {
  section: TodoSectionGroup;
  habits: HabitRowData[];
  logsByHabitId: Record<string, HabitLogRow | undefined>;
  streakByHabitId: Record<string, number>;
  logDate: string;
  accentByHabitId?: Map<string, string>;
  onHabitCompletedChange: (habitId: string, completed: boolean) => void;
  onHabitLogChange?: (habitId: string, value: number, completed: boolean) => void;
  onAddTask?: () => void;
  focus?: boolean;
};

export function TodoPinnedSection({
  section,
  habits,
  logsByHabitId,
  streakByHabitId,
  logDate,
  accentByHabitId,
  onHabitCompletedChange,
  onHabitLogChange,
  onAddTask,
  focus = false,
}: TodoPinnedSectionProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const sortPrefs = useHabitSortPrefs();
  const colorScheme = useResolvedColorScheme();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [sectionState, setSectionState] = useState(section);
  const [open, setOpen] = useState(() => section.expanded || focus);
  const [editOpen, setEditOpen] = useState(false);
  const [localOrderIds, setLocalOrderIds] = useState<string[] | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  useEffect(() => {
    setSectionState(section);
  }, [section]);

  useEffect(() => {
    const sync = () => {
      const fresh = readTodoSectionGroup(section.id);
      if (fresh) setSectionState(fresh);
    };
    sync();
    window.addEventListener(TODO_SECTIONS_PREF_EVENT, sync);
    window.addEventListener("deepna-todo-section-pref", sync);
    return () => {
      window.removeEventListener(TODO_SECTIONS_PREF_EVENT, sync);
      window.removeEventListener("deepna-todo-section-pref", sync);
    };
  }, [section.id]);

  const orderedHabits = useMemo(() => {
    if (!localOrderIds) return habits;
    const byId = new Map(habits.map((h) => [h.id, h]));
    const ordered = localOrderIds
      .map((id) => byId.get(id))
      .filter((h): h is HabitRowData => h != null);
    if (ordered.length !== habits.length) return habits;
    return ordered;
  }, [habits, localOrderIds]);

  const sortedHabits = useMemo(
    () => applyHabitSortAndFilters(orderedHabits, logsByHabitId, logDate, sortPrefs),
    [orderedHabits, logsByHabitId, logDate, sortPrefs],
  );

  const doneCount = useMemo(() => {
    let n = 0;
    for (const h of habits) {
      if (logsByHabitId[h.id]?.completed) n += 1;
    }
    return n;
  }, [habits, logsByHabitId]);

  const allDone =
    habits.length > 0 && habits.every((h) => Boolean(logsByHabitId[h.id]?.completed));

  const isHabitCompleted = useCallback(
    (habitId: string) => Boolean(logsByHabitId[habitId]?.completed),
    [logsByHabitId],
  );

  const persistOrder = useCallback(
    async (next: HabitRowData[], previousIds: string[]) => {
      try {
        const res = await authedFetch("/api/habits/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            groups: [
              {
                time_block_id: null,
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
    [router, showToast],
  );

  const openEdit = useCallback(() => setEditOpen(true), []);

  const { longPressProps, didLongPress, resetLongPress } = useLongPress({
    onLongPress: openEdit,
    delay: 500,
  });

  useEffect(() => {
    if (focus || !sortPrefs.closeCompletedGroups || !allDone) return;
    setOpen(false);
  }, [focus, sortPrefs.closeCompletedGroups, allDone]);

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

  function handleOpenChange(next: boolean) {
    triggerMotionHaptic("light", { key: "today-accordion" });
    setOpen(next);
    updateTodoSectionGroup(section.id, { expanded: next });
    setSectionState((prev) => ({ ...prev, expanded: next }));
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

  const subtitle = todoSectionSubtitle(doneCount, habits.length);

  const sectionAccent = useMemo(() => {
    const first = sortedHabits[0];
    return resolveTodaySectionAccent({
      sectionId: sectionState.id,
      accentByHabitId,
      linkedHabitIds: sortedHabits.map((h) => h.id),
      linkedHabits: sortedHabits,
      fallbackEntityId: first?.id,
    });
  }, [sortedHabits, sectionState.id, accentByHabitId]);

  const sectionIconStyle = useMemo(
    () => habitEmojiRingPastelStyle(sectionAccent, colorScheme),
    [sectionAccent, colorScheme],
  );

  if (sectionState.hidden) return null;

  return (
    <>
      <div
        className={[
          "today-block-panel",
          open ? "today-block-panel--open" : "today-block-panel--collapsed",
        ].join(" ")}
      >
        <TodayHabitGlassCardRow
          ref={sectionRef}
          accentColor={sectionAccent}
          liquidKind="task"
          emoji={sectionState.emoji}
          emojiStyle={sectionIconStyle}
          title={sectionState.title}
          subtitle={subtitle}
          shellProps={{
            ...longPressProps,
            id: `today-todo-section-${section.id}`,
          }}
          bodyButtonProps={{ "aria-expanded": open }}
          onBodyClick={() => {
            if (didLongPress()) {
              resetLongPress();
              return;
            }
            handleOpenChange(!open);
          }}
          trailing={
            <TodayHabitPlusButton
              variant="chevron"
              expanded={open}
              ariaLabel={open ? "Replier la section" : "Déplier la section"}
              onClick={(e) => {
                e.stopPropagation();
                if (didLongPress()) {
                  resetLongPress();
                  return;
                }
                handleOpenChange(!open);
              }}
            />
          }
        />

        <div
          className={[
            "motion-accordion-content",
            open ? "motion-accordion-content--open" : "",
          ].join(" ")}
          aria-hidden={!open}
        >
          <div className="motion-accordion-content__inner today-team-panel">
            <div className="today-team-panel-head">
              <p className="today-team-section-label">Tâches à cocher</p>
              <div className="today-team-panel-actions">
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="today-team-panel-settings"
                  aria-label="Personnaliser le titre"
                >
                  <Settings2 className="h-4 w-4" strokeWidth={2} aria-hidden />
                </button>
                {onAddTask ? (
                  <button
                    type="button"
                    onClick={onAddTask}
                    className="today-team-panel-settings"
                    aria-label="Ajouter une tâche"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="today-habit-stack motion-stagger">
              {sortedHabits.length === 0 ? (
                onAddTask ? (
                  <button
                    type="button"
                    className="today-block-add-habit today-block-add-habit--empty"
                    onClick={onAddTask}
                  >
                    <span className="today-block-add-habit__icon" aria-hidden>
                      <Plus className="h-4 w-4" strokeWidth={2.5} />
                    </span>
                    <span>Ajouter une tâche</span>
                  </button>
                ) : (
                  <p className="today-team-empty">Aucune tâche pour le moment.</p>
                )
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
      </div>

      <EditTodoSectionSheet
        sectionId={section.id}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          const fresh = readTodoSectionGroup(section.id);
          if (fresh) setSectionState(fresh);
        }}
        habits={habits}
        accentByHabitId={accentByHabitId}
      />
    </>
  );
}
