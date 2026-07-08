"use client";

import { Check } from "lucide-react";

const STEP_QUICK_PRESETS = [
  { steps: 1, label: "1 étape" },
  { steps: 2, label: "2 étapes" },
  { steps: 3, label: "3 étapes" },
  { steps: 4, label: "4 étapes" },
  { steps: 5, label: "5 étapes" },
  { steps: 10, label: "10 étapes" },
] as const;

const MIN_STEPS = 1;
const MAX_STEPS = 10;

type TaskOnceStepsEditorProps = {
  steps: number;
  onStepsChange: (steps: number) => void;
  initialProgress: number;
  onInitialProgressChange: (progress: number) => void;
  accentColor?: string;
  hideInitialProgress?: boolean;
};

function clampSteps(value: number): number {
  return Math.min(MAX_STEPS, Math.max(MIN_STEPS, value));
}

function clampProgress(progress: number, steps: number): number {
  return Math.min(Math.max(0, steps - 1), Math.max(0, progress));
}

export function TaskOnceStepsEditor({
  steps,
  onStepsChange,
  initialProgress,
  onInitialProgressChange,
  accentColor = "#5BB5FF",
  hideInitialProgress = false,
}: TaskOnceStepsEditorProps) {
  function setSteps(next: number) {
    const clamped = clampSteps(next);
    onStepsChange(clamped);
    if (initialProgress >= clamped) {
      onInitialProgressChange(clampProgress(clamped - 1, clamped));
    }
  }

  function setProgress(next: number) {
    onInitialProgressChange(clampProgress(next, steps));
  }

  const progressPct =
    steps > 1 ? Math.round((initialProgress / steps) * 100) : 0;

  const activeChipStyle = {
    borderColor: `${accentColor}88`,
    backgroundColor: `${accentColor}33`,
    boxShadow: `0 0 0 1px ${accentColor}44`,
  } as const;

  return (
    <div
      className="mt-2 space-y-4 rounded-2xl p-3"
      style={{
        boxShadow: `inset 0 0 0 1px ${accentColor}28`,
        background: `linear-gradient(145deg, ${accentColor}12 0%, rgba(255,255,255,0.03) 70%)`,
      }}
    >
      <div>
        <p className="mb-2 px-1 text-xs text-neutral-500">Raccourcis</p>
        <div className="flex flex-wrap gap-2">
          {STEP_QUICK_PRESETS.map((preset) => {
            const active = steps === preset.steps;
            return (
              <button
                key={preset.steps}
                type="button"
                onClick={() => setSteps(preset.steps)}
                className={`rounded-full border px-3 py-2 text-xs font-semibold transition-colors active:scale-[0.98] ${
                  active
                    ? "text-white"
                    : "border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10"
                }`}
                style={active ? activeChipStyle : undefined}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 px-1 text-xs text-neutral-500">Nombre de validations</p>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-3">
          <button
            type="button"
            onClick={() => setSteps(steps - 1)}
            disabled={steps <= MIN_STEPS}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-2xl text-white transition-colors hover:bg-white/10 disabled:opacity-35"
            aria-label="Moins de validations"
          >
            −
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="text-2xl font-semibold tabular-nums text-white">{steps}</p>
            <p className="mt-0.5 text-sm text-neutral-400">
              validation{steps > 1 ? "s" : ""} à cocher
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSteps(steps + 1)}
            disabled={steps >= MAX_STEPS}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-2xl text-white transition-colors hover:bg-white/10 disabled:opacity-35"
            aria-label="Plus de validations"
          >
            +
          </button>
        </div>
      </div>

      {steps > 1 && !hideInitialProgress ? (
        <div>
          <p className="mb-2 px-1 text-xs text-neutral-500">Déjà commencé</p>
          <div className="mb-3 flex gap-1.5">
            {Array.from({ length: steps }, (_, index) => {
              const filled = index < initialProgress;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setProgress(filled ? index : index + 1)}
                  className={`flex h-9 min-w-0 flex-1 items-center justify-center rounded-lg border transition-colors ${
                    filled
                      ? "text-white"
                      : "border-white/10 bg-white/5 text-neutral-500 hover:bg-white/10"
                  }`}
                  style={
                    filled
                      ? {
                          borderColor: `${accentColor}88`,
                          backgroundColor: `${accentColor}40`,
                        }
                      : undefined
                  }
                  aria-label={`Étape ${index + 1}${filled ? " faite" : ""}`}
                >
                  {filled ? (
                    <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden />
                  ) : (
                    <span className="text-[11px] font-medium tabular-nums">{index + 1}</span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
            <button
              type="button"
              onClick={() => setProgress(initialProgress - 1)}
              disabled={initialProgress <= 0}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-xl text-white hover:bg-white/10 disabled:opacity-35"
              aria-label="Retirer une validation faite"
            >
              −
            </button>
            <div className="min-w-0 flex-1 text-center">
              <p className="text-lg font-semibold tabular-nums text-white">
                {initialProgress}/{steps}
              </p>
              <p className="text-xs text-neutral-500">
                {progressPct > 0 ? `${progressPct} % avancé` : "Pas encore commencé"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setProgress(initialProgress + 1)}
              disabled={initialProgress >= steps - 1}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-xl text-white hover:bg-white/10 disabled:opacity-35"
              aria-label="Ajouter une validation faite"
            >
              +
            </button>
          </div>
        </div>
      ) : (
        <p className="px-1 text-sm leading-relaxed text-neutral-500">
          Une seule validation : coche la tâche quand c&apos;est terminé.
        </p>
      )}
    </div>
  );
}
