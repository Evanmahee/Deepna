"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import type { TimeBlockRow } from "@/types/today";
import { NEW_TIME_BLOCK } from "@/components/today/habit-form-constants";
import { CreateHabitNewSlotFields } from "@/components/today/CreateHabitNewSlotFields";
import { FormIconBox, FormRow, FormSection, SheetHeader } from "@/components/today/HabitFormUi";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { authedFetch, formatApiError } from "@/lib/ensure-server-session";
import {
  filterSuggestionsWithoutExistingBlocks,
  findBlockForSuggestion,
  formatSuggestionTimeRange,
  groupTimeBlockSuggestionsBySection,
  normalizeGroupTitle,
  searchTimeBlockSuggestions,
  type TimeBlockSuggestion,
} from "@/lib/time-block-suggestions";

type Props = {
  timeBlocks: TimeBlockRow[];
  blockId: string;
  onBlockIdChange: (id: string) => void;
  onTimeBlocksChange?: (blocks: TimeBlockRow[]) => void;
  newLabel: string;
  setNewLabel: (v: string) => void;
  newStart: string;
  setNewStart: (v: string) => void;
  newEnd: string;
  setNewEnd: (v: string) => void;
  onBack: () => void;
  onSave?: () => void;
  saveDisabled?: boolean;
  saveLoading?: boolean;
  /** Titre de la feuille (défaut : Groupe). */
  headerTitle?: string;
  /** Texte sous le titre. */
  intro?: string;
  /** Masque « Aucun groupe » (ex. après création d'habitude). */
  hideUnassigned?: boolean;
  /** Si défini, appelé avec l'id du groupe après sélection / création. */
  onAssign?: (blockId: string) => void | Promise<void>;
};

function SuggestionRow({
  suggestion,
  selected,
  loading,
  disabled,
  onSelect,
}: {
  suggestion: TimeBlockSuggestion;
  selected: boolean;
  loading: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={`flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-white/[0.04] disabled:opacity-60 ${
        selected ? "bg-white/[0.06]" : ""
      }`}
    >
      <FormIconBox>
        <span className="text-lg leading-none">
          <HabitEmojiDisplay emoji={suggestion.icon_emoji} size={20} />
        </span>
      </FormIconBox>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base text-white">{suggestion.title}</span>
        <span className="block text-xs tabular-nums text-neutral-500">
          {formatSuggestionTimeRange(suggestion.starts_at, suggestion.ends_at)}
        </span>
      </span>
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      ) : selected ? (
        <span className="text-sm text-white">✓</span>
      ) : null}
    </button>
  );
}

