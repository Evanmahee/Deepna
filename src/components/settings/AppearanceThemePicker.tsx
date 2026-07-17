"use client";

import {
  COLOR_SCHEME_PREF_EVENT,
  colorSchemePreferenceLabel,
  readColorSchemePreference,
  type ColorSchemePreference,
  writeColorSchemePreference,
} from "@/lib/color-scheme-prefs";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { useEffect, useState } from "react";

const THEME_OPTIONS: {
  id: ColorSchemePreference;
  description: string;
  previewClass: "light" | "dark" | "system";
}[] = [
  {
    id: "system",
    description: "Suit l'appareil",
    previewClass: "system",
  },
  {
    id: "light",
    description: "Interface lumineuse",
    previewClass: "light",
  },
  {
    id: "dark",
    description: "Interface sombre",
    previewClass: "dark",
  },
];

type AppearanceThemePickerProps = {
  value?: ColorSchemePreference;
  onChange?: (value: ColorSchemePreference) => void;
};

export function AppearanceThemePicker({
  value: controlledValue,
  onChange,
}: AppearanceThemePickerProps) {
  const [value, setValue] = useState<ColorSchemePreference>(() =>
    readColorSchemePreference(),
  );

  const active = controlledValue ?? value;

  useEffect(() => {
    if (controlledValue != null) return;
    const refresh = () => setValue(readColorSchemePreference());
    window.addEventListener(COLOR_SCHEME_PREF_EVENT, refresh);
    return () => window.removeEventListener(COLOR_SCHEME_PREF_EVENT, refresh);
  }, [controlledValue]);

  function select(next: ColorSchemePreference) {
    if (next === active) return;
    triggerMotionHaptic("light");
    writeColorSchemePreference(next);
    if (controlledValue == null) setValue(next);
    onChange?.(next);
  }

  return (
    <div className="appearance-theme-grid" role="radiogroup" aria-label="Mode d'apparence">
      {THEME_OPTIONS.map((option) => {
        const selected = active === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={[
              "appearance-theme-card",
              selected ? "appearance-theme-card--active" : "",
            ].join(" ")}
            onClick={() => select(option.id)}
          >
            <div
              className={`appearance-theme-preview appearance-theme-preview--${option.previewClass}`}
              aria-hidden
            >
              {option.previewClass === "system" ? (
                <>
                  <span className="appearance-theme-preview__bar appearance-theme-preview__bar--top appearance-theme-preview__bar--light" />
                  <span className="appearance-theme-preview__bar appearance-theme-preview__bar--mid appearance-theme-preview__bar--dark" />
                </>
              ) : (
                <>
                  <span className="appearance-theme-preview__bar appearance-theme-preview__bar--top" />
                  <span className="appearance-theme-preview__bar appearance-theme-preview__bar--mid" />
                </>
              )}
              <span className="appearance-theme-preview__chip" />
            </div>
            <span className="appearance-theme-card__label">
              {colorSchemePreferenceLabel(option.id)}
            </span>
            <span className="appearance-theme-card__desc">{option.description}</span>
          </button>
        );
      })}
    </div>
  );
}
