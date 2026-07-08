"use client";

import { useState } from "react";
import {
  HABIT_QUICK_PICK_COLORS,
  habitColorLabel,
  normalizeHabitColor,
} from "@/lib/habit-colors";
import { HabitCardPreview } from "@/components/today/HabitCardPreview";
import { FormSection, SheetHeader } from "@/components/today/HabitFormUi";

type Props = {
  color: string;
  emoji: string;
  name?: string;
  onSelect: (hex: string) => void;
  onBack: () => void;
  onSave?: () => void;
  saveDisabled?: boolean;
  saveLoading?: boolean;
};

export function HabitColorPicker({
  color,
  emoji,
  name,
  onSelect,
  onBack,
  onSave,
  saveDisabled,
  saveLoading,
}: Props) {
  const normalizedColor = normalizeHabitColor(color);
  const [draft, setDraft] = useState(normalizedColor);
  const [prevColor, setPrevColor] = useState(color);
  if (color !== prevColor) {
    setPrevColor(color);
    setDraft(normalizedColor);
  }
  const previewEmoji = emoji || "⭐";
  const previewName = name?.trim() || "Nom de l'habitude";

  function confirm() {
    onSelect(draft);
    if (onSave) {
      onSave();
      return;
    }
    onBack();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SheetHeader
        title="Couleur"
        onLeft={onBack}
        leftLabel="Retour"
        onRight={onSave ? confirm : undefined}
        rightDisabled={saveDisabled}
        rightLoading={saveLoading}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <div className="mb-6">
          <HabitCardPreview emoji={previewEmoji} name={previewName} color={draft} />
          <p className="mt-3 text-center text-sm text-neutral-500">
            Aperçu de la carte · {habitColorLabel(draft)}
          </p>
        </div>

        <FormSection title="Palette">
          <div className="grid grid-cols-6 gap-3 px-3 py-4">
            {HABIT_QUICK_PICK_COLORS.map((hex) => {
              const selected = hex.toUpperCase() === draft.toUpperCase();
              return (
                <button
                  key={hex}
                  type="button"
                  aria-label={habitColorLabel(hex)}
                  aria-pressed={selected}
                  onClick={() => setDraft(hex)}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span
                    className={`h-11 w-11 rounded-full border transition-transform active:scale-95 ${
                      selected
                        ? "border-white ring-2 ring-white ring-offset-2 ring-offset-black"
                        : "border-white/20"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                </button>
              );
            })}
          </div>
        </FormSection>

        <button
          type="button"
          onClick={confirm}
          className="mt-6 w-full rounded-2xl bg-white py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90 active:scale-[0.99]"
        >
          Terminé
        </button>
      </div>
    </div>
  );
}
