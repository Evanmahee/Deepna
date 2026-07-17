"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import {
  TODO_SECTION_EMOJI_OPTIONS,
  TODO_SECTION_EMOJI_QUICK,
  TODO_SECTION_PRESETS,
  TODO_SECTION_QUICK_PRESETS,
  type TodoSectionPreset,
} from "@/lib/todo-section-titles";
import { triggerMotionHaptic } from "@/lib/motion-haptics";

type TodoSectionIdentityFieldsProps = {
  title: string;
  onTitleChange: (value: string) => void;
  emoji: string;
  onEmojiChange: (value: string) => void;
  onApplyPreset?: (preset: TodoSectionPreset) => void;
  /** all = réglages ; presets = liste d'exemples ; custom = titre + emoji */
  variant?: "all" | "presets" | "custom";
  onSelectionFeedback?: () => void;
};

export function TodoSectionIdentityFields({
  title,
  onTitleChange,
  emoji,
  onEmojiChange,
  onApplyPreset,
  variant = "all",
  onSelectionFeedback,
}: TodoSectionIdentityFieldsProps) {
  const [showAllPresets, setShowAllPresets] = useState(false);
  const [showAllEmojis, setShowAllEmojis] = useState(false);
  const [flashPresetTitle, setFlashPresetTitle] = useState<string | null>(null);

  const visiblePresets = showAllPresets
    ? TODO_SECTION_PRESETS
    : TODO_SECTION_QUICK_PRESETS;
  const hasMorePresets = TODO_SECTION_PRESETS.length > TODO_SECTION_QUICK_PRESETS.length;

  const visibleEmojis = showAllEmojis
    ? TODO_SECTION_EMOJI_OPTIONS
    : TODO_SECTION_EMOJI_QUICK;
  const hasMoreEmojis = TODO_SECTION_EMOJI_OPTIONS.length > TODO_SECTION_EMOJI_QUICK.length;

  function applyPreset(preset: TodoSectionPreset) {
    triggerMotionHaptic("light");
    onTitleChange(preset.title);
    onEmojiChange(preset.emoji);
    onApplyPreset?.(preset);
    onSelectionFeedback?.();
    setFlashPresetTitle(preset.title);
    window.setTimeout(() => setFlashPresetTitle(null), 420);
  }

  function pickEmoji(next: string) {
    if (next === emoji) return;
    triggerMotionHaptic("light");
    onEmojiChange(next);
    onSelectionFeedback?.();
  }

  const showTitle = variant === "all" || variant === "custom";
  const showPresets = variant === "all" || variant === "presets";
  const showEmoji = variant === "all" || variant === "custom";

  return (
    <>
      {showTitle ? (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-3">
          <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            Titre de la section
          </label>
          <input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            maxLength={40}
            className="w-full bg-transparent text-base font-semibold text-white placeholder:text-neutral-500 focus:outline-none"
            aria-label="Titre de la section"
            placeholder="Ex. À faire, Mission, Tâches…"
          />
        </div>
      ) : null}

      {showPresets ? (
        <>
          <p className={`team-settings-section-label ${showTitle ? "mt-4" : ""}`}>Exemples</p>
      <ul className="team-settings-shares mt-2">
        {visiblePresets.map((preset) => {
          const selected = title === preset.title && emoji === preset.emoji;
          return (
            <li key={preset.title}>
              <button
                type="button"
                onClick={() => applyPreset(preset)}
                className={`team-settings-share-row team-settings-share-row--habit w-full text-left ${
                  selected ? "ring-1 ring-primary/40" : ""
                } ${flashPresetTitle === preset.title ? "todo-section-preset-pick" : ""}`}
              >
                <span
                  className="team-settings-share-icon team-settings-share-icon--habit"
                  aria-hidden
                >
                  <HabitEmojiDisplay emoji={preset.emoji} size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="team-settings-share-title truncate">{preset.title}</p>
                  <p className="team-settings-share-kind team-settings-share-kind--habit">
                    Suggestion
                  </p>
                </div>
              </button>
            </li>
          );
        })}
        {hasMorePresets && !showAllPresets ? (
          <li>
            <button
              type="button"
              onClick={() => {
                triggerMotionHaptic("light");
                setShowAllPresets(true);
              }}
              className="team-settings-share-row team-settings-share-row--habit w-full text-left"
            >
              <span
                className="team-settings-share-icon team-settings-share-icon--habit flex items-center justify-center text-lg font-semibold text-primary-glow"
                aria-hidden
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="team-settings-share-title">Plus d&apos;exemples</p>
                <p className="team-settings-share-kind team-settings-share-kind--habit">
                  Administratif, Travail, Maison…
                </p>
              </div>
            </button>
          </li>
        ) : null}
      </ul>
        </>
      ) : null}

      {showEmoji ? (
        <>
      <p className={`team-settings-section-label ${showTitle || showPresets ? "mt-4" : ""}`}>Emoji</p>
      <div className="mt-2 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
        <div className="team-settings-emoji-grid !mt-0">
          {visibleEmojis.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => pickEmoji(e)}
              className={`team-settings-emoji-btn ${
                emoji === e ? "team-settings-emoji-btn--selected" : ""
              }`}
              aria-label={`Emoji ${e}`}
              aria-pressed={emoji === e}
            >
              <HabitEmojiDisplay emoji={e} size={20} />
            </button>
          ))}
          {hasMoreEmojis && !showAllEmojis ? (
            <button
              type="button"
              onClick={() => {
                triggerMotionHaptic("light");
                setShowAllEmojis(true);
              }}
              className="team-settings-emoji-btn text-lg font-semibold text-primary-glow"
              aria-label="Plus d'emojis"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden />
            </button>
          ) : null}
        </div>
      </div>
        </>
      ) : null}
    </>
  );
}
