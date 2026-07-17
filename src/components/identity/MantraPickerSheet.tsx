"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import {
  MANTRA_CATEGORY_LABELS,
  MANTRA_CATEGORY_ORDER,
  MANTRA_PRESETS,
  searchMantraPresets,
  type MantraCategory,
  type MantraPreset,
} from "@/lib/mantra-presets";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type MantraPickerSheetProps = {
  open: boolean;
  value: string;
  onClose: () => void;
  onSave: (text: string) => void;
};

export function MantraPickerSheet({
  open,
  value,
  onClose,
  onSave,
}: MantraPickerSheetProps) {
  const [category, setCategory] = useState<MantraCategory>("quotidien");
  const [draft, setDraft] = useState(value);
  const [customMode, setCustomMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const searchActive = searchQuery.trim().length > 0;

  const presets = useMemo(
    () => MANTRA_PRESETS.filter((m) => m.category === category),
    [category],
  );

  const searchResults = useMemo(
    () => searchMantraPresets(searchQuery),
    [searchQuery],
  );

  const visiblePresets = searchActive ? searchResults : presets;

  useEffect(() => {
    if (open) {
      setDraft(value);
      setCustomMode(false);
      setCategory("quotidien");
      setSearchQuery("");
    }
  }, [open, value]);

  useHideBottomNav(open);

  if (!open) return null;

  function saveCustom() {
    onSave(draft.trim());
    onClose();
  }

  function pickPreset(text: string) {
    onSave(text);
    onClose();
  }

  function openCustomMode(prefill = "") {
    setCustomMode(true);
    setDraft(prefill || value);
    setSearchQuery("");
  }

  function renderPreset(preset: MantraPreset) {
    const selected = value.trim() === preset.text.trim();

    return (
      <button
        key={preset.id}
        type="button"
        onClick={() => pickPreset(preset.text)}
        className={[
          "mantra-picker-option",
          selected ? "mantra-picker-option--selected" : "",
        ].join(" ")}
      >
        <span className="mantra-picker-option__content min-w-0 flex-1 text-left">
          <span className="mantra-picker-option__text">{preset.text}</span>
          {preset.source ? (
            <span className="mantra-picker-option__source">{preset.source}</span>
          ) : null}
        </span>
        {selected ? (
          <Check
            className="mantra-picker-option__check h-4 w-4 shrink-0"
            strokeWidth={2.5}
            aria-hidden
          />
        ) : null}
      </button>
    );
  }

  return (
    <div className="mantra-picker-overlay glass-overlay motion-sheet-host fixed inset-0 z-[230] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="absolute inset-0"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody
        expanded
        className="mantra-picker-sheet flex w-full flex-col overflow-hidden rounded-t-[28px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mantra-picker-title"
      >
        <div className="mantra-picker-sheet__content relative z-[1] flex min-h-0 flex-1 flex-col">
          <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-white/20" />
          <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4">
            <h2
              id="mantra-picker-title"
              className="mantra-picker-sheet__title text-lg font-semibold"
            >
              Choisir un mantra
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="mantra-picker-sheet__close flex h-9 w-9 items-center justify-center rounded-full"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mantra-picker-search px-4 pb-3">
            <Search
              className="mantra-picker-search__icon"
              strokeWidth={2}
              aria-hidden
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCustomMode(false);
              }}
              placeholder="Je recherche : Socrate, Matrix, sérénité…"
              className="mantra-picker-search__input"
              aria-label="Rechercher un mantra"
            />
          </div>

          {!searchActive ? (
            <div className="mantra-picker-tabs px-4">
              {MANTRA_CATEGORY_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setCategory(id);
                    setCustomMode(false);
                  }}
                  className={[
                    "mantra-picker-tab",
                    category === id && !customMode
                      ? "mantra-picker-tab--active"
                      : "",
                  ].join(" ")}
                >
                  {MANTRA_CATEGORY_LABELS[id]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => openCustomMode()}
                className={[
                  "mantra-picker-tab",
                  customMode ? "mantra-picker-tab--active" : "",
                ].join(" ")}
              >
                Personnalisé
              </button>
            </div>
          ) : null}

          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            {customMode ? (
              <div className="flex flex-col gap-3 pt-2">
                <textarea
                  className="mantra-picker-custom__input w-full resize-none rounded-2xl px-4 py-3 text-sm focus:outline-none"
                  rows={5}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Écris une phrase qui te motive, te résume ou t'accompagne dans cette étape de ta vie…"
                  autoFocus
                />
                <button
                  type="button"
                  disabled={!draft.trim()}
                  onClick={saveCustom}
                  className="btn-primary w-full px-4 py-2.5 text-sm disabled:opacity-50"
                >
                  Enregistrer mon mantra
                </button>
              </div>
            ) : searchActive ? (
              <div className="flex flex-col gap-2 pt-2">
                {visiblePresets.length > 0 ? (
                  visiblePresets.map(renderPreset)
                ) : (
                  <div className="mantra-picker-empty flex flex-col gap-3 pt-2">
                    <p className="mantra-picker-empty__text text-sm">
                      Aucun mantra pour « {searchQuery.trim()} ».
                    </p>
                    <button
                      type="button"
                      onClick={() => openCustomMode(searchQuery.trim())}
                      className="mantra-picker-empty__cta"
                    >
                      Créer mon mantra
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                {visiblePresets.map(renderPreset)}
              </div>
            )}
          </div>
        </div>
      </AppSheetBody>
    </div>
  );
}
