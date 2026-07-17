"use client";

import { useEffect, useState } from "react";
import {
  APPEARANCE_PREFS_EVENT,
  shouldReduceMotion,
  systemPrefersReducedMotion,
} from "@/lib/appearance-prefs";

/** Durées en millisecondes — miroir des tokens CSS. */
export const MOTION_MS = {
  instant: 100,
  fast: 180,
  base: 280,
  slow: 420,
  emphasis: 620,
  navPress: 150,
  navSlide: 380,
  navColor: 210,
  page: 260,
  sheetEnter: 420,
  sheetExit: 250,
  toast: 300,
  press: 160,
  segment: 300,
  accordion: 320,
  staggerStep: 55,
  celebration1: 520,
  celebration2: 860,
  celebration3: 1200,
} as const;

export type CelebrationLevel = 1 | 2 | 3;

export const CELEBRATION_DURATION_MS: Record<CelebrationLevel, number> = {
  1: MOTION_MS.celebration1,
  2: MOTION_MS.celebration2,
  3: MOTION_MS.celebration3,
};

export type MotionPhase = "enter" | "stable" | "exit";

export function prefersReducedMotion(): boolean {
  return shouldReduceMotion();
}

/** Écoute préférence système + préférence locale Deepna. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window === "undefined" ? false : shouldReduceMotion(),
  );

  useEffect(() => {
    const sync = () => setReduced(shouldReduceMotion());

    sync();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", sync);
    window.addEventListener(APPEARANCE_PREFS_EVENT, sync);

    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener(APPEARANCE_PREFS_EVENT, sync);
    };
  }, []);

  return reduced;
}

export function motionDuration(
  fullMs: number,
  reducedMs: number = Math.min(120, fullMs),
): number {
  return prefersReducedMotion() ? reducedMs : fullMs;
}

export function canRunAmbientMotion(): boolean {
  if (prefersReducedMotion()) return false;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") {
    return false;
  }
  return true;
}

export function isSystemReducedMotion(): boolean {
  return systemPrefersReducedMotion();
}
