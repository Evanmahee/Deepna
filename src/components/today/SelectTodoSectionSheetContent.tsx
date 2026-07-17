"use client";

import { useEffect, useState } from "react";
import { FolderOpen, Pencil, Sparkles } from "lucide-react";
import { TodoSectionExistingRow } from "@/components/today/TodoSectionExistingRow";
import { TodoSectionIdentityFields } from "@/components/today/TodoSectionIdentityFields";
import {
  createTodoSectionGroup,
  findOrCreateTodoSectionFromPreset,
  getDefaultTodoSectionId,
  readTodoSectionGroup,
  readTodoSectionGroups,
  showTodoSection,
  type TodoSectionGroup,
} from "@/lib/todo-section-groups";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { useFeedback } from "@/lib/use-feedback";

function SectionPreviewCard({
  emoji,
  title,
  flash,
  onFlashEnd,
  hint,
}: {
  emoji: string;
  title: string;
  flash: boolean;
  onFlashEnd: () => void;
  hint?: string;
}) {
  const displayTitle = title.trim() || "À faire";

  return (
    <div
      className={`glass-dark-subtle mb-4 overflow-hidden rounded-2xl ${
        flash ? "todo-section-preview-card--flash" : ""
      }`}
      onAnimationEnd={flash ? onFlashEnd : undefined}
    >
      <div className="flex w-full items-center gap-3 p-3.5">
        <span
          key={emoji}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-amber-400/30 bg-amber-500/15 text-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${
            flash ? "todo-section-preview-emoji--pop" : ""
          }`}
          aria-hidden
        >
          {emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p
            key={displayTitle}
            className={`truncate text-base font-semibold text-white ${
              flash ? "todo-section-preview-title--pop" : ""
            }`}
          >
            {displayTitle}
          </p>
          <p className="mt-0.5 text-xs text-neutral-500">
            {hint ?? "La tâche sera ajoutée dans cette section"}
          </p>
        </div>
      </div>
    </div>
  );
}

type SelectTodoSectionSheetContentProps = {
  onBack: () => void;
  initialSectionId?: string;
  onConfirmed?: (section: { id: string; title: string; emoji: string }) => void;
};

type SectionTab = "existing" | "presets" | "custom";

function sectionFromId(id: string): TodoSectionGroup | null {
  return readTodoSectionGroup(id);
}

export function SelectTodoSectionSheetContent({
  onBack,
  initialSectionId,
  onConfirmed,
}: SelectTodoSectionSheetContentProps) {
  const { showToast } = useFeedback();
  const defaultId = initialSectionId || getDefaultTodoSectionId();
  const initialSection = sectionFromId(defaultId);

  const [sections, setSections] = useState(() => readTodoSectionGroups());
  const [selectedSectionId, setSelectedSectionId] = useState(defaultId);
  const [title, setTitle] = useState(initialSection?.title ?? "À faire");
  const [emoji, setEmoji] = useState(initialSection?.emoji ?? "✅");
  const [tab, setTab] = useState<SectionTab>("existing");
  const [previewFlash, setPreviewFlash] = useState(false);

  useEffect(() => {
    setSections(readTodoSectionGroups());
  }, []);

  function triggerPreviewFeedback() {
    setPreviewFlash(false);
    window.requestAnimationFrame(() => setPreviewFlash(true));
  }

  function applySectionSelection(section: TodoSectionGroup) {
    setSelectedSectionId(section.id);
    setTitle(section.title);
    setEmoji(section.emoji);
    triggerPreviewFeedback();
  }

  function handleSelectExisting(sectionId: string) {
    const section = sectionFromId(sectionId);
    if (!section) return;
    triggerMotionHaptic("light");
    applySectionSelection(section);
  }

  function handleConfirm() {
    triggerMotionHaptic("medium");
    let section: TodoSectionGroup | null = null;

    if (tab === "existing") {
      section = sectionFromId(selectedSectionId);
      if (!section) {
        showToast("Choisis une section", { type: "error" });
        return;
      }
    } else {
      const trimmed = title.trim();
      if (trimmed.length < 1) {
        showToast("Choisis un titre de section", { type: "error" });
        return;
      }
      section =
        tab === "custom"
          ? createTodoSectionGroup({ title: trimmed, emoji })
          : findOrCreateTodoSectionFromPreset({ title: trimmed, emoji });
      setSections(readTodoSectionGroups());
    }

    showTodoSection(section.id);
    onConfirmed?.({
      id: section.id,
      title: section.title,
      emoji: section.emoji,
    });
    showToast("Section choisie", { type: "success" });
    onBack();
  }

  function selectTab(next: SectionTab) {
    if (next === tab) return;
    triggerMotionHaptic("light");
    setTab(next);
    if (next === "existing" && selectedSectionId) {
      const section = sectionFromId(selectedSectionId);
      if (section) {
        setTitle(section.title);
        setEmoji(section.emoji);
      }
    }
  }

  const visibleSections = sections.filter((s) => !s.hidden);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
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
        <h2 className="truncate text-center text-lg font-semibold text-white">Section de tâches</h2>
        <span aria-hidden className="h-11 w-11" />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p className="mb-4 px-0.5 text-center text-xs leading-relaxed text-neutral-500">
          Choisis une section existante ou crée-en une nouvelle pour cette tâche.
        </p>

        <SectionPreviewCard
          emoji={emoji}
          title={title}
          flash={previewFlash}
          onFlashEnd={() => setPreviewFlash(false)}
        />

        <div className="habit-templates-sheet__tabs-wrap mb-4">
          <div className="habit-templates-sheet__tabs" role="tablist" aria-label="Type de section">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "existing"}
              onClick={() => selectTab("existing")}
              className={`habit-templates-tab ${tab === "existing" ? "habit-templates-tab--active" : ""}`}
            >
              <FolderOpen className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>Existantes</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "presets"}
              onClick={() => selectTab("presets")}
              className={`habit-templates-tab ${tab === "presets" ? "habit-templates-tab--active" : ""}`}
            >
              <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>Exemples</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "custom"}
              onClick={() => selectTab("custom")}
              className={`habit-templates-tab ${tab === "custom" ? "habit-templates-tab--active" : ""}`}
            >
              <Pencil className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>Créer</span>
            </button>
          </div>
        </div>

        {tab === "existing" ? (
          <TodoSectionExistingRow
            sections={visibleSections}
            selectedSectionId={selectedSectionId}
            onSelect={handleSelectExisting}
          />
        ) : null}

        {tab === "presets" ? (
          <div className="glass-dark-subtle rounded-2xl p-3.5">
            <TodoSectionIdentityFields
              title={title}
              onTitleChange={setTitle}
              emoji={emoji}
              onEmojiChange={setEmoji}
              variant="presets"
              onSelectionFeedback={triggerPreviewFeedback}
            />
          </div>
        ) : null}

        {tab === "custom" ? (
          <div className="create-group-new-panel">
            <div className="create-group-new-panel__head">
              <span className="create-group-new-panel__badge">Nouveau</span>
              <p className="create-group-new-panel__title">Créer une section</p>
            </div>
            <p className="create-group-new-panel__hint">
              Donne un nom et un emoji à ta nouvelle section de tâches.
            </p>
            <TodoSectionIdentityFields
              title={title}
              onTitleChange={setTitle}
              emoji={emoji}
              onEmojiChange={setEmoji}
              variant="custom"
              onSelectionFeedback={triggerPreviewFeedback}
            />
          </div>
        ) : null}
      </div>

      <div className="shrink-0 space-y-2 border-t border-white/[0.06] px-4 pb-8 pt-3">
        <button
          type="button"
          onClick={handleConfirm}
          className="glass-primary w-full rounded-2xl py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Valider la section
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
