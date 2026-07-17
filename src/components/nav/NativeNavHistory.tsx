"use client";

import { useEffect } from "react";

export function NativeNavHistory() {
  useEffect(() => {
    const current = `${window.location.pathname}${window.location.search}`;
    const stored = sessionStorage.getItem("deepna:nav-current");

    if (stored && stored !== current) {
      sessionStorage.setItem("deepna:nav-previous", stored);
    }

    sessionStorage.setItem("deepna:nav-current", current);
  }, []);

  return null;
}
