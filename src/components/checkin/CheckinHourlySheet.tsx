"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Clock, X } from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { CheckinPageClient } from "@/app/checkin/CheckinPageClient";
import { CHECKIN_INTRO } from "@/lib/checkin-copy";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import type { HourlyCheckinRow } from "@/types/hourly";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { useMounted } from "@/lib/use-mounted";

type CheckinHourlySheetProps = {
  open: boolean;
  onClose: () => void;
  rows: HourlyCheckinRow[];
};

export function CheckinHourlySheet({ open, onClose, rows }: CheckinHourlySheetProps) {
  const mounted = useMounted();
  useHideBottomNav(open);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="habit-detail-sheet-portal motion-sheet-host fixed inset-0 z-[220] flex flex-col justify-end"
      data-motion-phase="enter"
    >
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody
        scrollable
        expanded
        className="habit-detail-sheet relative z-10 mx-auto w-full max-w-lg shrink-0 overflow-y-auto rounded-t-2xl px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 [-webkit-overflow-scrolling:touch]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkin-hourly-title"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" aria-hidden />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-primary">
            <Clock className="h-5 w-5 shrink-0" strokeWidth={2} />
            <div className="min-w-0">
              <h3
                id="checkin-hourly-title"
                className="text-lg font-semibold text-white"
              >
                Check-in horaire
              </h3>
              <p className="mt-0.5 text-xs text-neutral-400">{CHECKIN_INTRO}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-300 hover:text-white active:scale-95"
            aria-label="Fermer le check-in"
          >
            <X className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-6">
          <CheckinPageClient
            key={rows.length}
            rows={rows}
            onSubmitTap={() => triggerMotionHaptic("light")}
          />
        </div>
      </AppSheetBody>
    </div>,
    document.body,
  );
}
