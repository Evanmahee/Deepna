"use client";

import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type RecoverySheetProps = {
  open: boolean;
  counterLabel: string;
  onClose: () => void;
  /** Relancer le parcours envie / coach immédiatement. */
  onRestartNow: () => void;
};

const TRIGGERS = [
  "Stress / émotions",
  "Ennui",
  "Pression sociale",
  "Habitude / lieu",
  "Fatigue",
  "Autre",
] as const;

/**
 * Parcours court post-rechute : 2 questions max + micro-action.
 * Une rechute ≠ un échec — on repart sans jugement.
 */
export function RecoverySheet({
  open,
  counterLabel,
  onClose,
  onRestartNow,
}: RecoverySheetProps) {
  useHideBottomNav(open);
  const [step, setStep] = useState<"intro" | "trigger" | "done">("intro");
  const [trigger, setTrigger] = useState<string | null>(null);

  if (!open) return null;

  function handleClose() {
    setStep("intro");
    setTrigger(null);
    onClose();
  }

  const stepIndex = step === "intro" ? 0 : step === "trigger" ? 1 : 2;

  return (
    <div className="motion-sheet-host fixed inset-0 z-[240] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={handleClose}
      />
      <AppSheetBody
        scrollable
        className="habit-detail-sheet recovery-sheet mx-auto w-full max-w-lg px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5 [-webkit-overflow-scrolling:touch]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recovery-title"
      >
        <span className="habit-detail-accent-line" aria-hidden />
        <div className="habit-detail-grabber" aria-hidden />
        <div className="flex items-center justify-between pt-3">
          <button
            type="button"
            onClick={handleClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
          <p className="text-xs font-medium text-neutral-400">
            {step === "done" ? "Terminé" : `Étape ${stepIndex + 1} / 2`}
          </p>
          <span className="h-10 w-10" aria-hidden />
        </div>

        {step === "intro" ? (
          <div className="pb-4 pt-2">
            <h3 id="recovery-title" className="text-lg font-semibold text-white">
              Une rechute ≠ un échec
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              Ton compteur « {counterLabel} » repart de zéro — ton historique reste.
              Quelle prochaine micro-action ?
            </p>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerMotionHaptic("medium");
                  onRestartNow();
                  handleClose();
                }}
                className="recovery-action-card"
              >
                <span className="recovery-action-card__icon" aria-hidden>
                  <RotateCcw className="h-5 w-5" strokeWidth={2} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">
                    Relancer maintenant
                  </span>
                  <span className="mt-0.5 block text-xs text-white/55">
                    Ouvre le coach envie tout de suite
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerMotionHaptic("light");
                  setStep("trigger");
                }}
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-left text-sm font-medium text-white transition active:scale-[0.99]"
              >
                Noter le déclencheur (30 s)
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2 text-center text-xs text-neutral-500"
              >
                Fermer pour l&apos;instant
              </button>
            </div>
          </div>
        ) : null}

        {step === "trigger" ? (
          <div className="pb-4 pt-2">
            <h3 id="recovery-title" className="text-lg font-semibold text-white">
              Qu&apos;est-ce qui a déclenché ?
            </h3>
            <p className="mt-1 text-sm text-neutral-400">1 choix — sans jugement.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {TRIGGERS.map((label) => {
                const active = trigger === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      triggerMotionHaptic("light");
                      setTrigger(label);
                    }}
                    className={[
                      "recovery-trigger-chip",
                      active ? "recovery-trigger-chip--active" : "",
                    ].join(" ")}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={!trigger}
              onClick={() => {
                triggerMotionHaptic("success");
                setStep("done");
              }}
              className="mt-5 w-full rounded-2xl bg-white py-3.5 text-sm font-semibold text-neutral-900 transition disabled:opacity-40"
            >
              Continuer
            </button>
          </div>
        ) : null}

        {step === "done" ? (
          <div className="flex flex-col items-center pb-6 pt-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <Check className="h-6 w-6" strokeWidth={2.5} />
            </span>
            <h3 id="recovery-title" className="mt-3 text-lg font-semibold text-white">
              Noté
            </h3>
            <p className="mt-2 text-sm text-neutral-400">
              {trigger ? `Déclencheur : ${trigger}. ` : ""}
              Prochaine fois, tu sauras mieux anticiper.
            </p>
            <button
              type="button"
              onClick={() => {
                onRestartNow();
                handleClose();
              }}
              className="mt-5 w-full rounded-2xl bg-white py-3.5 text-sm font-semibold text-neutral-900"
            >
              Relancer le coach
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 w-full py-2 text-xs text-neutral-500"
            >
              Fermer
            </button>
          </div>
        ) : null}
      </AppSheetBody>
    </div>
  );
}
