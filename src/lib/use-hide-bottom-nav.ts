import { useEffect } from "react";

const OVERLAY_ATTR = "data-app-overlay-open";
let overlayCount = 0;

function syncOverlayAttr() {
  if (overlayCount > 0) {
    document.body.setAttribute(OVERLAY_ATTR, "");
    return;
  }
  document.body.removeAttribute(OVERLAY_ATTR);
}

/** Masque la barre de navigation tant qu’un menu / sheet / modal est ouvert. */
export function useHideBottomNav(active = true) {
  useEffect(() => {
    if (!active) return;

    overlayCount += 1;
    syncOverlayAttr();

    return () => {
      overlayCount = Math.max(0, overlayCount - 1);
      syncOverlayAttr();
    };
  }, [active]);
}
