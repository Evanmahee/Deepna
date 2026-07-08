"use client";

import { Shield } from "lucide-react";
import { FormSection, SheetHeader } from "@/components/today/HabitFormUi";
import {
  HABIT_PRIORITY_OPTIONS,
  type HabitPriority,
} from "@/lib/habit-template-defaults";

type Props = {
  priority: HabitPriority;
  onSelect: (p: HabitPriority) => void;
  onBack: () => void;
};

export function HabitPriorityPicker({ priority, onSelect, onBack }: Props) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SheetHeader title="Priorité" onLeft={onBack} leftLabel="Retour" />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <FormSection>
          {HABIT_PRIORITY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onSelect(opt.id);
                onBack();
              }}
              className="flex w-full items-center gap-3 px-3 py-3.5 text-left transition-colors hover:bg-white/[0.04]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                <Shield className="h-4 w-4" strokeWidth={2} />
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-2 text-base text-white">
                <span className={`h-2.5 w-2.5 rounded-full ${opt.dotClass}`} aria-hidden />
                {opt.label}
              </span>
              {priority === opt.id ? (
                <span className="text-sm text-emerald-400">Sélectionné</span>
              ) : null}
            </button>
          ))}
        </FormSection>
      </div>
    </div>
  );
}
