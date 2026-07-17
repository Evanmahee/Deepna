import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { motionDuration } from "@/lib/motion";
import { REDUCE_MOTION_PREF_KEY } from "@/lib/appearance-prefs";

function installWindowMocks(storage: Map<string, string>) {
  vi.stubGlobal("window", {
    matchMedia: (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)" ? false : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
      clear: () => {
        storage.clear();
      },
    },
  });
}

describe("motion tokens", () => {
  let storage: Map<string, string>;

  beforeEach(() => {
    storage = new Map();
    installWindowMocks(storage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("réduit la durée quand la préférence locale est active", () => {
    storage.set(REDUCE_MOTION_PREF_KEY, "1");
    expect(motionDuration(420)).toBe(120);
  });
});
