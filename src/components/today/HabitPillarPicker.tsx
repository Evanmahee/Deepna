"use client";

import { HABIT_PILLARS, PILLAR_LABELS, type HabitPillar } from "@/lib/habit-pillars";
import { FormSection, SheetHeader } from "@/components/today/HabitFormUi";

type HabitPillarPickerProps = {
  pillar: HabitPillar;
  onSelect: (pillar: HabitPillar) => void;
  onBack: () => void;
  onSave?: () => void;
  saveDisabled?: boolean;
  saveLoading?: boolean;
};

const PILLAR_EMOJI: Record<HabitPillar, string> = {
  corps: "💪",
  mental: "🧠",
  nutrition: "🥗",
  sommeil: "😴",
  productivite: "⚡",
};

export function HabitPillarPicker({
  pillar,
  onSelect,
  onBack,
  onSave,
  saveDisabled,
  saveLoading,
}: HabitPillarPickerProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SheetHeader
        title="Catégorie"
        onLeft={onBack}
        leftLabel="Retour"
        onRight={onSave}
        rightDisabled={saveDisabled}
        rightLoading={saveLoading}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <FormSection title="Pilier">
          <ul className="space-y-1 px-1 py-2">
            {HABIT_PILLARS.map((p) => {
              const selected = p === pillar;
              return (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => onSelect(p)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                      selected
                        ? "bg-primary/15 text-white ring-1 ring-primary/40"
                        : "text-neutral-300 hover:bg-white/5"
                    }`}
                  >
                    <span className="text-xl" aria-hidden>
                      {PILLAR_EMOJI[p]}
                    </span>
                    <span className="text-sm font-medium">{PILLAR_LABELS[p]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </FormSection>
      </div>
    </div>
  );
}
