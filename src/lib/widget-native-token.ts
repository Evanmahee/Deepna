import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";

const WIDGET_TOKEN_KEY = "widget_api_token";
const WIDGET_TOKEN_SESSION_KEY = "deepna_widget_token_draft";

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function readWidgetTokenDraft(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(WIDGET_TOKEN_SESSION_KEY);
  } catch {
    return null;
  }
}

export function writeWidgetTokenDraft(token: string): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(WIDGET_TOKEN_SESSION_KEY, token);
  } catch {
    // ignore quota / private mode
  }
}

export function clearWidgetTokenDraft(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(WIDGET_TOKEN_SESSION_KEY);
  } catch {
    // ignore
  }
}

export async function saveWidgetTokenNative(token: string): Promise<boolean> {
  if (!isNativeApp()) return false;
  await Preferences.set({ key: WIDGET_TOKEN_KEY, value: token });
  return true;
}

export async function readWidgetTokenNative(): Promise<string | null> {
  if (!isNativeApp()) return null;
  const { value } = await Preferences.get({ key: WIDGET_TOKEN_KEY });
  return value ?? null;
}

function fallbackCopyText(text: string): boolean {
  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-1000px";
  textarea.style.left = "-1000px";
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

export async function copyText(text: string): Promise<boolean> {
  if (!text.trim()) return false;

  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through
  }

  if (isNativeApp()) {
    try {
      const { Clipboard } = await import("@capacitor/clipboard");
      await Clipboard.write({ string: text });
      return true;
    } catch {
      // fall through
    }
  }

  return fallbackCopyText(text);
}
