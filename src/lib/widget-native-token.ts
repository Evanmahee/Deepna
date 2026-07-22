import { Capacitor, registerPlugin } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";

const WIDGET_TOKEN_KEY = "widget_api_token";
const WIDGET_TOKEN_SESSION_KEY = "deepna_widget_token_draft";

type WidgetTokenPlugin = {
  set(options: { token: string; baseUrl?: string }): Promise<void>;
  clear(): Promise<void>;
  reload(): Promise<void>;
  setSnapshot(options: { json: string }): Promise<void>;
};

/** Singleton — n’appeler registerPlugin qu’une fois. */
let widgetTokenPlugin: WidgetTokenPlugin | null | undefined;

function getWidgetTokenPlugin(): WidgetTokenPlugin | null {
  if (widgetTokenPlugin !== undefined) return widgetTokenPlugin;
  if (!Capacitor.isNativePlatform()) {
    widgetTokenPlugin = null;
    return null;
  }
  try {
    widgetTokenPlugin = registerPlugin<WidgetTokenPlugin>("WidgetToken");
  } catch {
    widgetTokenPlugin = null;
  }
  return widgetTokenPlugin;
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function isWidgetTokenPluginAvailable(): boolean {
  if (!isNativeApp()) return false;
  if (Capacitor.isPluginAvailable("WidgetToken")) return true;
  return getWidgetTokenPlugin() !== null;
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
    // ignore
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

function currentAppOrigin(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return window.location.origin;
  } catch {
    return undefined;
  }
}

export async function saveWidgetTokenNative(token: string): Promise<boolean> {
  if (!isNativeApp()) return false;

  const plugin = getWidgetTokenPlugin();
  if (!plugin) return false;

  try {
    await plugin.set({
      token,
      baseUrl: currentAppOrigin(),
    });
  } catch {
    return false;
  }

  try {
    await Preferences.set({ key: WIDGET_TOKEN_KEY, value: token });
  } catch {
    // ignore
  }

  return true;
}

export async function reloadNativeWidgets(): Promise<void> {
  if (!isNativeApp()) return;
  const plugin = getWidgetTokenPlugin();
  if (!plugin) return;
  try {
    await plugin.reload();
  } catch {
    // ignore
  }
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;
let syncInFlight: Promise<void> | null = null;
/** Si une sync arrive pendant un fetch, on en relance une après. */
let syncDirty = false;

/**
 * Pousse le snapshot frais (session WebView) vers l’App Group puis recharge
 * WidgetKit — à appeler après confirmation API (pas avant).
 */
export function syncNativeWidgets(delayMs = 0): void {
  if (!isNativeApp()) return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    void runSyncNativeWidgets();
  }, delayMs);
}

async function runSyncNativeWidgets(): Promise<void> {
  if (syncInFlight) {
    syncDirty = true;
    return syncInFlight;
  }

  syncInFlight = (async () => {
    const plugin = getWidgetTokenPlugin();
    if (!plugin) return;

    do {
      syncDirty = false;
      let pushed = false;

      try {
        const res = await fetch("/api/widget/snapshot", { cache: "no-store" });
        if (res.ok) {
          const raw = (await res.json()) as Record<string, unknown>;
          // Payload allégé pour le bridge Capacitor + WidgetKit.
          const slim = {
            generated_at: raw.generated_at,
            today: raw.today,
            counter: raw.counter,
            focus: raw.focus,
            mantra: raw.mantra,
            slots: raw.slots,
          };
          await plugin.setSnapshot({ json: JSON.stringify(slim) });
          pushed = true;
        }
      } catch {
        // fallback reload
      }

      if (!pushed) {
        try {
          await plugin.reload();
        } catch {
          // ignore
        }
      }
    } while (syncDirty);
  })().finally(() => {
    syncInFlight = null;
  });

  return syncInFlight;
}

export async function readWidgetTokenNative(): Promise<string | null> {
  if (!isNativeApp()) return null;

  try {
    const { value } = await Preferences.get({ key: WIDGET_TOKEN_KEY });
    if (value) return value;
  } catch {
    // ignore
  }

  return null;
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
