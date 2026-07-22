/** Annule le zoom résiduel WKWebView / Safari iOS après focus d’un champ < 16px. */
export function resetIosInputZoom(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();
  const y = window.scrollY;
  window.scrollTo(0, y + 1);
  window.scrollTo(0, y);
}
