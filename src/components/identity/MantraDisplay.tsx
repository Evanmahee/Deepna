"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import {
  DEFAULT_MANTRA,
  formatMantraQuote,
} from "@/lib/mantra-presets";
import { MantraPickerSheet } from "@/components/identity/MantraPickerSheet";

type MantraDisplayProps = {
  value: string;
  onChange: (value: string) => void;
  variant?: "default" | "profile";
};

export function MantraDisplay({
  value,
  onChange,
  variant = "default",
}: MantraDisplayProps) {
  const [editing, setEditing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [draft, setDraft] = useState(value);

  const isProfile = variant === "profile";
  const displayText = value.trim() || DEFAULT_MANTRA;
  const quote = formatMantraQuote(displayText);

  function save() {
    onChange(draft);
    setEditing(false);
  }

  function cancel() {
    setDraft(value);
    setEditing(false);
  }

  function openPicker() {
    setPickerOpen(true);
  }

  if (isProfile) {
    return (
      <>
        <section className="profile-mantra-card">
          <button
            type="button"
            onClick={openPicker}
            className="profile-mantra-edit-btn"
            aria-label="Modifier le mantra"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
          <p className="profile-section-label">Mon mantra</p>
          <button
            type="button"
            onClick={openPicker}
            className="profile-mantra-quote w-full text-left"
          >
            {quote}
          </button>
        </section>

        <MantraPickerSheet
          open={pickerOpen}
          value={value}
          onClose={() => setPickerOpen(false)}
          onSave={onChange}
        />
      </>
    );
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-2">
        <textarea
          className="w-full resize-none rounded-2xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-primary/40 focus:outline-none"
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Écris une phrase qui te motive ou te résume…"
          autoFocus
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={save}
            className="flex-1 rounded-xl bg-primary py-2 text-sm font-medium text-white hover:bg-primary-deep"
          >
            Sauvegarder
          </button>
          <button
            type="button"
            onClick={cancel}
            className="flex-1 rounded-xl bg-white/5 py-2 text-sm text-white/60 hover:bg-white/10"
          >
            Annuler
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      className="w-full rounded-2xl border border-white/10 bg-surface px-4 py-3 text-left text-sm italic text-white/80 transition-colors hover:border-white/20"
    >
      {value || "Tape ici une phrase qui te motive ou te résume…"}
    </button>
  );
}
