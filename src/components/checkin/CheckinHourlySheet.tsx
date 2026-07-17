"use client";

import { useEffect } from "react";
import { Clock, X } from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { CheckinPageClient } from "@/app/checkin/CheckinPageClient";
import { CHECKIN_INTRO } from "@/lib/checkin-copy";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import type { HourlyCheckinRow } from "@/types/hourly";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type CheckinHourlySheetProps = {
  open: boolean;
  onClose: () => void;
  rows: HourlyCheckinRow[];
};

export function CheckinHourlySheet({ open, onClose, rows }: CheckinHourlySheetProps) {
  useHideBottomNav(open);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="glass-overlay motion-sheet-host fixed inset-0 z-[60] flex flex-col justify-end" data-motion-phase="enter">
      <button type="button" className="flex-1" aria-label="Fermer" onClick={onClose} />
      <AppSheetBody expanded className="overflow-y-auto rounded-t-2xl px-4 pb-8 pt-4">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-primary">
            <Clock className="h-5 w-5" strokeWidth={2} />
            <div>
              <h3 className="text-lg font-semibold text-white">Check-in horaire</h3>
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
    </div>
  );
}
