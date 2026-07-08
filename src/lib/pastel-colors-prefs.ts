const PASTEL_COLORS_KEY = "deepna-pastel-colors";

export function readPastelColorsEnabled(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(PASTEL_COLORS_KEY) !== "0";
}

export function writePastelColorsEnabled(enabled: boolean): void {
  window.localStorage.setItem(PASTEL_COLORS_KEY, enabled ? "1" : "0");
  window.dispatchEvent(new CustomEvent("deepna-pastel-colors-change"));
}

export { PASTEL_COLORS_KEY };
