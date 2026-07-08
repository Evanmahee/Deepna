"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Wind, X } from "lucide-react";
import { counterAccentRgb, counterAccentTint, counterSheetStyle } from "@/lib/quit-counter-colors";
import { soft, triggerHaptic } from "@/lib/haptics";
import type { QuitCounterWithPeriods } from "@/types/quit-counters";

type UrgeSheetProps = {
  open: boolean;
  counter: Pick<
    QuitCounterWithPeriods,
    "category" | "template_id" | "id" | "is_discrete"
  >;
  counterLabel: string;
  onClose: () => void;
};

/** À appeler de façon synchrone au tap qui ouvre le sheet (geste utilisateur). */
export function triggerUrgeSheetOpenHaptic() {
  triggerHaptic(soft);
}

const BREATH_SECONDS = 30;

function UrgeSheetContent({
  counter,
  counterLabel,
  onClose,
  sheetStyle,
  accentColor,
}: {
  counter: UrgeSheetProps["counter"];
  counterLabel: string;
  onClose: () => void;
  sheetStyle: CSSProperties;
  accentColor: string;
}) {
  const [remaining, setRemaining] = useState(BREATH_SECONDS);
  const [running, setRunning] = useState(false);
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
        return;
      }
      setRemaining(left);
    }, 250);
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

  return (
    <>
      <button
        type="button"
        className="absolute inset-0 glass-overlay"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div
        className="habit-detail-sheet relative mx-auto w-full max-w-lg px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5"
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
          <span className="text-5xl font-bold tabular-nums text-white">{remaining}</span>
          <span className="mt-1 text-sm text-neutral-500">secondes</span>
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
            <p className="mt-4 text-center text-sm" style={{ color: accentColor }}>
              Bien joué. L&apos;envie passe souvent en 5 minutes.
            </p>
          ) : null}
        </div>

        <Link
          href="/?checkin=1"
          onClick={onClose}
          className="mt-6 block w-full rounded-2xl border border-white/10 bg-white/[0.05] py-3 text-center text-sm font-medium text-white transition-colors hover:bg-white/[0.08]"
        >
          Ouvrir le check-in horaire
        </Link>
      </div>
    </>
  );
}

export function UrgeSheet({ open, counter, counterLabel, onClose }: UrgeSheetProps) {
  if (!open) return null;

  const sheetStyle = counterSheetStyle(counter);
  const accentColor = counterAccentRgb(counter);

  return (
    <div className="fixed inset-0 z-[230] flex flex-col justify-end">
      <UrgeSheetContent
        key={counterLabel}
        counter={counter}
        counterLabel={counterLabel}
        onClose={onClose}
        sheetStyle={sheetStyle}
        accentColor={accentColor}
      />
    </div>
  );
}
