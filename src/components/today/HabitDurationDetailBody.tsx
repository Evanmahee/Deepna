"use client";

import {
  Check,
  ChevronRight,
  SkipForward,
  SquarePen,
  Share2,
} from "lucide-react";
import { HabitDurationInputGrid } from "@/components/today/HabitDurationInputGrid";
import {
  durationFinishSubtext,
  durationInputQuestion,
  durationProgressBarWidthPct,
  durationSaveLabel,
  durationUnitShort,
  formatDurationAmount,
} from "@/lib/habit-duration-ui";
import { formatMeasurableValue, isTargetReached } from "@/lib/habit-measurable";
import type { HabitRowData } from "@/types/today";

type HabitDurationDetailBodyProps = {
  habit: HabitRowData;
  currentValue: number;
  draftValue: number;
  target: number;
  unit: string;
  step: number;
  accentColor: string;
  pending: boolean;
  completed: boolean;
  animatedPct: number;
  barShine: boolean;
  valuePop: boolean;
  cardPulse: boolean;
  progressCardRef: React.RefObject<HTMLDivElement | null>;
  habitColorTint: (hex: string, alpha: number) => string;
  tip: string | null;
  onDraftChange: (value: number) => void;
  onSave: (value: number) => Promise<void>;
  onFinishTarget: () => Promise<void>;
  onEdit?: () => void;
};

export function HabitDurationDetailBody({
  habit,
  currentValue,
  draftValue,
  target,
  unit,
  step,
  accentColor,
  pending,
  completed,
  animatedPct,
  barShine,
  valuePop,
  cardPulse,
  progressCardRef,
  habitColorTint,
  tip,
  onDraftChange,
  onSave,
  onFinishTarget,
  onEdit,
}: HabitDurationDetailBodyProps) {
  const unitShort = durationUnitShort(unit);
  const draftCompleted = isTargetReached(draftValue, target);
  const hasChanges = draftValue !== currentValue;
  const question = durationInputQuestion(habit.name);
  const progressBarWidth = durationProgressBarWidthPct(animatedPct);

  return (
    <>
      {/* Carte progrès — maquette durée */}
      <div
        ref={progressCardRef}
        className={[
          "habit-duration-progress-card mt-5 rounded-2xl border p-4",
          cardPulse ? "habit-detail-progress-card--pulse" : "",
        ].join(" ")}
        style={{
          background: `linear-gradient(145deg, ${habitColorTint(accentColor, draftCompleted ? 0.2 : 0.11)} 0%, ${habitColorTint(accentColor, draftCompleted ? 0.09 : 0.04)} 55%, rgba(255,255,255,0.02) 100%)`,
          borderColor: habitColorTint(accentColor, draftCompleted ? 0.42 : 0.14),
          boxShadow: draftCompleted
            ? `0 0 28px ${habitColorTint(accentColor, 0.22)}`
            : undefined,
        }}
      >
        <p className="text-sm font-semibold" style={{ color: accentColor }}>
          Ton progrès aujourd&apos;hui
        </p>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <p
              className={`text-[2rem] font-bold leading-none tracking-tight text-white transition-transform duration-300 ${valuePop ? "scale-105" : ""}`}
            >
              {formatMeasurableValue(draftValue, unit)}{" "}
              <span className="text-lg font-semibold text-white/90">{unitShort}</span>
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              sur {formatDurationAmount(target, unit)}
            </p>
          </div>
          <div className="text-right">
            <p
              className="text-[2rem] font-bold leading-none tabular-nums"
              style={{ color: accentColor }}
            >
              {Math.round(animatedPct)}%
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              🎯 Objectif : {formatDurationAmount(target, unit)}
            </p>
          </div>
        </div>

        <div
          className="habit-detail-progress-bar mt-4"
          role="progressbar"
          aria-valuenow={Math.round(animatedPct)}
          aria-valuemin={0}
          aria-valuemax={Math.max(100, Math.round(animatedPct))}
          aria-label="Progression du jour"
        >
          <div
            className={[
              "habit-detail-progress-bar-fill",
              barShine ? "habit-detail-progress-bar-fill--shine" : "",
              animatedPct > 0 ? "habit-detail-progress-bar-fill--active" : "",
            ].join(" ")}
            style={{
              width: `${progressBarWidth}%`,
              backgroundColor: accentColor,
              boxShadow:
                animatedPct > 0
                  ? `0 0 12px ${habitColorTint(accentColor, 0.45)}`
                  : undefined,
            }}
          />
        </div>
      </div>

      <div className="mt-3">
        <HabitDurationInputGrid
          question={question}
          value={draftValue}
          onChange={onDraftChange}
          unit={unit}
          step={step}
          valueCap={target}
          allowOverTarget
          disabled={pending}
          accentColor={accentColor}
          habitColorTint={habitColorTint}
        />
      </div>

      {/* Enregistrer */}
      <button
        type="button"
        disabled={pending || !hasChanges}
        onClick={() => void onSave(draftValue)}
        className="habit-duration-save-btn mt-3 flex w-full items-center justify-center gap-2.5 rounded-2xl py-4 text-base font-semibold text-white transition active:scale-[0.99] disabled:opacity-45"
        style={{
          background: `linear-gradient(180deg, color-mix(in srgb, ${accentColor} 92%, white) 0%, ${accentColor} 100%)`,
          boxShadow: `0 8px 24px ${habitColorTint(accentColor, 0.35)}`,
        }}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
          <Check className="h-4 w-4" strokeWidth={2.5} />
        </span>
        {durationSaveLabel(draftValue, unit)}
      </button>

      {/* Terminer l'objectif */}
      {!completed ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => void onFinishTarget()}
          className="mt-2.5 flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.05] p-4 text-left transition-colors hover:bg-white/[0.08] active:opacity-80"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80">
            <SkipForward className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold text-white">
              Terminer l&apos;objectif du jour
            </span>
            <span className="mt-0.5 block text-xs text-neutral-500">
              {durationFinishSubtext(target, unit)}
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-neutral-600" strokeWidth={2} />
        </button>
      ) : null}

      {/* Conseil */}
      {tip ? (
        <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3.5">
          <p
            className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"
            style={{ color: accentColor }}
          >
            <span aria-hidden>✨</span>
            Petit conseil
          </p>
          <p className="text-sm leading-relaxed text-neutral-400">{tip}</p>
        </div>
      ) : null}

      {/* Pied de page */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onEdit?.()}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
        >
          <SquarePen className="h-4 w-4" strokeWidth={1.75} />
          Modifier
        </button>
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/70 transition hover:bg-white/10 hover:text-white"
          aria-label="Partager"
        >
          <Share2 className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {pending ? (
        <p className="mt-3 text-center text-xs text-neutral-600">Enregistrement…</p>
      ) : null}
    </>
  );
}
