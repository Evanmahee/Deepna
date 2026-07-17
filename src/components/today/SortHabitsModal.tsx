"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { GripVertical, Minus, X } from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { createClient } from "@/lib/supabase/client";
import type { HabitRowData, TimeBlockRow } from "@/types/today";
import { confirmDestructiveAction } from "@/lib/confirm-destructive";
import { dispatchHabitsOrderChanged } from "@/lib/habit-order-preview";
import {
  authedFetch,
  formatApiError,
  toActionErrorMessage,
} from "@/lib/ensure-server-session";
import { useMounted } from "@/lib/use-mounted";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type SortGroup = {
  timeBlockId: string | null;
  block: TimeBlockRow | null;
  habits: HabitRowData[];
};

type SortHabitsModalProps = {
  open: boolean;
  onClose: () => void;
};

type ViewMode = "habits" | "groups";

type DragTarget =
  | { kind: "habit"; groupIdx: number; habitIdx: number }
  | { kind: "group"; groupIdx: number };

const GROUP_VARIANTS = ["purple", "red", "blue", "amber"] as const;
type GroupVariant = (typeof GROUP_VARIANTS)[number];

function groupVariant(groupIdx: number): GroupVariant {
  return GROUP_VARIANTS[groupIdx % GROUP_VARIANTS.length]!;
}

function habitRowClass(habit: HabitRowData): string {
  if (habit.habit_type === "good") return "sort-habits-row--habit-good";
  if (habit.habit_type === "bad") return "sort-habits-row--habit-bad";
  return "sort-habits-row--habit-neutral";
}

function SortDeleteButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="sort-habits-row__delete"
      aria-label={label}
      title="Supprimer"
    >
      <Minus className="sort-habits-row__delete-icon" strokeWidth={2.5} aria-hidden />
    </button>
  );
}

function SortDragHandle({ label }: { label: string }) {
  return (
    <span
      className="sort-habits-row__handle"
      aria-label={label}
      title="Déplacer"
    >
      <GripVertical
        className="sort-habits-row__handle-icon"
        strokeWidth={2.2}
        aria-hidden
      />
    </span>
  );
}

export function SortHabitsModal({ open, onClose }: SortHabitsModalProps) {
  const mounted = useMounted();
  if (!open || !mounted) return null;
  return createPortal(<SortHabitsModalContent onClose={onClose} />, document.body);
}

