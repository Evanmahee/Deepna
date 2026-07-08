"use client";

import { useEffect, useState } from "react";
import { readPastelColorsEnabled } from "@/lib/pastel-colors-prefs";

export function usePastelColorsEnabled(): boolean {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const refresh = () => setEnabled(readPastelColorsEnabled());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("deepna-pastel-colors-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("deepna-pastel-colors-change", refresh);
    };
  }, []);

  return enabled;
}
