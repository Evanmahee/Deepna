"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronLeft, ChevronRight, Wind, X } from "lucide-react";
import { counterAccentRgb, counterAccentTint, counterSheetStyle } from "@/lib/quit-counter-colors";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import type { QuitCounterWithPeriods } from "@/types/quit-counters";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { UrgeCoachFlow } from "@/components/compteurs/UrgeCoachFlow";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type UrgeSheetProps = {
  open: boolean;
  counter: Pick<
    QuitCounterWithPeriods,
    "category" | "template_id" | "id" | "is_discrete"
  >;
  counterLabel: string;
  onClose: () => void;
  /** Appelé quand l’utilisateur confirme avoir tenu face à l’envie. */
  onHeld?: () => void;
  /** Demande d’ouvrir le flux rechute (depuis le coach / fin de respiration). */
  onWantRelapse?: () => void;
};

/** À appeler de façon synchrone au tap qui ouvre le sheet (geste utilisateur). */
export function triggerUrgeSheetOpenHaptic() {
  triggerMotionHaptic("light");
}

const BREATH_SECONDS = 30;

type UrgePhase = "breath" | "coach" | "held";

function UrgeSheetContent({
  counter,
  counterLabel,
  onClose,
  onHeld,
  onWantRelapse,
  sheetStyle,
  accentColor,
}: {
  counter: UrgeSheetProps["counter"];
  counterLabel: string;
  onClose: () => void;
  onHeld?: () => void;
  onWantRelapse?: () => void;
  sheetStyle: CSSProperties;
  accentColor: string;
}) {
  const [remaining, setRemaining] = useState(BREATH_SECONDS);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<UrgePhase>("breath");
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, []);

  function startBreathing() {
    setRemaining(BREATH_SECONDS);
    setRunning(true);
    const startedAt = Date.now();
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      const left = BREATH_SECONDS - Math.floor((Date.now() - startedAt) / 1000);
      if (left <= 0) {
        if (intervalRef.current) window.clearInterval(intervalRef.current);
        intervalRef.current = null;
        setRemaining(0);
        setRunning(false);
        triggerMotionHaptic("success");
        return;
      }
      setRemaining(left);
    }, 250);
  }

  function handleHeld() {
    triggerMotionHaptic("success");
    setPhase("held");
    onHeld?.();
  }

  const primaryBtnStyle = {
    background: `linear-gradient(180deg, color-mix(in srgb, ${accentColor} 92%, white) 0%, ${accentColor} 100%)`,
    boxShadow: `0 8px 24px ${counterAccentTint(counter, 0.35)}`,
  };

  const breathBadgeStyle = {
    background: `color-mix(in srgb, ${accentColor} 20%, transparent)`,
    color: accentColor,
    borderColor: counterAccentTint(counter, 0.28),
  };

  if (phase === "held") {
    return (
      <>
        <button
          type="button"
          className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
          aria-label="Fermer"
          onClick={onClose}
        />
        <AppSheetBody
          scrollable
          className="habit-detail-sheet mx-auto w-full max-w-lg px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5 [-webkit-overflow-scrolling:touch]"
          style={sheetStyle}
          role="dialog"
          aria-modal="true"
          aria-labelledby="urge-held-title"
        >
          <span className="habit-detail-accent-line" aria-hidden />
          <div className="habit-detail-grabber" aria-hidden />
          <div className="flex flex-col items-center px-2 pb-6 pt-8 text-center">
            <div className="urge-sheet-steps" aria-hidden>
              <span className="urge-sheet-step" />
              <span className="urge-sheet-step" />
              <span className="urge-sheet-step urge-sheet-step--active" />
            </div>
            <span
              className="mt-4 flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: counterAccentTint(counter, 0.22), color: accentColor }}
              aria-hidden
            >
              <Check className="h-7 w-7" strokeWidth={2.5} />
            </span>
            <h3 id="urge-held-title" className="mt-4 text-lg font-semibold text-white">
              Belle tenue
            </h3>
            <p className="mt-2 text-sm text-neutral-400">
              Chaque seconde renforce la suivante. Tu as tenu face à « {counterLabel} ».
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-2xl py-3.5 text-sm font-semibold text-white"
              style={primaryBtnStyle}
            >
              Continuer
            </button>
          </div>
        </AppSheetBody>
      </>
    );
  }

  if (phase === "coach") {
    return (
      <>
        <button
          type="button"
          className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
          aria-label="Fermer"
          onClick={onClose}
        />
        <AppSheetBody
          className="habit-detail-sheet mx-auto flex h-[min(88dvh,640px)] w-full max-w-lg flex-col overflow-hidden px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-1.5"
          style={sheetStyle}
          role="dialog"
          aria-modal="true"
          aria-label="Coach envie"
        >
          <span className="habit-detail-accent-line" aria-hidden />
          <div className="habit-detail-grabber" aria-hidden />
          <div className="flex items-center justify-between pt-3">
            <button
              type="button"
              onClick={() => setPhase("breath")}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Retour"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2} />
            </button>
            <p className="text-sm font-medium text-white/80">Coach</p>
            <span className="h-10 w-10" aria-hidden />
          </div>
          <div className="urge-sheet-steps" aria-hidden>
            <span className="urge-sheet-step" />
            <span className="urge-sheet-step urge-sheet-step--active" />
            <span className="urge-sheet-step" />
          </div>
          <div className="min-h-0 flex-1 overflow-hidden pt-2">
            <UrgeCoachFlow
              counterLabel={counterLabel}
              onFinished={() => {
                handleHeld();
              }}
            />
          </div>
          <div className="shrink-0 space-y-2 border-t border-white/8 pt-3">
            <button
              type="button"
              onClick={handleHeld}
              className="w-full rounded-2xl py-3 text-sm font-semibold text-white"
              style={primaryBtnStyle}
            >
              J&apos;ai tenu
            </button>
            {onWantRelapse ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onWantRelapse();
                }}
                className="w-full py-2 text-center text-xs text-neutral-500"
              >
                J&apos;ai rechuté
              </button>
            ) : null}
          </div>
        </AppSheetBody>
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody
        scrollable
        className="habit-detail-sheet mx-auto w-full max-w-lg px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5 [-webkit-overflow-scrolling:touch]"
        style={sheetStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby="urge-sheet-title"
      >
        <span className="habit-detail-accent-line" aria-hidden />
        <div className="habit-detail-grabber" aria-hidden />

        <div className="flex items-center justify-between pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
          <span className="h-10 w-10" aria-hidden />
        </div>

        <div className="mt-1 flex items-center gap-2">
          <Wind className="h-5 w-5" strokeWidth={2} style={{ color: accentColor }} />
          <h3 id="urge-sheet-title" className="text-lg font-semibold text-white">
            Envie maintenant
          </h3>
        </div>
        <p className="mt-1 text-sm text-neutral-400">
          Tu gères « {counterLabel} » — prends une minute pour respirer.
        </p>

        <div className="urge-sheet-steps" aria-hidden>
          <span className="urge-sheet-step urge-sheet-step--active" />
          <span className="urge-sheet-step" />
          <span className="urge-sheet-step" />
        </div>

        <div className="mt-4 flex justify-center">
          <div
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium"
            style={breathBadgeStyle}
          >
            <Wind className="h-4 w-4" strokeWidth={2} />
            Respiration
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <div
            className={`urge-breath-ring ${running ? "urge-breath-ring--running" : ""}`}
            aria-hidden
          >
            <span className="urge-breath-ring__track" />
            <span
              className="urge-breath-ring__pulse"
              style={{ background: counterAccentTint(counter, 0.35) }}
            />
            <span className="urge-breath-ring__value">{remaining}</span>
          </div>
          <span className="mt-2 text-sm text-neutral-500">secondes</span>
          {!running && remaining === BREATH_SECONDS ? (
            <button
              type="button"
              onClick={startBreathing}
              className="mt-6 rounded-2xl px-8 py-3 text-sm font-semibold text-white transition active:scale-[0.99]"
              style={primaryBtnStyle}
            >
              Commencer la respiration
            </button>
          ) : null}
          {remaining === 0 ? (
            <div className="mt-5 w-full space-y-2.5">
              <p className="text-center text-sm" style={{ color: accentColor }}>
                Bien joué. L&apos;envie passe souvent en quelques minutes.
              </p>
              <button
                type="button"
                onClick={() => {
                  triggerMotionHaptic("medium");
                  setPhase("coach");
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-white"
                style={primaryBtnStyle}
              >
                Continuer avec le coach
                <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
              </button>
              <button
                type="button"
                onClick={handleHeld}
                className="w-full rounded-2xl border border-white/12 bg-white/[0.05] py-3 text-sm font-medium text-white"
              >
                J&apos;ai tenu — fermer
              </button>
            </div>
          ) : null}
        </div>
      </AppSheetBody>
    </>
  );
}

export function UrgeSheet({
  open,
  counter,
  counterLabel,
  onClose,
  onHeld,
  onWantRelapse,
}: UrgeSheetProps) {
  useHideBottomNav(open);

  if (!open) return null;

  const sheetStyle = counterSheetStyle(counter);
  const accentColor = counterAccentRgb(counter);

  return (
    <div className="motion-sheet-host fixed inset-0 z-[230] flex flex-col justify-end" data-motion-phase="enter">
      <UrgeSheetContent
        key={counterLabel}
        counter={counter}
        counterLabel={counterLabel}
        onClose={onClose}
        onHeld={onHeld}
        onWantRelapse={onWantRelapse}
        sheetStyle={sheetStyle}
        accentColor={accentColor}
      />
    </div>
  );
}