function SortHabitsModalContent({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  useHideBottomNav();
  const [groups, setGroups] = useState<SortGroup[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("habits");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragTarget | null>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const supabase = createClient();
        const [tbRes, habitsRes] = await Promise.all([
          supabase
            .from("time_blocks")
            .select("*")
            .order("sort_order", { ascending: true }),
          supabase
            .from("habits")
            .select("*")
            .eq("archived", false)
            .order("name", { ascending: true }),
        ]);

        const blocks = (tbRes.data ?? []) as TimeBlockRow[];
        const habits = ((habitsRes.data ?? []) as HabitRowData[]).sort(
          (a, b) =>
            (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
            a.name.localeCompare(b.name, "fr"),
        );

        const byBlock = new Map<string | null, HabitRowData[]>();
        for (const h of habits) {
          const key = h.time_block_id;
          const arr = byBlock.get(key) ?? [];
          arr.push(h);
          byBlock.set(key, arr);
        }

        const next: SortGroup[] = blocks.map((block) => ({
          timeBlockId: block.id,
          block,
          habits: byBlock.get(block.id) ?? [],
        }));

        const unassigned = byBlock.get(null) ?? [];
        if (unassigned.length > 0) {
          next.push({ timeBlockId: null, block: null, habits: unassigned });
        }

        if (!cancelled) {
          setGroups(next);
        }
      } catch (e) {
        if (!cancelled) {
          setErr(e instanceof Error ? e.message : "Erreur");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function moveHabit(
    fromGroup: number,
    fromIdx: number,
    toGroup: number,
    toIdx: number,
  ) {
    setGroups((prev) => {
      const copy = prev.map((g) => ({
        ...g,
        habits: [...g.habits],
      }));
      const [item] = copy[fromGroup].habits.splice(fromIdx, 1);
      if (!item) return prev;
      copy[toGroup].habits.splice(toIdx, 0, item);
      return copy;
    });
  }

  function moveGroup(fromIdx: number, toIdx: number) {
    setGroups((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(fromIdx, 1);
      if (!item?.block) return prev;
      copy.splice(toIdx, 0, item);
      return copy;
    });
  }

  async function deleteHabit(groupIdx: number, habitIdx: number) {
    const habit = groups[groupIdx]?.habits[habitIdx];
    if (!habit) return;
    if (!confirmDestructiveAction("supprimer", `« ${habit.name} »`)) return;

    setErr(null);
    try {
      const res = await authedFetch(`/api/habits/${habit.id}`, { method: "DELETE" });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(formatApiError(res, j.error, "Suppression impossible"));

      setGroups((prev) => {
        const copy = prev.map((g) => ({
          ...g,
          habits: [...g.habits],
        }));
        copy[groupIdx].habits.splice(habitIdx, 1);
        return copy;
      });
    } catch (e) {
      setErr(toActionErrorMessage(e));
    }
  }

  async function deleteBlock(groupIdx: number) {
    const block = groups[groupIdx]?.block;
    if (!block) return;
    if (!confirmDestructiveAction("supprimer", "ce groupe horaire")) return;

    setErr(null);
    try {
      const res = await authedFetch(`/api/time-blocks/${block.id}`, {
        method: "DELETE",
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(formatApiError(res, j.error, "Suppression impossible"));

      setGroups((prev) => {
        const copy = prev.map((g) => ({
          ...g,
          habits: [...g.habits],
        }));
        const unassigned = copy.find((g) => g.block === null);
        const habits = copy[groupIdx].habits;
        if (unassigned) {
          unassigned.habits.push(...habits);
        } else if (habits.length > 0) {
          copy.push({ timeBlockId: null, block: null, habits });
        }
        copy.splice(groupIdx, 1);
        return copy;
      });
    } catch (e) {
      setErr(toActionErrorMessage(e));
    }
  }

  async function save() {
    setSaving(true);
    setErr(null);
    try {
      if (viewMode === "groups") {
        const blockIds = groups
          .map((g) => g.block?.id)
          .filter((id): id is string => Boolean(id));

        const res = await authedFetch("/api/time-blocks/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ block_ids: blockIds }),
        });
        const j = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(formatApiError(res, j.error, "Enregistrement impossible"));
      } else {
        const res = await authedFetch("/api/habits/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            groups: groups.map((g) => ({
              time_block_id: g.timeBlockId,
              habit_ids: g.habits.map((h) => h.id),
            })),
          }),
        });
        const j = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(formatApiError(res, j.error, "Enregistrement impossible"));
      }

      dispatchHabitsOrderChanged();
      onClose();
      router.refresh();
    } catch (e) {
      setErr(toActionErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  const blockGroups = groups.filter((g) => g.block);
  const totalHabits = groups.reduce((n, g) => n + g.habits.length, 0);
  const canSave =
    viewMode === "groups" ? blockGroups.length > 0 : totalHabits > 0;

  function renderGroupRow(
    groupIdx: number,
    block: TimeBlockRow,
    draggable: boolean,
  ) {
    const variant = groupVariant(groupIdx);
    const isDragging =
      drag?.kind === "group" && drag.groupIdx === groupIdx;

    return (
      <li
        key={block.id}
        draggable={draggable}
        onDragStart={() => draggable && setDrag({ kind: "group", groupIdx })}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => {
          if (!drag || drag.kind !== "group") return;
          moveGroup(drag.groupIdx, groupIdx);
          setDrag(null);
        }}
        onDragEnd={() => setDrag(null)}
        className={[
          "sort-habits-row sort-habits-row--group",
          `sort-habits-row--group-${variant}`,
          isDragging ? "sort-habits-row--dragging" : "",
          draggable ? "cursor-grab" : "",
        ].join(" ")}
      >
        <SortDeleteButton
          label={`Supprimer le groupe ${block.title}`}
          onClick={() => void deleteBlock(groupIdx)}
        />
        <span className="sort-habits-row__emoji" aria-hidden>
          <HabitEmojiDisplay emoji={block.icon_emoji ?? "📁"} size={20} />
        </span>
        <div className="sort-habits-row__body">
          <p className="sort-habits-row__title truncate">{block.title}</p>
          <p className="sort-habits-row__subtitle">Groupe horaire</p>
        </div>
        {draggable ? (
          <SortDragHandle label={`Déplacer le groupe ${block.title}`} />
        ) : (
          <span className="sort-habits-row__handle sort-habits-row__handle--static" aria-hidden />
        )}
      </li>
    );
  }

  function renderHabitRow(groupIdx: number, habitIdx: number, habit: HabitRowData) {
    const isDragging =
      drag?.kind === "habit" &&
      drag.groupIdx === groupIdx &&
      drag.habitIdx === habitIdx;

    return (
      <li
        key={habit.id}
        draggable
        onDragStart={() => setDrag({ kind: "habit", groupIdx, habitIdx })}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => {
          if (!drag || drag.kind !== "habit") return;
          moveHabit(drag.groupIdx, drag.habitIdx, groupIdx, habitIdx);
          setDrag(null);
        }}
        onDragEnd={() => setDrag(null)}
        className={[
          "sort-habits-row sort-habits-row--habit cursor-grab",
          habitRowClass(habit),
          isDragging ? "sort-habits-row--dragging" : "",
        ].join(" ")}
      >
        <SortDeleteButton
          label={`Supprimer ${habit.name}`}
          onClick={() => void deleteHabit(groupIdx, habitIdx)}
        />
        <span className="sort-habits-row__emoji" aria-hidden>
          <HabitEmojiDisplay emoji={habit.icon_emoji ?? "•"} size={20} />
        </span>
        <div className="sort-habits-row__body">
          <p className="sort-habits-row__title truncate">{habit.name}</p>
          <p className="sort-habits-row__subtitle">Habitude</p>
        </div>
        <SortDragHandle label={`Déplacer ${habit.name}`} />
      </li>
    );
  }

  const habitRows = groups.flatMap((group, groupIdx) => {
    const rows = [];
    if (group.block) {
      rows.push(renderGroupRow(groupIdx, group.block, false));
    }
    for (let habitIdx = 0; habitIdx < group.habits.length; habitIdx++) {
      rows.push(renderHabitRow(groupIdx, habitIdx, group.habits[habitIdx]!));
    }
    return rows;
  });

  return (
    <div className="sort-habits-modal motion-sheet-host fixed inset-0 z-[200] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="sort-habits-modal__overlay motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody expanded className="sort-habits-modal__sheet flex w-full flex-col rounded-t-[32px]">
        <div className="sort-habits-modal__grabber" aria-hidden />

        <header className="sort-habits-modal__header sort-habits-modal__header--sticky">
          <button
            type="button"
            onClick={onClose}
            className="sort-habits-modal__close"
            aria-label="Fermer"
          >
            <X className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.2} />
          </button>

          <div className="sort-habits-modal__header-center">
            <h2 className="sort-habits-modal__title">Réorganiser</h2>
            <div
              className="sort-habits-modal__segment"
              role="tablist"
              aria-label="Vue de réorganisation"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "habits"}
                className={[
                  "sort-habits-modal__segment-btn",
                  viewMode === "habits"
                    ? "sort-habits-modal__segment-btn--active"
                    : "",
                ].join(" ")}
                onClick={() => setViewMode("habits")}
              >
                Habitudes
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "groups"}
                className={[
                  "sort-habits-modal__segment-btn",
                  viewMode === "groups"
                    ? "sort-habits-modal__segment-btn--active"
                    : "",
                ].join(" ")}
                onClick={() => setViewMode("groups")}
              >
                Groupes
              </button>
            </div>
          </div>

          <span className="sort-habits-modal__header-spacer" aria-hidden />
        </header>

        <div className="sort-habits-modal__body">
          {loading ? (
            <p className="sort-habits-modal__empty">Chargement…</p>
          ) : viewMode === "groups" ? (
            blockGroups.length === 0 ? (
              <p className="sort-habits-modal__empty">Aucun groupe à organiser.</p>
            ) : (
              <ul className="sort-habits-modal__list">
                {blockGroups.map((group) =>
                  renderGroupRow(groups.indexOf(group), group.block!, true),
                )}
              </ul>
            )
          ) : totalHabits === 0 && blockGroups.length === 0 ? (
            <div className="sort-habits-modal__empty">
              Aucune habitude à organiser.
              <p className="sort-habits-modal__empty-hint">
                Crée une habitude avec le bouton + pour commencer.
              </p>
            </div>
          ) : habitRows.length === 0 ? (
            <p className="sort-habits-modal__empty">
              Aucune habitude dans ces groupes.
            </p>
          ) : (
            <ul className="sort-habits-modal__list">{habitRows}</ul>
          )}
        </div>

        <footer className="sort-habits-modal__footer sort-habits-modal__footer--sticky">
          {err ? <p className="sort-habits-modal__error">{err}</p> : null}
          <button
            type="button"
            disabled={saving || !canSave}
            onClick={() => void save()}
            className="sort-habits-modal__save-btn"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </footer>
      </AppSheetBody>
    </div>
  );
}
