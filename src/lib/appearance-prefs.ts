export type GlassContrastPreference = "soft" | "standard" | "enhanced";
export type WallpaperIntensityPreference = "discrete" | "normal" | "visible";

export const GLASS_CONTRAST_KEY = "deepna-glass-contrast";
export const WALLPAPER_INTENSITY_KEY = "deepna-wallpaper-intensity";
export const REDUCE_MOTION_PREF_KEY = "deepna-reduce-motion";
export const APPEARANCE_PREFS_EVENT = "deepna-appearance-prefs-changed";

export const DEFAULT_GLASS_CONTRAST: GlassContrastPreference = "standard";
export const DEFAULT_WALLPAPER_INTENSITY: WallpaperIntensityPreference = "normal";

export function glassContrastLabel(pref: GlassContrastPreference): string {
  switch (pref) {
    case "soft":
      return "Doux";
    case "standard":
      return "Standard";
    case "enhanced":
      return "Renforcé";
  }
}

export function wallpaperIntensityLabel(pref: WallpaperIntensityPreference): string {
  switch (pref) {
    case "discrete":
      return "Discret";
    case "normal":
      return "Normal";
    case "visible":
      return "Visible";
  }
}

export function systemPrefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function readGlassContrastPreference(): GlassContrastPreference {
  if (typeof window === "undefined") return DEFAULT_GLASS_CONTRAST;
  try {
    const raw = window.localStorage.getItem(GLASS_CONTRAST_KEY);
    if (raw === "soft" || raw === "standard" || raw === "enhanced") return raw;
  } catch {
    // ignore
  }
  return DEFAULT_GLASS_CONTRAST;
}

export function writeGlassContrastPreference(pref: GlassContrastPreference): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GLASS_CONTRAST_KEY, pref);
  applyAppearancePreferences();
  window.dispatchEvent(new Event(APPEARANCE_PREFS_EVENT));
}

export function readWallpaperIntensityPreference(): WallpaperIntensityPreference {
  if (typeof window === "undefined") return DEFAULT_WALLPAPER_INTENSITY;
  try {
    const raw = window.localStorage.getItem(WALLPAPER_INTENSITY_KEY);
    if (raw === "discrete" || raw === "normal" || raw === "visible") return raw;
  } catch {
    // ignore
  }
  return DEFAULT_WALLPAPER_INTENSITY;
}

export function writeWallpaperIntensityPreference(
  pref: WallpaperIntensityPreference,
): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(WALLPAPER_INTENSITY_KEY, pref);
  applyAppearancePreferences();
  window.dispatchEvent(new Event(APPEARANCE_PREFS_EVENT));
}

export function readReduceMotionPreference(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(REDUCE_MOTION_PREF_KEY) === "1";
}

/** Préférence locale — ignorée si le système impose prefers-reduced-motion. */
export function writeReduceMotionPreference(enabled: boolean): void {
  if (typeof window === "undefined") return;
  if (systemPrefersReducedMotion()) return;
  window.localStorage.setItem(REDUCE_MOTION_PREF_KEY, enabled ? "1" : "0");
  applyAppearancePreferences();
  window.dispatchEvent(new Event(APPEARANCE_PREFS_EVENT));
}

export function canToggleReduceMotion(): boolean {
  return !systemPrefersReducedMotion();
}

export function shouldReduceMotion(): boolean {
  if (systemPrefersReducedMotion()) return true;
  return readReduceMotionPreference();
}

export function applyAppearancePreferences(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  const glass = readGlassContrastPreference();
  if (glass === "standard") {
    root.removeAttribute("data-glass-contrast");
  } else {
    root.setAttribute("data-glass-contrast", glass);
  }

  root.setAttribute(
    "data-wallpaper-intensity",
    readWallpaperIntensityPreference(),
  );

  if (shouldReduceMotion()) {
    root.setAttribute("data-reduce-motion", "true");
  } else {
    root.removeAttribute("data-reduce-motion");
  }
}

/** Script inline (layout) — applique verre, wallpaper et mouvement au chargement. */
export const APPEARANCE_PREFS_BOOTSTRAP_SCRIPT = `(function(){try{var g=localStorage.getItem("${GLASS_CONTRAST_KEY}");var w=localStorage.getItem("${WALLPAPER_INTENSITY_KEY}");var r=localStorage.getItem("${REDUCE_MOTION_PREF_KEY}");var root=document.documentElement;if(g==="soft"||g==="enhanced"){root.setAttribute("data-glass-contrast",g);}else{root.removeAttribute("data-glass-contrast");}root.setAttribute("data-wallpaper-intensity",w==="discrete"||w==="visible"?w:"normal");var sys=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(sys||r==="1"){root.setAttribute("data-reduce-motion","true");}else{root.removeAttribute("data-reduce-motion");}}catch(e){}})();`;