export function HabitGroupPicker({
  timeBlocks,
  blockId,
  onBlockIdChange,
  onTimeBlocksChange,
  newLabel,
  setNewLabel,
  newStart,
  setNewStart,
  newEnd,
  setNewEnd,
  onBack,
  onSave,
  saveDisabled,
  saveLoading,
  headerTitle = "Groupe",
  intro,
  hideUnassigned = false,
  onAssign,
}: Props) {
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const existingGroups = useMemo(() => {
    const sorted = [...timeBlocks].sort(
      (a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title, "fr"),
    );
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((b) => {
      const haystack = [
        b.title,
        formatSuggestionTimeRange(b.starts_at, b.ends_at),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q) || normalizeGroupTitle(b.title).includes(q);
    });
  }, [timeBlocks, query]);

  const filtered = useMemo(() => {
    const searched = searchTimeBlockSuggestions(query);
    return filterSuggestionsWithoutExistingBlocks(searched, timeBlocks);
  }, [query, timeBlocks]);
  const grouped = useMemo(() => groupTimeBlockSuggestionsBySection(filtered), [filtered]);

  async function commitBlock(resolvedId: string) {
    onBlockIdChange(resolvedId);
    if (onAssign) {
      setAssigning(true);
      setErr(null);
      try {
        await onAssign(resolvedId);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Erreur");
      } finally {
        setAssigning(false);
      }
      return;
    }
    onBack();
  }

  async function createCustomBlock(): Promise<string> {
    const res = await authedFetch("/api/time-blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newLabel.trim() || "Groupe",
        starts_at: newStart,
        ends_at: newEnd,
        block_date: new Date().toISOString().slice(0, 10),
      }),
    });
    const j = (await res.json()) as { id?: string; error?: string };
    if (!res.ok || !j.id) {
      throw new Error(formatApiError(res, j.error, "Création impossible"));
    }
    const tbRes = await authedFetch("/api/time-blocks");
    const tbJson = (await tbRes.json()) as { time_blocks?: TimeBlockRow[] };
    onTimeBlocksChange?.(tbJson.time_blocks ?? timeBlocks);
    return j.id;
  }

  async function commitCustomBlock() {
    setErr(null);
    setCreatingId("custom");
    try {
      const id = await createCustomBlock();
      await commitBlock(id);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setCreatingId(null);
    }
  }

  function isSuggestionSelected(suggestion: TimeBlockSuggestion): boolean {
    const existing = findBlockForSuggestion(suggestion, timeBlocks);
    if (existing) return blockId === existing.id;
    if (blockId === NEW_TIME_BLOCK) {
      return newLabel.trim().toLowerCase() === suggestion.title.toLowerCase();
    }
    return false;
  }

  async function selectSuggestion(suggestion: TimeBlockSuggestion) {
    setErr(null);
    const existing = findBlockForSuggestion(suggestion, timeBlocks);
    if (existing) {
      await commitBlock(existing.id);
      return;
    }

    setCreatingId(suggestion.id);
    try {
      const res = await authedFetch("/api/time-blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: suggestion.title,
          icon_emoji: suggestion.icon_emoji,
          starts_at: suggestion.starts_at,
          ends_at: suggestion.ends_at,
          block_date: new Date().toISOString().slice(0, 10),
        }),
      });
      const j = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !j.id) {
        throw new Error(formatApiError(res, j.error, "Création impossible"));
      }

      const tbRes = await authedFetch("/api/time-blocks");
      const tbJson = (await tbRes.json()) as { time_blocks?: TimeBlockRow[] };
      onTimeBlocksChange?.(tbJson.time_blocks ?? timeBlocks);
      await commitBlock(j.id);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setCreatingId(null);
    }
  }

  const busy = Boolean(creatingId) || assigning || Boolean(saveLoading);

  const existingGroupsSection =
    existingGroups.length > 0 ? (
      <FormSection title="Mes groupes">
        {existingGroups.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => void commitBlock(b.id)}
            className={`flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-white/[0.04] ${
              blockId === b.id ? "bg-white/[0.06]" : ""
            }`}
          >
            <FormIconBox>
              <span className="text-lg leading-none">
                <HabitEmojiDisplay emoji={b.icon_emoji || "📁"} size={20} />
              </span>
            </FormIconBox>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base text-white">{b.title}</span>
              <span className="block text-xs tabular-nums text-neutral-500">
                {formatSuggestionTimeRange(b.starts_at, b.ends_at)}
              </span>
            </span>
            {blockId === b.id ? <span className="text-sm text-white">✓</span> : null}
          </button>
        ))}
      </FormSection>
    ) : timeBlocks.length > 0 && query.trim() ? (
      <p className="mb-4 px-1 text-center text-sm text-neutral-500">
        Aucun groupe existant pour « {query.trim()} »
      </p>
    ) : null;

  const suggestionsSection = (
    <FormSection title={timeBlocks.length === 0 ? "Créer un groupe" : "Suggestions"}>
      {timeBlocks.length === 0 ? (
        <FormRow
          icon={<Plus className="h-4 w-4" strokeWidth={2.5} />}
          label="Groupe personnalisé"
          showChevron={false}
          onClick={() => onBlockIdChange(NEW_TIME_BLOCK)}
        />
      ) : null}
      {!hideUnassigned ? (
        <button
          type="button"
          onClick={() => {
            onBlockIdChange("");
            onBack();
          }}
          className={`flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-white/[0.04] ${
            blockId === "" ? "bg-white/[0.06]" : ""
          }`}
        >
          <FormIconBox>
            <span className="text-sm text-neutral-400">—</span>
          </FormIconBox>
          <span className="flex-1 text-base text-white">Aucun groupe</span>
          {blockId === "" ? <span className="text-sm text-white">✓</span> : null}
        </button>
      ) : null}

      {grouped.length === 0 ? (
        <p className="px-3 py-6 text-center text-sm text-neutral-500">
          {timeBlocks.length > 0 && !query.trim()
            ? "Tous les modèles suggérés existent déjà — choisis un groupe ci-dessus ou crée-en un."
            : "Aucun résultat"}
        </p>
      ) : (
        grouped.map(({ section, items }) => (
          <div key={section} className="border-t border-white/5 first:border-t-0">
            <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {section}
            </p>
            {items.map((suggestion) => (
              <SuggestionRow
                key={suggestion.id}
                suggestion={suggestion}
                selected={isSuggestionSelected(suggestion)}
                loading={creatingId === suggestion.id}
                disabled={busy}
                onSelect={() => void selectSuggestion(suggestion)}
              />
            ))}
          </div>
        ))
      )}
    </FormSection>
  );

  const customSection = (
    <FormSection title="Personnalisé">
      <FormRow
        icon={<Plus className="h-4 w-4" strokeWidth={2.5} />}
        label="Créer un groupe"
        showChevron={false}
        onClick={() => onBlockIdChange(NEW_TIME_BLOCK)}
      />
    </FormSection>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SheetHeader
        title={headerTitle}
        onLeft={onBack}
        leftLabel={onAssign ? "Plus tard" : "Retour"}
        onRight={onSave}
        rightDisabled={saveDisabled || busy}
        rightLoading={saveLoading || assigning}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        {intro ? (
          <p className="mb-4 text-center text-xs leading-relaxed text-neutral-500">{intro}</p>
        ) : null}
        {timeBlocks.length === 0 ? (
          <div className="mb-4 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3">
            <p className="text-sm font-semibold text-primary-glow">Pas encore de groupe</p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-400">
              Choisis une suggestion ci-dessous ou crée un groupe personnalisé — il sera lié à
              cette habitude.
            </p>
          </div>
        ) : null}

        <label className="mb-4 flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4">
          <Search className="h-4 w-4 shrink-0 text-neutral-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Matin, sport, travail, famille…"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-neutral-500"
          />
        </label>

        {timeBlocks.length > 0 ? existingGroupsSection : null}
        {suggestionsSection}
        {customSection}

        {blockId === NEW_TIME_BLOCK ? (
          <div className="mt-4">
            <CreateHabitNewSlotFields
              newLabel={newLabel}
              setNewLabel={setNewLabel}
              newStart={newStart}
              setNewStart={setNewStart}
              newEnd={newEnd}
              setNewEnd={setNewEnd}
              variant="dark"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => void commitCustomBlock()}
              className="mt-4 w-full rounded-2xl bg-white py-3 text-sm font-semibold text-black disabled:opacity-50"
            >
              {assigning ? "Enregistrement…" : "Valider le groupe"}
            </button>
          </div>
        ) : null}

        {err ? (
          <p className="mt-3 px-1 text-center text-sm text-rose-400">{err}</p>
        ) : null}
      </div>
    </div>
  );
}
