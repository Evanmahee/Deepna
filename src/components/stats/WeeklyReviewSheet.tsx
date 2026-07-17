"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  X,
} from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SheetOverlay } from "@/components/ui/SheetOverlay";
import {
  buildWeeklyReviewData,
  saveWeeklyCommitment,
} from "@/lib/weekly-insights";
import type { HabitLite } from "@/lib/habit-stats";
import type { HabitLogRow } from "@/types/today";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type WeeklyReviewSheetProps = {
  open: boolean;
  onClose: () => void;
  habits: HabitLite[];
  logs: HabitLogRow[];
  fromDay: string;
  toDay: string;
};

type Step = 0 | 1 | 2 | 3;

function InsightIcon({ tone }: { tone: "positive" | "adjust" | "neutral" }) {
  if (tone === "adjust") {
    return (
      <AlertCircle
        className="weekly-review-insight__icon h-4 w-4 text-amber-300"
        strokeWidth={2}
      />
    );
  }
  return (
    <CheckCircle2
      className="weekly-review-insight__icon h-4 w-4 text-emerald-300"
      strokeWidth={2}
    />
  );
}

export function WeeklyReviewSheet({
  open,
  onClose,
  habits,
  logs,
  fromDay,
  toDay,
}: WeeklyReviewSheetProps) {
  useHideBottomNav(open);
  const [step, setStep] = useState<Step>(0);
  const [commitmentId, setCommitmentId] = useState<string | null>(null);

  const data = useMemo(
    () => buildWeeklyReviewData(habits, logs, fromDay, toDay),
    [habits, logs, fromDay, toDay],
  );

  if (!open) return null;

  function resetAndClose() {
    setStep(0);
    setCommitmentId(null);
    onClose();
  }

  function finish() {
    const opt = data.commitmentOptions.find((o) => o.id === commitmentId);
    if (opt) {
      saveWeeklyCommitment({
        weekEnd: toDay,
        commitmentId: opt.id,
        label: opt.label,
      });
    }
    triggerMotionHaptic("success");
    setStep(3);
  }

  const progress = step >= 3 ? 100 : Math.round(((step + 1) / 3) * 100);
  const stepLabel = step >= 3 ? "Terminé" : `Étape ${step + 1} sur 3`;

  return (
    <SheetOverlay onClose={resetAndClose} placement="bottom">
      <AppSheetBody
        scrollable
        className="habit-detail-sheet weekly-review-sheet mx-auto w-full max-w-lg px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5 [-webkit-overflow-scrolling:touch]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="weekly-review-title"
      >
        <span className="habit-detail-accent-line" aria-hidden />
        <div className="habit-detail-grabber" aria-hidden />
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={resetAndClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
          <p className="text-xs font-medium text-neutral-400">{stepLabel}</p>
          <span className="h-10 w-10" aria-hidden />
        </div>

        <div className="weekly-review-progress mb-4">
          <div
            className="weekly-review-progress__fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        {step === 0 ? (
          <div className="pb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-300" strokeWidth={2} />
              <h3 id="weekly-review-title" className="text-lg font-semibold text-white">
                Ta semaine en 60 secondes
              </h3>
            </div>
            <p className="mt-2 text-sm text-neutral-400">Ce qui a marché</p>
            <ul className="mt-3 space-y-2">
              {data.worked.map((insight) => (
                <li
                  key={insight.id}
                  className={`weekly-review-insight weekly-review-insight--${insight.tone}`}
                >
                  <InsightIcon tone={insight.tone} />
                  <span>{insight.text}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                triggerMotionHaptic("light");
                setStep(1);
              }}
              className="mt-5 w-full rounded-2xl bg-white py-3.5 text-sm font-semibold text-neutral-900 transition active:scale-[0.99]"
            >
              Continuer
            </button>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 w-full py-2 text-xs text-neutral-500"
            >
              Passer
            </button>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="pb-4">
            <h3 id="weekly-review-title" className="text-lg font-semibold text-white">
              À ajuster
            </h3>
            <p className="mt-1 text-sm text-neutral-400">
              Petits leviers pour la semaine prochaine
            </p>
            <ul className="mt-3 space-y-2">
              {data.adjust.map((insight) => (
                <li
                  key={insight.id}
                  className={`weekly-review-insight weekly-review-insight--${insight.tone}`}
                >
                  <InsightIcon tone={insight.tone} />
                  <span>{insight.text}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                triggerMotionHaptic("light");
                setStep(2);
              }}
              className="mt-5 w-full rounded-2xl bg-white py-3.5 text-sm font-semibold text-neutral-900 transition active:scale-[0.99]"
            >
              Continuer
            </button>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="pb-4">
            <h3 id="weekly-review-title" className="text-lg font-semibold text-white">
              Cette semaine je m&apos;engage sur…
            </h3>
            <p className="mt-1 text-sm text-neutral-400">Un seul choix.</p>
            <div className="mt-3 space-y-2">
              {data.commitmentOptions.map((opt) => {
                const active = commitmentId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      triggerMotionHaptic("light");
                      setCommitmentId(opt.id);
                    }}
                    className={[
                      "weekly-review-commit",
                      active ? "weekly-review-commit--active" : "",
                    ].join(" ")}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={!commitmentId}
              onClick={finish}
              className="mt-5 w-full rounded-2xl bg-emerald-500 py-3.5 text-sm font-semibold text-white transition disabled:opacity-40 active:scale-[0.99]"
            >
              Valider mon engagement
            </button>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="flex flex-col items-center pb-6 pt-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <Check className="h-6 w-6" strokeWidth={2.5} />
            </span>
            <h3 id="weekly-review-title" className="mt-3 text-lg font-semibold text-white">
              C&apos;est noté
            </h3>
            <p className="mt-2 text-sm text-neutral-400">
              On se revoit dans 7 jours. Tu peux reprendre la revue depuis Stats.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-5 w-full rounded-2xl bg-white py-3.5 text-sm font-semibold text-neutral-900"
            >
              Fermer
            </button>
          </div>
        ) : null}
      </AppSheetBody>
    </SheetOverlay>
  );
}
