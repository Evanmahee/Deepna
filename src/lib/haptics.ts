import { Capacitor } from "@capacitor/core";
import {
  Haptics,
  ImpactStyle,
  NotificationType,
} from "@capacitor/haptics";

export type HapticPattern = number | number[];

export type HapticPreset =
  | "micro"
  | "confirm"
  | "soft"
  | "success"
  | "celebration"
  | "warning"
  | "error"
  | "guidance";

/** Durée minimale perceptible sur la plupart des moteurs Android web. */
const ANDROID_MIN_PULSE_MS = 20;

export const micro = 20;
export const confirm = 25;
export const soft = 30;
export const success: HapticPattern = [30, 50, 30];
export const celebration: HapticPattern = [40, 60, 40, 60, 80];
export const warning: HapticPattern = [60, 80, 60];
export const error: HapticPattern = [40, 30, 40, 30];
export const guidance: HapticPattern = [20, 200, 20];

export const HAPTICS_STORAGE_KEY = "deepna:haptics";

const CELEBRATION_DEBOUNCE_MS = 1200;
const DEFAULT_KEY_DEBOUNCE_MS = 50;

const lastTriggeredAt = new Map<string, number>();

export type HapticsPlatform =
  | "native-ios"
  | "native-android"
  | "web-android"
  | "web-ios"
  | "web-other"
  | "unsupported";

function isAndroidWeb(): boolean {
  if (typeof navigator === "undefined") return false;
  return /android/i.test(navigator.userAgent);
}

function isIOSWeb(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function getHapticsPlatform(): HapticsPlatform {
  if (Capacitor.isNativePlatform()) {
    return Capacitor.getPlatform() === "ios" ? "native-ios" : "native-android";
  }
  if (isHapticsWebVibrateSupported()) {
    return isAndroidWeb() ? "web-android" : "web-other";
  }
  if (isIOSWeb()) return "web-ios";
  return "unsupported";
}

/** Normalise les pulses trop courts pour les moteurs Android web. */
export function normalizeHapticPattern(pattern: HapticPattern): HapticPattern {
  if (typeof pattern === "number") {
    if (pattern <= 0) return pattern;
    return pattern < ANDROID_MIN_PULSE_MS ? ANDROID_MIN_PULSE_MS : pattern;
  }

  return pattern.map((segment, index) => {
    const isPulse = index % 2 === 0;
    if (!isPulse || segment <= 0) return segment;
    return segment < ANDROID_MIN_PULSE_MS ? ANDROID_MIN_PULSE_MS : segment;
  });
}

function isHapticsWebVibrateSupported(): boolean {
  return typeof navigator !== "undefined" && "vibrate" in navigator;
}

export function isHapticsSupported(): boolean {
  if (Capacitor.isNativePlatform()) return true;
  return isHapticsWebVibrateSupported();
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isHapticsOffInStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(HAPTICS_STORAGE_KEY) === "off";
  } catch {
    return false;
  }
}

export function isHapticsEnabled(): boolean {
  if (prefersReducedMotion()) return false;
  if (isHapticsOffInStorage()) return false;
  return true;
}

function patternToPreset(pattern: HapticPattern): HapticPreset | null {
  const presets: Record<HapticPreset, HapticPattern> = {
    micro,
    confirm,
    soft,
    success,
    celebration,
    warning,
    error,
    guidance,
  };

  for (const [name, value] of Object.entries(presets) as [HapticPreset, HapticPattern][]) {
    if (JSON.stringify(value) === JSON.stringify(pattern)) {
      return name;
    }
  }

  if (pattern === micro) return "micro";
  if (pattern === confirm) return "confirm";
  if (pattern === soft) return "soft";
  return null;
}

function triggerNativeHaptic(preset: HapticPreset): boolean {
  switch (preset) {
    case "micro":
      void Haptics.impact({ style: ImpactStyle.Light });
      return true;
    case "confirm":
      void Haptics.impact({ style: ImpactStyle.Medium });
      return true;
    case "soft":
      void Haptics.impact({ style: ImpactStyle.Light });
      return true;
    case "success":
      void Haptics.notification({ type: NotificationType.Success });
      return true;
    case "celebration":
      void Haptics.notification({ type: NotificationType.Success });
      void Haptics.impact({ style: ImpactStyle.Heavy });
      return true;
    case "warning":
      void Haptics.notification({ type: NotificationType.Warning });
      return true;
    case "error":
      void Haptics.notification({ type: NotificationType.Error });
      return true;
    case "guidance":
      void Haptics.selectionChanged();
      return true;
    default:
      return false;
  }
}

function triggerWebVibrate(pattern: HapticPattern): boolean {
  const normalized = normalizeHapticPattern(pattern);

  try {
    if (isAndroidWeb()) {
      navigator.vibrate(0);
    }
    navigator.vibrate(normalized);
    return true;
  } catch {
    return false;
  }
}

/**
 * Déclenche une vibration / retour haptique.
 * - **App native iOS/Android** (Capacitor) : Taptic Engine / vibrateur système.
 * - **Android Chrome** : API Vibration web.
 * - **iOS Safari / PWA** : non supporté par Apple (aucune API web) — il faut l'app native.
 *
 * Appeler de façon **synchrone** dans la chaîne du geste utilisateur (tap).
 */
export function triggerHaptic(
  pattern: HapticPattern,
  options?: { debounceMs?: number; key?: string },
): boolean {
  if (!isHapticsEnabled()) return false;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") {
    return false;
  }

  const key = options?.key;
  const debounceMs =
    options?.debounceMs ?? (key ? DEFAULT_KEY_DEBOUNCE_MS : 0);

  if (key && debounceMs > 0) {
    const now = Date.now();
    const last = lastTriggeredAt.get(key) ?? 0;
    if (now - last < debounceMs) return false;
    lastTriggeredAt.set(key, now);
  }

  if (Capacitor.isNativePlatform()) {
    const preset = patternToPreset(pattern);
    if (preset) return triggerNativeHaptic(preset);
    void Haptics.impact({ style: ImpactStyle.Medium });
    return true;
  }

  if (!isHapticsWebVibrateSupported()) return false;
  return triggerWebVibrate(pattern);
}

export function triggerCelebrationHaptic(): boolean {
  return triggerHaptic(celebration, {
    key: "celebration",
    debounceMs: CELEBRATION_DEBOUNCE_MS,
  });
}

/** Réinitialise le debounce (tests uniquement). */
export function resetHapticDebounceForTests(): void {
  lastTriggeredAt.clear();
}

export function readHapticsUserPreference(): boolean {
  if (typeof window === "undefined") return true;
  return !isHapticsOffInStorage();
}

export function writeHapticsUserPreference(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(HAPTICS_STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // ignore
  }
}

export function isHapticsToggleAvailable(): boolean {
  return isHapticsSupported();
}
