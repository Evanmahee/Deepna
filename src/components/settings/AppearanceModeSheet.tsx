"use client";

import { X } from "lucide-react";
import { AppearanceThemePicker } from "@/components/settings/AppearanceThemePicker";
import {
  colorSchemePreferenceLabel,
  type ColorSchemePreference,
} from "@/lib/color-scheme-prefs";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type AppearanceModeSheetProps = {
  open: boolean;
  value: ColorSchemePreference;
  onClose: () => void;
  onChange?: (value: ColorSchemePreference) => void;
};

export function AppearanceModeSheet({
  open,
  value,
  onClose,
  onChange,
}: AppearanceModeSheetProps) {
  useHideBottomNav(open);

  if (!open) return null;

  return (
    <div className="motion-sheet-host fixed inset-0 z-[240] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody
        shader={false}
        className="w-full rounded-t-[36px] px-4 pb-8 pt-3"
        role="dialog"
        aria-modal="true"
        aria-labelledby="appearance-mode-sheet-title"
      >
        <div className="sheet-drag-handle" aria-hidden />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2
            id="appearance-mode-sheet-title"
            className="truncate text-lg font-semibold text-white"
          >
            Apparence
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/8 text-neutral-300 hover:bg-white/12 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-3 text-center text-xs text-neutral-500">
          Mode actuel : {colorSchemePreferenceLabel(value)}
        </p>
        <AppearanceThemePicker
          value={value}
          onChange={(next) => {
            onChange?.(next);
            onClose();
          }}
        />
      </AppSheetBody>
    </div>
  );
}
