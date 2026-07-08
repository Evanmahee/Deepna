"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Settings2 } from "lucide-react";
import { GroupChevronButton } from "@/components/today/GroupChevronButton";
import { HabitRow } from "@/components/today/HabitRow";
import { EditTodoSectionSheet } from "@/components/today/EditTodoSectionSheet";
import { todoSectionSubtitle } from "@/lib/todo-section-titles";
import {
  readTodoSectionGroup,
  TODO_SECTIONS_PREF_EVENT,
  updateTodoSectionGroup,
  type TodoSectionGroup,
} from "@/lib/todo-section-groups";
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
  const sortPrefs = useHabitSortPrefs();
  const sectionRef = useRef<HTMLElement>(null);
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
    async (next: HabitRowData[]) => {
      await fetch("/api/habits/reorder", {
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
      router.refresh();
    },
    [router],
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
    const next = [...sortedHabits];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setLocalOrderIds(next.map((h) => h.id));
    void persistOrder(next);
  }

  const subtitle = todoSectionSubtitle(doneCount, habits.length);

  if (sectionState.hidden) return null;

  return (
    <>
      <section
        ref={sectionRef}
        id={`today-todo-section-${section.id}`}
        className={`today-team-section mb-2 ${open ? "today-team-section--open" : ""}`}
      >
        <button
          type="button"
          className="today-team-header"
          onClick={() => {
            if (didLongPress()) {
              resetLongPress();
              return;
            }
            handleOpenChange(!open);
          }}
          aria-expanded={open}
          {...longPressProps}
        >
          <span className="today-group-card__icon" aria-hidden>
            {sectionState.emoji}
          </span>
          <div className="min-w-0 flex-1 text-left">
            <p className="today-group-card__title truncate">{sectionState.title}</p>
            <p className="today-group-card__subtitle truncate">{subtitle}</p>
          </div>
          <GroupChevronButton expanded={open} />
        </button>

        {open ? (
          <div className="today-team-panel">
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

            <div className="today-habit-stack">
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
              {sortedHabits.map((h) => (
                <HabitRow
                  key={h.id}
                  habit={h}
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
        ) : null}
      </section>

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
