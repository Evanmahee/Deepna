"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useRouter } from "next/navigation";
import { Check, Plus, X } from "lucide-react";
import { CreateHabitModal } from "@/components/today/CreateHabitModal";
import { EditGroupNameField, EditGroupScheduleFields } from "@/components/today/EditGroupSheetFields";
import type { HabitRowData, TimeBlockRow } from "@/types/today";
import {
  TIME_BLOCK_SUGGESTIONS,
  groupTimeBlockSuggestionsBySection,
  type TimeBlockSuggestion,
} from "@/lib/time-block-suggestions";
import { confirmDestructiveAction } from "@/lib/confirm-destructive";
import {
  authedFetch,
  formatApiError,
  toActionErrorMessage,
} from "@/lib/ensure-server-session";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { useMounted } from "@/lib/use-mounted";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

export type EditGroupModalMode =
  | { kind: "edit"; block: TimeBlockRow; habitCount: number }
  | { kind: "convert"; habitIds: string[] };

type EditGroupModalProps = {
  mode: EditGroupModalMode | null;
  onClose: () => void;
};

function toTimeInputValue(value: string): string {
  const match = value.match(/^(\d{1,2}):(\d{2})/);
  if (match) {
    return `${match[1].padStart(2, "0")}:${match[2]}`;
  }
  return "09:00";
}

const COMPACT_SUGGESTION_SECTION = "Moments de la journée";

const COMPACT_SUGGESTIONS = TIME_BLOCK_SUGGESTIONS.filter(
  (suggestion) => suggestion.section === COMPACT_SUGGESTION_SECTION,
);

const ALL_SUGGESTIONS_BY_SECTION = groupTimeBlockSuggestionsBySection(
  TIME_BLOCK_SUGGESTIONS,
);

export function EditGroupModal({ mode, onClose }: EditGroupModalProps) {
  const mounted = useMounted();
  if (!mode || !mounted) return null;

  const formKey =
    mode.kind === "edit"
      ? mode.block.id
      : `convert-${mode.habitIds.join(",")}`;

  return createPortal(
    <EditGroupModalForm key={formKey} mode={mode} onClose={onClose} />,
    document.body,
  );
}

