"use client";

import { HabitDurationInputGrid } from "@/components/today/HabitDurationInputGrid";
import { durationTargetQuestion, durationTargetRulerMax } from "@/lib/habit-duration-ui";

const QUICK_TARGET_MINUTES = [15, 30, 45, 60, 90, 120] as const;

type HabitDurationTargetEditorProps = {
  habitName?: string;
  targetValue: number;
  onTargetValueChange: (value: number) => void;
  unit: string;
  step: number;
  accentColor?: string;
};

export function HabitDurationTargetEditor({
  habitName,
  targetValue,
  onTargetValueChange,
  unit,
  step,
  accentColor = "#5aadff",
}: HabitDurationTargetEditorProps) {
  const scaleMax = durationTargetRulerMax(targetValue);
  const question = durationTargetQuestion(habitName);

  function setTarget(minutes: number) {
    onTargetValueChange(Math.max(step, Math.round(minutes)));
  }

  return (
    <div className="space-y-3">
      <HabitDurationInputGrid
        question={question}
        value={targetValue}
        onChange={setTarget}
        unit={unit}
        step={step}
        valueCap={scaleMax}
        accentColor={accentColor}
        fixedGraduation={false}
      />

      <div>
        <p className="mb-2 px-1 text-xs text-neutral-500">Objectifs courants</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_TARGET_MINUTES.map((minutes) => {
            const active = targetValue === minutes;
            return (
              <button
                key={minutes}
                type="button"
                onClick={() => setTarget(minutes)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.98] ${
                  active
                    ? "border-primary/40 bg-primary/20 text-white"
                    : "border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10"
                }`}
              >
                {minutes >= 60 && minutes % 60 === 0
                  ? `${minutes / 60} h`
                  : minutes >= 60 && minutes % 60 !== 0
                    ? `${Math.floor(minutes / 60)} h ${minutes % 60}`
                    : `${minutes} min`}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
