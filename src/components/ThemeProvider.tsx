"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  applyColorSchemePreference,
  COLOR_SCHEME_PREF_EVENT,
  readColorSchemePreference,
  resolveColorScheme,
  applyResolvedColorScheme,
  type ResolvedColorScheme,
} from "@/lib/color-scheme-prefs";
import {
  APPEARANCE_PREFS_EVENT,
  applyAppearancePreferences,
  systemPrefersReducedMotion,
} from "@/lib/appearance-prefs";

const ThemeContext = createContext<ResolvedColorScheme>("dark");

export function useResolvedColorScheme(): ResolvedColorScheme {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [scheme, setScheme] = useState<ResolvedColorScheme>("dark");

  useEffect(() => {
    function sync() {
      const pref = readColorSchemePreference();
      applyColorSchemePreference(pref);
      applyAppearancePreferences();
      setScheme(resolveColorScheme(pref));
    }

    sync();

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onSystemChange = () => {
      if (readColorSchemePreference() === "system") {
        applyResolvedColorScheme(resolveColorScheme("system"));
        setScheme(resolveColorScheme("system"));
      }
    };
    const onMotionSystemChange = () => {
      if (systemPrefersReducedMotion()) {
        applyAppearancePreferences();
      }
    };

    const onPrefChange = () => sync();
    const onAppearanceChange = () => applyAppearancePreferences();

    media.addEventListener("change", onSystemChange);
    motionMedia.addEventListener("change", onMotionSystemChange);
    window.addEventListener(COLOR_SCHEME_PREF_EVENT, onPrefChange);
    window.addEventListener(APPEARANCE_PREFS_EVENT, onAppearanceChange);
    return () => {
      media.removeEventListener("change", onSystemChange);
      motionMedia.removeEventListener("change", onMotionSystemChange);
      window.removeEventListener(COLOR_SCHEME_PREF_EVENT, onPrefChange);
      window.removeEventListener(APPEARANCE_PREFS_EVENT, onAppearanceChange);
    };
  }, []);

  return <ThemeContext.Provider value={scheme}>{children}</ThemeContext.Provider>;
}
