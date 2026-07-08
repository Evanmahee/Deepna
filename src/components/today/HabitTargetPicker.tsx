"use client";

import { FormSection, SheetHeader } from "@/components/today/HabitFormUi";
import { HabitDurationTargetEditor } from "@/components/today/HabitDurationTargetEditor";
import { HabitTargetFields } from "@/components/today/HabitTargetFields";
import { glassInputDarkClass } from "@/lib/glass";
import { HABIT_UNIT_PRESETS } from "@/lib/habit-measurable";
import type { HabitTrackingMode } from "@/types/today";

type HabitTargetPickerProps = {
  habitName?: string;
  accentColor?: string;
  trackingMode: HabitTrackingMode;
  onTrackingModeChange: (mode: HabitTrackingMode) => void;
  targetValue: number;
  onTargetValueChange: (value: number) => void;
  unit: string;
  onUnitChange: (unit: string) => void;
  incrementStep: number;
  onIncrementStepChange: (step: number) => void;
  onBack: () => void;
  onSave?: () => void;
  saveDisabled?: boolean;
  saveLoading?: boolean;
};

const MINUTE_UNITS = new Set(["minutes", "min"]);

function isMinuteDuration(trackingMode: HabitTrackingMode, unit: string): boolean {
  return trackingMode === "duration" && MINUTE_UNITS.has(unit);
}

export function HabitTargetPicker({
  habitName,
  accentColor,
  trackingMode,
  onTrackingModeChange,
  targetValue,
  onTargetValueChange,
  unit,
  onUnitChange,
  incrementStep,
  onIncrementStepChange,
  onBack,
  onSave,
  saveDisabled,
  saveLoading,
}: HabitTargetPickerProps) {
  const showDurationEditor = isMinuteDuration(trackingMode, unit);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SheetHeader
        title="Objectif"
        onLeft={onBack}
        leftLabel="Retour"
        onRight={onSave}
        rightDisabled={saveDisabled}
        rightLoading={saveLoading}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <FormSection title="Type de suivi">
          <div className="p-3">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "boolean" as const, label: "Simple ✓" },
                  { id: "measurable" as const, label: "Mesurable" },
                  { id: "duration" as const, label: "Durée" },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    onTrackingModeChange(mode.id);
                    if (mode.id === "duration" && !MINUTE_UNITS.has(unit) && unit !== "fois") {
                      onUnitChange("minutes");
                    }
                    if (mode.id === "measurable" && (!unit || unit === "minutes")) {
                      onUnitChange("L");
                    }
                  }}
                  className={`rounded-xl border px-2 py-3 text-sm font-medium transition-colors ${
                    trackingMode === mode.id
                      ? "border-primary/40 bg-primary/20 text-white"
                      : "border-white/10 bg-white/5 text-neutral-400 hover:bg-white/10"
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </FormSection>

        {showDurationEditor ? (
          <>
            <FormSection title="Durée cible">
              <div className="p-3">
                <HabitDurationTargetEditor
                  habitName={habitName}
                  targetValue={targetValue}
                  onTargetValueChange={onTargetValueChange}
                  unit={unit}
                  step={incrementStep}
                  accentColor={accentColor}
                />
              </div>
            </FormSection>

            <FormSection title="Réglages">
              <div className="space-y-4 p-3">
                <div>
                  <label className="mb-2 block px-1 text-xs text-neutral-500">Unité</label>
                  <select
                    value={unit}
                    onChange={(e) => onUnitChange(e.target.value)}
                    className={`${glassInputDarkClass} w-full appearance-none px-3 py-3 text-base`}
                  >
                    {HABIT_UNIT_PRESETS.filter((item) =>
                      ["minutes", "min", "fois"].includes(item.id),
                    ).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block px-1 text-xs text-neutral-500">
                    Pas d&apos;incrément
                  </label>
                  <select
                    value={incrementStep}
                    onChange={(e) => onIncrementStepChange(Number(e.target.value))}
                    className={`${glassInputDarkClass} w-full appearance-none px-3 py-3 text-base`}
                  >
                    {[1, 2, 4, 5, 10, 15].map((step) => (
                      <option key={step} value={step}>
                        +{step} min par tap
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </FormSection>
          </>
        ) : (
          <FormSection title="Détails">
            <div className="p-3">
              <HabitTargetFields
                trackingMode={trackingMode}
                onTrackingModeChange={onTrackingModeChange}
                targetValue={targetValue}
                onTargetValueChange={onTargetValueChange}
                unit={unit}
                onUnitChange={onUnitChange}
                incrementStep={incrementStep}
                onIncrementStepChange={onIncrementStepChange}
                compact
                hideTrackingMode
              />
            </div>
          </FormSection>
        )}
      </div>
    </div>
  );
}
