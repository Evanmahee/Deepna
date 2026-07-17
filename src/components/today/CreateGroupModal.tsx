"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState, startTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Check, Clock, Folder, Search, Sparkles } from "lucide-react";
import { CreateGroupExistingRow } from "@/components/today/CreateGroupExistingRow";
import { TIME_BLOCK_SUGGESTIONS, type TimeBlockSuggestion } from "@/lib/time-block-suggestions";
import { fetchErrorMessage, isBenignFetchError } from "@/lib/fetch-utils";
import { authedFetch, formatApiError } from "@/lib/ensure-server-session";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useMounted } from "@/lib/use-mounted";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import type { TimeBlockRow } from "@/types/today";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";

type CreateGroupModalProps = {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
};

export type CreateGroupSheetContentProps = {
  onBack: () => void;
  onClose?: () => void;
  embedded?: boolean;
  existingBlocks?: TimeBlockRow[];
  selectedBlockId?: string;
  onSelectExisting?: (blockId: string) => void;
  onCreated?: (blockId: string) => void | Promise<void>;
  saveLabel?: string;
};

const DEFAULT_SUGGESTION = TIME_BLOCK_SUGGESTIONS[0];
const EMPTY_TIME_BLOCKS: TimeBlockRow[] = [];

function filterGroupSuggestions(query: string): TimeBlockSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return TIME_BLOCK_SUGGESTIONS;
  return TIME_BLOCK_SUGGESTIONS.filter((suggestion) => {
    const haystack = [
      suggestion.title,
      suggestion.section,
      ...(suggestion.keywords ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

function visibleSuggestions(query: string): TimeBlockSuggestion[] {
  const filtered = filterGroupSuggestions(query);
  if (query.trim()) return filtered;
  return filtered.filter((suggestion) => suggestion.section === "Moments de la journée");
}

function GroupCreateSection({
  title,
  icon,
  iconClassName,
  children,
}: {
  title: string;
  icon: ReactNode;
  iconClassName: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-5">
      <h3 className="mb-2.5 flex items-center gap-2 px-0.5">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
        >
          {icon}
        </span>
        <span className="text-sm font-semibold text-white">{title}</span>
      </h3>
      {children}
    </section>
  );
}

export function CreateGroupSheetContent({
  onBack,
  onClose,
  embedded = false,
  existingBlocks = EMPTY_TIME_BLOCKS,
  selectedBlockId = "",
  onSelectExisting,
  onCreated,
  saveLabel = "Créer le groupe",
}: CreateGroupSheetContentProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [label, setLabel] = useState(DEFAULT_SUGGESTION.title);
  const [start, setStart] = useState(DEFAULT_SUGGESTION.starts_at);
  const [end, setEnd] = useState(DEFAULT_SUGGESTION.ends_at);
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<string | null>(
    DEFAULT_SUGGESTION.id,
  );
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loadedBlocks, setLoadedBlocks] = useState<TimeBlockRow[]>(existingBlocks);

  const resolvedExistingBlocks = loadedBlocks.length > 0 ? loadedBlocks : existingBlocks;

  const existingBlocksKey = useMemo(
    () => existingBlocks.map((b) => b.id).join(","),
    [existingBlocks],
  );

  const displayedSuggestions = useMemo(
    () => visibleSuggestions(query),
    [query],
  );

  useEffect(() => {
    if (existingBlocks.length > 0) {
      setLoadedBlocks(existingBlocks);
      return;
    }
    let cancelled = false;
    const controller = new AbortController();
    void authedFetch("/api/time-blocks", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const j = (await res.json()) as { time_blocks?: TimeBlockRow[] };
        if (!cancelled) setLoadedBlocks(j.time_blocks ?? []);
      })
      .catch((e) => {
        if (!isBenignFetchError(e)) return;
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [existingBlocksKey]);

  useEffect(() => {
    if (embedded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [embedded]);

  function applySuggestion(suggestion: TimeBlockSuggestion) {
    setSelectedSuggestionId(suggestion.id);
    setLabel(suggestion.title);
    setStart(suggestion.starts_at);
    setEnd(suggestion.ends_at);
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
      if (onCreated) {
        await onCreated(j.id);
      } else {
        onClose?.();
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (e) {
      setErr(fetchErrorMessage(e, "Erreur"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`flex min-h-0 flex-1 flex-col`}>
      <header className="grid shrink-0 grid-cols-[2.75rem_1fr_2.75rem] items-center px-4 pb-2 pt-3">
        <button
          type="button"
          onClick={onBack}
          className="glass-dark flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20 active:scale-95"
          aria-label="Retour"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <h2 className="truncate text-center text-lg font-semibold text-white">Nouveau groupe</h2>
        <span aria-hidden className="h-11 w-11" />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p className="mb-4 px-0.5 text-center text-xs leading-relaxed text-neutral-500">
          Choisis un groupe existant ou crée-en un nouveau
        </p>

        <CreateGroupExistingRow
          blocks={resolvedExistingBlocks}
          selectedBlockId={selectedBlockId}
          onSelect={onSelectExisting}
        />

        <div className="create-group-new-panel">
          <div className="create-group-new-panel__head">
            <span className="create-group-new-panel__badge">Nouveau</span>
            <p className="create-group-new-panel__title">Créer un groupe</p>
          </div>
          <p className="create-group-new-panel__hint">
            Saisis un nom et des horaires, ou choisis une suggestion ci-dessous.
          </p>

          <label className="glass-dark-subtle mb-4 flex h-12 items-center gap-2.5 rounded-2xl px-3.5">
            <Search className="h-4 w-4 shrink-0 text-neutral-500" strokeWidth={2} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex. matin, travail, sport, soir…"
              className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
            />
          </label>

          <GroupCreateSection
            title="Nom du groupe"
            icon={<Folder className="h-4 w-4 text-violet-300" strokeWidth={2.2} />}
            iconClassName="bg-violet-500/20"
          >
            <div className="glass-dark-subtle rounded-2xl px-3.5 py-3">
              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                Nom
              </label>
              <input
                value={label}
                onChange={(e) => {
                  setLabel(e.target.value);
                  setSelectedSuggestionId(null);
                }}
                className="w-full bg-transparent text-base font-semibold text-white placeholder:text-neutral-500 focus:outline-none"
                placeholder="Matin, Soir, Travail…"
              />
            </div>
          </GroupCreateSection>

          <GroupCreateSection
            title="Suggestions"
            icon={<Sparkles className="h-4 w-4 text-primary" strokeWidth={2.2} />}
            iconClassName="bg-primary/20"
          >
            {displayedSuggestions.length === 0 ? (
              <p className="habit-templates-empty px-0.5">Aucune suggestion trouvée.</p>
            ) : (
              <div className="glass-dark-subtle rounded-2xl p-3">
                <div className="flex flex-wrap gap-2">
                  {displayedSuggestions.map((suggestion) => {
                    const active = selectedSuggestionId === suggestion.id;
                    return (
                      <button
                        key={suggestion.id}
                        type="button"
                        onClick={() => applySuggestion(suggestion)}
                        className={[
                          "flex items-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-semibold leading-tight transition-all active:scale-[0.98]",
                          active
                            ? "border-sky-400/45 bg-sky-500/15 text-sky-100"
                            : "border-white/10 bg-white/[0.04] text-neutral-400 hover:bg-white/[0.08]",
                        ].join(" ")}
                      >
                        {active ? (
                          <Check className="h-3 w-3 shrink-0" strokeWidth={2.5} aria-hidden />
                        ) : (
                          <span className="text-sm leading-none" aria-hidden>
                            <HabitEmojiDisplay emoji={suggestion.icon_emoji} size={20} />
                          </span>
                        )}
                        {suggestion.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </GroupCreateSection>

          <GroupCreateSection
            title="Horaires"
            icon={<Clock className="h-4 w-4 text-amber-300" strokeWidth={2.2} />}
            iconClassName="bg-amber-500/20"
          >
            <div className="glass-dark-subtle rounded-2xl p-3">
              <div className="create-group-schedule-grid">
                <label className="create-group-schedule-col">
                  <span className="create-group-schedule-col__label">Début</span>
                  <div className="create-group-time-field">
                    <input
                      type="time"
                      value={start}
                      onChange={(e) => {
                        setStart(e.target.value);
                        setSelectedSuggestionId(null);
                      }}
                      className="create-group-time-field__input"
                      aria-label="Heure de début"
                    />
                    <Clock
                      className="create-group-time-field__clock"
                      strokeWidth={2}
                      aria-hidden
                    />
                  </div>
                </label>
                <span className="create-group-schedule-arrow" aria-hidden>
                  →
                </span>
                <label className="create-group-schedule-col">
                  <span className="create-group-schedule-col__label">Fin</span>
                  <div className="create-group-time-field">
                    <input
                      type="time"
                      value={end}
                      onChange={(e) => {
                        setEnd(e.target.value);
                        setSelectedSuggestionId(null);
                      }}
                      className="create-group-time-field__input"
                      aria-label="Heure de fin"
                    />
                    <Clock
                      className="create-group-time-field__clock"
                      strokeWidth={2}
                      aria-hidden
                    />
                  </div>
                </label>
              </div>
            </div>
          </GroupCreateSection>
        </div>

        {err ? (
          <p className="pb-2 text-center text-sm text-rose-400">{err}</p>
        ) : null}
      </div>

      <div className="shrink-0 space-y-2 border-t border-white/[0.06] px-4 pb-8 pt-3">
        <button
          type="button"
          disabled={loading || !label.trim()}
          onClick={() => void submit()}
          className="glass-primary w-full rounded-2xl py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {loading ? "Création…" : saveLabel}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-medium text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          Annuler
        </button>
      </div>
    </div>
  );
}

function CreateGroupModalForm({
  onClose,
  onBack,
}: {
  onClose: () => void;
  onBack?: () => void;
}) {
  useHideBottomNav();

  return (
    <div className="motion-sheet-host fixed inset-0 z-[200] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody expanded className="flex w-full flex-col overflow-hidden rounded-t-[32px]">
        <CreateGroupSheetContent
          onBack={onBack ?? onClose}
          onClose={onClose}
        />
      </AppSheetBody>
    </div>
  );
}

export function CreateGroupModal({ open, onClose, onBack }: CreateGroupModalProps) {
  const mounted = useMounted();
  if (!open || !mounted) return null;
  return createPortal(
    <CreateGroupModalForm onClose={onClose} onBack={onBack} />,
    document.body,
  );
}
