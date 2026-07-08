"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import {
  MANTRA_CATEGORY_LABELS,
  MANTRA_CATEGORY_ORDER,
  MANTRA_PRESETS,
  type MantraCategory,
} from "@/lib/mantra-presets";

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

  const presets = useMemo(
    () => MANTRA_PRESETS.filter((m) => m.category === category),
    [category],
  );

  useEffect(() => {
    if (open) {
      setDraft(value);
      setCustomMode(false);
      setCategory("quotidien");
    }
  }, [open, value]);

  if (!open) return null;

  function saveCustom() {
    onSave(draft.trim());
    onClose();
  }

  function pickPreset(text: string) {
    onSave(text);
    onClose();
  }

  return (
    <div className="glass-overlay fixed inset-0 z-[230] flex flex-col justify-end">
      <button
        type="button"
        className="absolute inset-0"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div
        className="glass-sheet-dark relative z-10 flex max-h-[88vh] w-full flex-col rounded-t-[28px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mantra-picker-title"
      >
        <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-white/20" />
        <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4">
          <h2 id="mantra-picker-title" className="text-lg font-semibold text-white">
            Choisir un mantra
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-neutral-300 hover:bg-white/12 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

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
                category === id && !customMode ? "mantra-picker-tab--active" : "",
              ].join(" ")}
            >
              {MANTRA_CATEGORY_LABELS[id]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCustomMode(true)}
            className={[
              "mantra-picker-tab",
              customMode ? "mantra-picker-tab--active" : "",
            ].join(" ")}
          >
            Personnalisé
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {customMode ? (
            <div className="flex flex-col gap-3 pt-2">
              <textarea
                className="w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-primary/40 focus:outline-none"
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
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              {presets.map((preset) => {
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
                    <span className="min-w-0 flex-1 text-left text-sm leading-relaxed text-white/90">
                      {preset.text}
                    </span>
                    {selected ? (
                      <Check className="h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} />
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