function EditGroupModalForm({
  mode,
  onClose,
}: {
  mode: NonNullable<EditGroupModalMode>;
  onClose: () => void;
}) {
  const router = useRouter();
  const isConvert = mode.kind === "convert";
  const block = mode.kind === "edit" ? mode.block : null;
  const habitIds = mode.kind === "convert" ? mode.habitIds : [];
  const habitCount = mode.kind === "edit" ? mode.habitCount : habitIds.length;
  const [label, setLabel] = useState(() => block?.title ?? "Matin");
  const [start, setStart] = useState(() =>
    block ? toTimeInputValue(block.starts_at) : isConvert ? "06:00" : "07:00",
  );
  const [end, setEnd] = useState(() =>
    block ? toTimeInputValue(block.ends_at) : isConvert ? "09:00" : "09:00",
  );
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [allHabits, setAllHabits] = useState<HabitRowData[]>([]);
  const [habitPickerOpen, setHabitPickerOpen] = useState(false);
  const [createHabitOpen, setCreateHabitOpen] = useState(false);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [allSuggestionsOpen, setAllSuggestionsOpen] = useState(false);

  useHideBottomNav();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (!block) return;
    let cancelled = false;
    void fetch("/api/habits")
      .then(async (res) => {
        const json = (await res.json()) as { habits?: HabitRowData[] };
        if (!cancelled) setAllHabits(json.habits ?? []);
      })
      .catch(() => {
        if (!cancelled) setAllHabits([]);
      });
    return () => {
      cancelled = true;
    };
  }, [block?.id]);

  const habitsAvailable = useMemo(
    () => (block ? allHabits.filter((h) => h.time_block_id !== block.id) : []),
    [allHabits, block],
  );

  function applySuggestion(suggestion: TimeBlockSuggestion) {
    setLabel(suggestion.title);
    setStart(suggestion.starts_at);
    setEnd(suggestion.ends_at);
  }

  async function assignHabitsToBlock(blockId: string, ids: string[]) {
    const results = await Promise.all(
      ids.map(async (habitId) => {
        const res = await authedFetch(`/api/habits/${habitId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ time_block_id: blockId }),
        });
        return res.ok;
      }),
    );
    if (!results.every(Boolean)) {
      throw new Error("Certaines habitudes n'ont pas pu être assignées au groupe");
    }
  }

  async function assignExistingHabit(habitId: string) {
    if (!block) return;
    setAssigningId(habitId);
    setErr(null);
    try {
      const res = await authedFetch(`/api/habits/${habitId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ time_block_id: block.id }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(formatApiError(res, j.error, "Ajout impossible"));
      }
      setHabitPickerOpen(false);
      router.refresh();
    } catch (e) {
      setErr(toActionErrorMessage(e));
    } finally {
      setAssigningId(null);
    }
  }

  async function submit() {
    const title = label.trim();
    if (!title) {
      setErr("Nom du groupe requis");
      return;
    }
    setLoading(true);
    setErr(null);
    try {
      if (isConvert) {
        const res = await authedFetch("/api/time-blocks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            starts_at: start,
            ends_at: end,
            block_date: new Date().toISOString().slice(0, 10),
          }),
        });
        const j = (await res.json()) as { id?: string; error?: string };
        if (!res.ok || !j.id) {
          throw new Error(formatApiError(res, j.error, "Création impossible"));
        }
        await assignHabitsToBlock(j.id, habitIds);
      } else if (block) {
        const res = await authedFetch(`/api/time-blocks/${block.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            starts_at: start,
            ends_at: end,
            icon_emoji: block.icon_emoji,
          }),
        });
        const j = (await res.json()) as { error?: string };
        if (!res.ok) {
          throw new Error(formatApiError(res, j.error, "Modification impossible"));
        }
      }
      onClose();
      router.refresh();
    } catch (e) {
      setErr(toActionErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    if (!block) return;
    if (!confirmDestructiveAction("supprimer", "ce groupe horaire")) {
      return;
    }
    setDeleting(true);
    setErr(null);
    try {
      const res = await authedFetch(`/api/time-blocks/${block.id}`, { method: "DELETE" });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(formatApiError(res, j.error, "Suppression impossible"));
      }
      onClose();
      router.refresh();
    } catch (e) {
      setErr(toActionErrorMessage(e));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="group-edit-modal motion-sheet-host fixed inset-0 z-[200] flex flex-col justify-end" data-motion-phase="enter">
        <button
          type="button"
          className="group-edit-modal__overlay motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
          aria-label="Fermer"
          onClick={onClose}
        />
        <AppSheetBody expanded className="group-edit-sheet w-full overflow-y-auto rounded-t-[32px] px-4 pb-8 pt-3">
          <div className="group-edit-sheet__grabber" aria-hidden />
          <header className="group-edit-sheet__header">
            <div className="min-w-0 flex-1">
              <h2 className="group-edit-sheet__title">
                {isConvert ? "Transformer en groupe" : "Modifier le groupe"}
              </h2>
              <p className="group-edit-sheet__subtitle">
                {isConvert
                  ? `${habitIds.length} habitude${habitIds.length > 1 ? "s" : ""} seront déplacée${habitIds.length > 1 ? "s" : ""} dans ce créneau.`
                  : `${habitCount} habitude${habitCount !== 1 ? "s" : ""} · modifie le créneau ou ajoute des habitudes`}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="group-edit-sheet__close"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          </header>

          {!isConvert && block ? (
            <section className="group-edit-sheet__section">
              <p className="group-edit-sheet__section-label">Habitudes</p>
              <div className="group-edit-habit-cards">
                <button
                  type="button"
                  disabled={loading || deleting}
                  onClick={() => setCreateHabitOpen(true)}
                  className="group-edit-habit-card group-edit-habit-card--new"
                >
                  <span className="group-edit-habit-card__icon" aria-hidden>
                    <Plus className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                  <span className="group-edit-habit-card__title">Nouvelle habitude</span>
                  <span className="group-edit-habit-card__hint">Créer une nouvelle habitude</span>
                </button>
                <button
                  type="button"
                  disabled={loading || deleting || habitsAvailable.length === 0}
                  onClick={() => setHabitPickerOpen((v) => !v)}
                  className={`group-edit-habit-card group-edit-habit-card--existing ${
                    habitPickerOpen ? "group-edit-habit-card--active" : ""
                  }`}
                >
                  <span className="group-edit-habit-card__icon" aria-hidden>
                    <Plus className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                  <span className="group-edit-habit-card__title">Habitude existante</span>
                  <span className="group-edit-habit-card__hint">Ajouter depuis mes habitudes</span>
                </button>
              </div>

              {habitPickerOpen ? (
                <div className="group-edit-picker">
                  {habitsAvailable.length === 0 ? (
                    <p className="group-edit-picker__empty">
                      Toutes tes habitudes sont déjà ici.
                    </p>
                  ) : (
                    habitsAvailable.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        disabled={Boolean(assigningId)}
                        className="group-edit-picker__item"
                        onClick={() => void assignExistingHabit(h.id)}
                      >
                        <span aria-hidden>
                          <HabitEmojiDisplay emoji={h.icon_emoji ?? "•"} size={18} />
                        </span>
                        <span className="truncate">{h.name}</span>
                        {assigningId === h.id ? (
                          <span className="ml-auto text-xs text-neutral-500">…</span>
                        ) : null}
                      </button>
                    ))
                  )}
                </div>
              ) : null}
            </section>
          ) : null}

          <EditGroupNameField
            label={label}
            setLabel={setLabel}
            iconEmoji={block?.icon_emoji}
          />

          <section className="group-edit-sheet__section">
            <div className="group-edit-sheet__section-head">
              <p className="group-edit-sheet__section-label">Suggestions rapides</p>
              {allSuggestionsOpen ? (
                <button
                  type="button"
                  className="group-edit-suggestions-collapse"
                  onClick={() => setAllSuggestionsOpen(false)}
                >
                  Réduire
                </button>
              ) : null}
            </div>

            {allSuggestionsOpen ? (
              <div className="group-edit-suggestions-panel">
                {ALL_SUGGESTIONS_BY_SECTION.map(({ section, items }) => (
                  <div key={section} className="group-edit-suggestions-block">
                    <p className="group-edit-suggestions-block__label">{section}</p>
                    <div className="group-edit-suggestions group-edit-suggestions--wrap">
                      {items.map((suggestion) => (
                        <button
                          key={suggestion.id}
                          type="button"
                          onClick={() => applySuggestion(suggestion)}
                          className="group-edit-chip"
                        >
                          <span aria-hidden>
                            <HabitEmojiDisplay emoji={suggestion.icon_emoji} size={18} />
                          </span>
                          {suggestion.title}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="group-edit-suggestions group-edit-suggestions--compact">
                {COMPACT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.id}
                    type="button"
                    onClick={() => applySuggestion(suggestion)}
                    className="group-edit-chip"
                  >
                    <span aria-hidden>
                      <HabitEmojiDisplay emoji={suggestion.icon_emoji} size={18} />
                    </span>
                    {suggestion.title}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAllSuggestionsOpen(true)}
                  className="group-edit-chip group-edit-chip--more"
                  aria-label="Voir toutes les suggestions"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden />
                </button>
              </div>
            )}
          </section>

          <EditGroupScheduleFields
            start={start}
            setStart={setStart}
            end={end}
            setEnd={setEnd}
          />

          {err ? (
            <p className="group-edit-sheet__error">{err}</p>
          ) : null}

          <footer className="group-edit-sheet__footer">
            <button
              type="button"
              disabled={loading || deleting || !label.trim()}
              onClick={() => void submit()}
              className="group-edit-save-btn"
            >
              <span className="group-edit-save-btn__icon" aria-hidden>
                <Check className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <span>
                {loading
                  ? "Enregistrement…"
                  : isConvert
                    ? "Créer le groupe"
                    : "Enregistrer le groupe"}
              </span>
            </button>
            {!isConvert ? (
              <button
                type="button"
                disabled={loading || deleting}
                onClick={() => void remove()}
                className="group-edit-delete-btn"
              >
                {deleting ? "Suppression…" : "Supprimer le groupe"}
              </button>
            ) : null}
          </footer>
        </AppSheetBody>
      </div>

      {block ? (
        <CreateHabitModal
          open={createHabitOpen}
          onClose={() => {
            setCreateHabitOpen(false);
            router.refresh();
          }}
          initialBlockId={block.id}
        />
      ) : null}
    </>
  );
}
