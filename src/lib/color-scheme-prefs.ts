export type ColorSchemePreference = "system" | "light" | "dark";
export type ResolvedColorScheme = "light" | "dark";

export const COLOR_SCHEME_PREF_KEY = "deepna-color-scheme";
export const COLOR_SCHEME_PREF_EVENT = "deepna-color-scheme-changed";

export const DEFAULT_COLOR_SCHEME_PREFERENCE: ColorSchemePreference = "light";

const THEME_COLORS: Record<ResolvedColorScheme, string> = {
  dark: "#0b0d12",
  light: "#fbfbfa",
};

export function colorSchemePreferenceLabel(pref: ColorSchemePreference): string {
  switch (pref) {
    case "system":
      return "Automatique";
    case "light":
      return "Clair";
    case "dark":
      return "Sombre";
  }
}

export function resolvedColorSchemeLabel(scheme: ResolvedColorScheme): string {
  return scheme === "light" ? "Clair" : "Sombre";
}

export function readColorSchemePreference(): ColorSchemePreference {
  if (typeof window === "undefined") return DEFAULT_COLOR_SCHEME_PREFERENCE;
  try {
    const raw = window.localStorage.getItem(COLOR_SCHEME_PREF_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // ignore
  }
  return DEFAULT_COLOR_SCHEME_PREFERENCE;
}

export function writeColorSchemePreference(pref: ColorSchemePreference): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(COLOR_SCHEME_PREF_KEY, pref);
  applyColorSchemePreference(pref);
  window.dispatchEvent(new Event(COLOR_SCHEME_PREF_EVENT));
}

export function resolveColorScheme(
  pref: ColorSchemePreference,
): ResolvedColorScheme {
  if (pref === "light") return "light";
  if (pref === "dark") return "dark";
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function applyResolvedColorScheme(scheme: ResolvedColorScheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", scheme);
  root.style.colorScheme = scheme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLORS[scheme]);
}

export function applyColorSchemePreference(pref: ColorSchemePreference): void {
  applyResolvedColorScheme(resolveColorScheme(pref));
}

/** Script inline (layout) pour éviter le flash au chargement. */
export const COLOR_SCHEME_BOOTSTRAP_SCRIPT = `(function(){try{var p=localStorage.getItem("${COLOR_SCHEME_PREF_KEY}");var s=p==="light"?"light":p==="dark"?"dark":window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",s);document.documentElement.style.colorScheme=s;}catch(e){document.documentElement.setAttribute("data-theme","light");document.documentElement.style.colorScheme="light";}})();`;
