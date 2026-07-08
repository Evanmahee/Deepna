import type { ResolvedColorScheme } from "@/lib/color-scheme-prefs";

export function isLightColorScheme(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.getAttribute("data-theme") === "light";
}

export function readResolvedColorSchemeFromDom(): ResolvedColorScheme {
  return isLightColorScheme() ? "light" : "dark";
}
