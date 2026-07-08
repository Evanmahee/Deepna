/** Clarté — bleu froid, fond charbon, productivité sans bruit visuel */
import { CLARTE } from "@/lib/clarte-palette";

export const theme = {
  primary: CLARTE.accent.main,
  primaryDeep: CLARTE.accent.gradientEnd,
  primaryGlow: CLARTE.accent.light,
  focus: CLARTE.text.secondary,
  success: CLARTE.status.success,
  background: CLARTE.bg.base,
  surface: CLARTE.bg.elevated,
} as const;

export const navInactive = "rgba(255, 255, 255, 0.36)";
