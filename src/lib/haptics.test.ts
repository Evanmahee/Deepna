import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  HAPTICS_STORAGE_KEY,
  isHapticsEnabled,
  normalizeHapticPattern,
  resetHapticDebounceForTests,
  triggerCelebrationHaptic,
  triggerHaptic,
} from "./haptics";

function installWindowMocks(options: {
  reducedMotion?: boolean;
  hapticsStorage?: string | null;
  vibrate?: ReturnType<typeof vi.fn>;
  userAgent?: string;
}) {
  const storage = new Map<string, string>();
  if (options.hapticsStorage) {
    storage.set(HAPTICS_STORAGE_KEY, options.hapticsStorage);
  }

  const vibrate = options.vibrate ?? vi.fn();

  vi.stubGlobal("window", {
    matchMedia: (query: string) => ({
      matches:
        query === "(prefers-reduced-motion: reduce)" &&
        Boolean(options.reducedMotion),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });

  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, value);
    },
    removeItem: (key: string) => {
      storage.delete(key);
    },
    clear: () => storage.clear(),
  });

  vi.stubGlobal("navigator", {
    vibrate,
    userAgent: options.userAgent ?? "Mozilla/5.0 (Macintosh; Intel Mac OS X)",
  });

  return { vibrate, storage };
}

describe("normalizeHapticPattern", () => {
  it("relève les pulses trop courts", () => {
    expect(normalizeHapticPattern(8)).toBe(20);
    expect(normalizeHapticPattern([10, 50, 15])).toEqual([20, 50, 20]);
  });
});

describe("isHapticsEnabled", () => {
  beforeEach(() => {
    resetHapticDebounceForTests();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("retourne true par défaut quand le mouvement n'est pas réduit", () => {
    installWindowMocks({ reducedMotion: false });
    expect(isHapticsEnabled()).toBe(true);
  });

  it("retourne false si prefers-reduced-motion est actif", () => {
    installWindowMocks({ reducedMotion: true });
    expect(isHapticsEnabled()).toBe(false);
  });

  it("retourne false si deepna:haptics vaut off", () => {
    installWindowMocks({ hapticsStorage: "off" });
    expect(isHapticsEnabled()).toBe(false);
  });

  it("retourne true si deepna:haptics vaut on", () => {
    installWindowMocks({ hapticsStorage: "on" });
    expect(isHapticsEnabled()).toBe(true);
  });
});

describe("triggerHaptic", () => {
  beforeEach(() => {
    resetHapticDebounceForTests();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("n'appelle pas vibrate si les haptics sont désactivés", () => {
    const { vibrate } = installWindowMocks({
      reducedMotion: true,
    });
    expect(triggerHaptic(15)).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("debounce par clé pour éviter les doubles déclenchements", () => {
    const { vibrate } = installWindowMocks({ reducedMotion: false });
    expect(triggerHaptic(15, { key: "test", debounceMs: 100 })).toBe(true);
    expect(triggerHaptic(15, { key: "test", debounceMs: 100 })).toBe(false);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it("annule la vibration précédente sur Android web", () => {
    const { vibrate } = installWindowMocks({
      reducedMotion: false,
      userAgent: "Mozilla/5.0 (Linux; Android 14)",
    });
    triggerHaptic(25);
    expect(vibrate).toHaveBeenCalledWith(0);
    expect(vibrate).toHaveBeenCalledWith(25);
  });

  it("triggerCelebrationHaptic debounce sur 1200 ms", () => {
    const { vibrate } = installWindowMocks({ reducedMotion: false });
    expect(triggerCelebrationHaptic()).toBe(true);
    expect(triggerCelebrationHaptic()).toBe(false);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });
});
