"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Archive, CheckSquare, Search, Square } from "lucide-react";
import { PageLoadingState } from "@/components/ui/PageLoadingState";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { glassInputClass } from "@/lib/glass";
import { settingsSubpageBackHref } from "@/lib/profile-settings-nav";
import type { TimeBlockRow } from "@/types/today";

type ArchivedHabit = {
  id: string;
  name: string;
  icon_emoji: string | null;
  time_block_id: string | null;
  sort_order: number;
};

type GroupFilter = "all" | "none" | string;

type RestoreFeedback = {
  message: string;
  undoHabits: ArchivedHabit[];
};

const NO_GROUP_FILTER: GroupFilter = "none";
const ALL_GROUPS_FILTER: GroupFilter = "all";

function sortHabits(list: ArchivedHabit[]): ArchivedHabit[] {
  return [...list].sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "fr"));
}

function mergeHabits(current: ArchivedHabit[], added: ArchivedHabit[]): ArchivedHabit[] {
  const map = new Map(current.map((h) => [h.id, h]));
  for (const habit of added) {
    map.set(habit.id, habit);
  }
  return sortHabits([...map.values()]);
}

async function patchArchived(id: string, archived: boolean): Promise<void> {
  const res = await fetch(`/api/habits/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ archived }),
  });
  const json = (await res.json()) as { error?: string };
  if (!res.ok) {
    throw new Error(json.error ?? "Opération impossible");
  }
}

export function ArchivedHabitsClient() {
  const router = useRouter();
  const from = useSearchParams().get("from");
  const settingsHref = settingsSubpageBackHref(from, "/settings");

  const [habits, setHabits] = useState<ArchivedHabit[]>([]);
  const [timeBlocks, setTimeBlocks] = useState<TimeBlockRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState<GroupFilter>(ALL_GROUPS_FILTER);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [feedback, setFeedback] = useState<RestoreFeedback | null>(null);

  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const groupTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const block of timeBlocks) {
      map.set(block.id, block.title);
    }
    return map;
  }, [timeBlocks]);

  const groupFilterOptions = useMemo(() => {
    const usedIds = new Set(
      habits.map((h) => h.time_block_id).filter((id): id is string => Boolean(id)),
    );
    const options: Array<{ id: GroupFilter; label: string }> = [
      { id: ALL_GROUPS_FILTER, label: "Tous" },
    ];
    let hasUngrouped = false;
    for (const habit of habits) {
      if (!habit.time_block_id) hasUngrouped = true;
    }
    if (hasUngrouped) {
      options.push({ id: NO_GROUP_FILTER, label: "Sans groupe" });
    }
    for (const block of timeBlocks) {
      if (usedIds.has(block.id)) {
        options.push({ id: block.id, label: block.title });
      }
    }
    return options;
  }, [habits, timeBlocks]);

  const showGroupFilters = groupFilterOptions.length > 1;

  const filteredHabits = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return habits.filter((habit) => {
      if (query && !habit.name.toLowerCase().includes(query)) {
        return false;
      }
      if (groupFilter === NO_GROUP_FILTER) {
        return !habit.time_block_id;
      }
      if (groupFilter !== ALL_GROUPS_FILTER) {
        return habit.time_block_id === groupFilter;
      }
      return true;
    });
  }, [habits, searchQuery, groupFilter]);

  const showBulkActions = habits.length >= 2;
  const selectedCount = selectedIds.size;

  const clearFeedbackTimer = useCallback(() => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
  }, []);

  const showRestoreFeedback = useCallback(
    (restored: ArchivedHabit[]) => {
      if (restored.length === 0) return;
      clearFeedbackTimer();
      const message =
        restored.length === 1
          ? `« ${restored[0].name} » restaurée`
          : `${restored.length} habitudes restaurées`;
      setFeedback({ message, undoHabits: restored });
      feedbackTimerRef.current = setTimeout(() => {
        setFeedback(null);
        feedbackTimerRef.current = null;
      }, 5000);
    },
    [clearFeedbackTimer],
  );

  useEffect(() => {
    return () => clearFeedbackTimer();
  }, [clearFeedbackTimer]);

  const load = useCallback(async () => {
    setLoadError(null);
    setActionError(null);
    try {
      const [habitsRes, blocksRes] = await Promise.all([
        fetch("/api/habits?archived=true"),
        fetch("/api/time-blocks"),
      ]);
      const habitsJson = (await habitsRes.json()) as {
        habits?: ArchivedHabit[];
        error?: string;
      };
      const blocksJson = (await blocksRes.json()) as {
        time_blocks?: TimeBlockRow[];
        error?: string;
      };
      if (!habitsRes.ok) {
        throw new Error(habitsJson.error ?? "Chargement impossible");
      }
      if (!blocksRes.ok) {
        throw new Error(blocksJson.error ?? "Chargement des groupes impossible");
      }
      setHabits(sortHabits(habitsJson.habits ?? []));
      setTimeBlocks(blocksJson.time_blocks ?? []);
      setSelectedIds(new Set());
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setSelectedIds((prev) => {
      const visible = new Set(filteredHabits.map((h) => h.id));
      const next = new Set([...prev].filter((id) => visible.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [filteredHabits]);

  function setBusy(id: string, busy: boolean) {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function restoreHabits(targets: ArchivedHabit[]): Promise<ArchivedHabit[]> {
    if (targets.length === 0) return [];
    setActionError(null);
    clearFeedbackTimer();
    setFeedback(null);

    const isBulk = targets.length > 1;
    if (isBulk) setBulkBusy(true);
    for (const habit of targets) setBusy(habit.id, true);

    const results = await Promise.allSettled(
      targets.map(async (habit) => {
        await patchArchived(habit.id, false);
        return habit;
      }),
    );

    const restored: ArchivedHabit[] = [];
    const failed: string[] = [];
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      const habit = targets[i];
      if (result.status === "fulfilled") {
        restored.push(habit);
      } else {
        failed.push(habit.name);
      }
      setBusy(habit.id, false);
    }
    if (isBulk) setBulkBusy(false);

    if (restored.length > 0) {
      setHabits((prev) => prev.filter((h) => !restored.some((r) => r.id === h.id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const habit of restored) next.delete(habit.id);
        return next;
      });
      showRestoreFeedback(restored);
      router.refresh();
    }

    if (failed.length > 0) {
      const prefix =
        restored.length > 0
          ? `${restored.length} restaurée(s), mais `
          : "";
      setActionError(
        `${prefix}${failed.length} échec(s) : ${failed.slice(0, 3).join(", ")}${failed.length > 3 ? "…" : ""}`,
      );
    }

    return restored;
  }

  async function restoreOne(habit: ArchivedHabit) {
    await restoreHabits([habit]);
  }

  async function restoreSelected() {
    const targets = filteredHabits.filter((h) => selectedIds.has(h.id));
    await restoreHabits(targets);
  }

  async function restoreAllFiltered() {
    await restoreHabits(filteredHabits);
  }

  async function undoRestore() {
    if (!feedback) return;
    const toRearchive = feedback.undoHabits;
    clearFeedbackTimer();
    setFeedback(null);
    setActionError(null);
    setBulkBusy(true);

    const results = await Promise.allSettled(
      toRearchive.map(async (habit) => {
        await patchArchived(habit.id, true);
        return habit;
      }),
    );

    const rearchived: ArchivedHabit[] = [];
    for (let i = 0; i < results.length; i++) {
      if (results[i].status === "fulfilled") {
        rearchived.push(toRearchive[i]);
      }
    }
    setBulkBusy(false);

    if (rearchived.length > 0) {
      setHabits((prev) => mergeHabits(prev, rearchived));
      router.refresh();
    }
    if (rearchived.length < toRearchive.length) {
      setActionError("Impossible d'annuler toutes les restaurations.");
    }
  }

  function toggleSelected(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (loading) {
    return (
      <div className="archived-settings px-1 pb-28 pt-2">
        <PageLoadingState variant="list" label="Chargement des habitudes archivées…" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="archived-settings settings-ios-page px-1 pb-28 pt-2">
        <div className="archived-settings__error">
          <p className="archived-settings__error-text">{loadError}</p>
          <button
            type="button"
            className="archived-settings__error-retry"
            onClick={() => {
              setLoading(true);
              void load();
            }}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (habits.length === 0) {
    return (
      <div className="archived-settings settings-ios-page px-1 pb-28 pt-2">
        <div className="archived-settings__empty">
          <span className="archived-settings__empty-icon" aria-hidden>
            <Archive size={22} strokeWidth={1.75} />
          </span>
          <h2 className="archived-settings__empty-title">Rien n&apos;est archivé</h2>
          <p className="archived-settings__empty-text">
            Les habitudes que tu archives apparaîtront ici et pourront être restaurées.
          </p>
          <Link href={settingsHref} className="archived-settings__empty-link">
            Retour aux réglages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="archived-settings settings-ios-page px-1 pb-28 pt-2">
      <div className="archived-settings__toolbar">
        <label className="archived-settings__search">
          <Search className="archived-settings__search-icon" strokeWidth={2.2} aria-hidden />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une habitude"
            className={`${glassInputClass} archived-settings__search-input`}
            aria-label="Rechercher une habitude archivée"
          />
        </label>

        {showGroupFilters ? (
          <div className="archived-settings__filters" role="group" aria-label="Filtrer par groupe">
            {groupFilterOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                className={[
                  "archived-settings__filter-chip",
                  groupFilter === option.id ? "archived-settings__filter-chip--active" : "",
                ].join(" ")}
                onClick={() => setGroupFilter(option.id)}
                aria-pressed={groupFilter === option.id}
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {showBulkActions && filteredHabits.length > 0 ? (
        <div className="archived-settings__actions">
          <p className="archived-settings__actions-meta">
            {selectedCount > 0
              ? `${selectedCount} sélectionnée${selectedCount > 1 ? "s" : ""}`
              : `${filteredHabits.length} habitude${filteredHabits.length > 1 ? "s" : ""}`}
          </p>
          <div className="flex items-center gap-2">
            {selectedCount > 0 ? (
              <button
                type="button"
                className="archived-settings__bulk-btn"
                disabled={bulkBusy}
                onClick={() => void restoreSelected()}
              >
                Restaurer la sélection
              </button>
            ) : filteredHabits.length >= 2 ? (
              <button
                type="button"
                className="archived-settings__bulk-btn"
                disabled={bulkBusy}
                onClick={() => void restoreAllFiltered()}
              >
                Tout restaurer
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {actionError ? (
        <p className="archived-settings__inline-error" role="alert">
          {actionError}
        </p>
      ) : null}

      {filteredHabits.length === 0 ? (
        <p className="archived-settings__no-results">Aucune habitude ne correspond à ta recherche.</p>
      ) : (
        <ul className="archived-settings__list">
          {filteredHabits.map((habit) => {
            const isSelected = selectedIds.has(habit.id);
            const isBusy = busyIds.has(habit.id) || bulkBusy;
            const groupLabel = habit.time_block_id
              ? groupTitleById.get(habit.time_block_id)
              : null;

            return (
              <li
                key={habit.id}
                className={[
                  "archived-settings__row",
                  isSelected ? "archived-settings__row--selected" : "",
                ].join(" ")}
              >
                {showBulkActions ? (
                  <button
                    type="button"
                    className={[
                      "archived-settings__select-btn",
                      isSelected ? "archived-settings__select-btn--on" : "",
                    ].join(" ")}
                    aria-label={isSelected ? "Désélectionner" : "Sélectionner"}
                    aria-pressed={isSelected}
                    disabled={isBusy}
                    onClick={() => toggleSelected(habit.id)}
                  >
                    {isSelected ? (
                      <CheckSquare size={20} strokeWidth={2} />
                    ) : (
                      <Square size={20} strokeWidth={2} />
                    )}
                  </button>
                ) : null}

                <span className="archived-settings__emoji" aria-hidden>
                  <HabitEmojiDisplay emoji={habit.icon_emoji ?? "⭐"} size={22} />
                </span>

                <div className="archived-settings__text">
                  <span className="archived-settings__name">{habit.name}</span>
                  {groupLabel ? (
                    <span className="archived-settings__group">{groupLabel}</span>
                  ) : null}
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void restoreOne(habit)}
                  className="archived-settings__restore-btn"
                >
                  Restaurer
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {feedback ? (
        <div className="archived-settings__feedback" role="status">
          <p className="archived-settings__feedback-text">{feedback.message}</p>
          <button
            type="button"
            className="archived-settings__feedback-undo"
            onClick={() => void undoRestore()}
          >
            Annuler
          </button>
        </div>
      ) : null}
    </div>
  );
}
