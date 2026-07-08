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
      setScheme(resolveColorScheme(pref));
    }

    sync();

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (readColorSchemePreference() === "system") {
        applyResolvedColorScheme(resolveColorScheme("system"));
        setScheme(resolveColorScheme("system"));
      }
    };

    const onPrefChange = () => sync();

    media.addEventListener("change", onSystemChange);
    window.addEventListener(COLOR_SCHEME_PREF_EVENT, onPrefChange);
    return () => {
      media.removeEventListener("change", onSystemChange);
      window.removeEventListener(COLOR_SCHEME_PREF_EVENT, onPrefChange);
    };
  }, []);

  return <ThemeContext.Provider value={scheme}>{children}</ThemeContext.Provider>;
}
