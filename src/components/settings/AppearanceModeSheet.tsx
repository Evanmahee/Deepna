"use client";

import { Check } from "lucide-react";
import {
  colorSchemePreferenceLabel,
  type ColorSchemePreference,
  writeColorSchemePreference,
} from "@/lib/color-scheme-prefs";
import { soft, triggerHaptic } from "@/lib/haptics";

const OPTIONS: {
  id: ColorSchemePreference;
  title: string;
  description: string;
  emoji: string;
}[] = [
  {
    id: "system",
    title: "Automatique",
    description: "Suit les réglages de ton appareil",
    emoji: "◐",
  },
  {
    id: "light",
    title: "Clair",
    description: "Interface lumineuse",
    emoji: "☀️",
  },
  {
    id: "dark",
    title: "Sombre",
    description: "Interface sombre actuelle",
    emoji: "🌙",
  },
];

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
  if (!open) return null;

  function select(next: ColorSchemePreference) {
    if (next === value) {
      onClose();
      return;
    }
    triggerHaptic(soft);
    writeColorSchemePreference(next);
    onChange?.(next);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[240] flex flex-col justify-end">
      <button
        type="button"
        className="absolute inset-0 glass-overlay"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div
        className="glass-sheet-dark relative z-10 w-full rounded-t-[28px] px-4 pb-8 pt-3"
        role="dialog"
        aria-modal="true"
        aria-labelledby="appearance-mode-sheet-title"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
        <h2
          id="appearance-mode-sheet-title"
          className="mb-4 text-center text-lg font-semibold text-white"
        >
          Apparence
        </h2>
        <div className="settings-ios-card">
          {OPTIONS.map((option, index) => {
            const active = value === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => select(option.id)}
                className={[
                  "settings-ios-row",
                  index === OPTIONS.length - 1 ? "border-b-0" : "",
                ].join(" ")}
              >
                <span className="settings-ios-icon bg-primary/90" aria-hidden>
                  {option.emoji}
                </span>
                <span className="settings-ios-row-body min-w-0 flex-1 text-left">
                  <span className="settings-ios-row-label block">
                    {option.title}
                  </span>
                  <span className="settings-ios-row-subtitle block">
                    {option.description}
                  </span>
                </span>
                {active ? (
                  <Check className="h-5 w-5 shrink-0 text-primary" strokeWidth={2.5} />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
