import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import {
  confirm,
  error,
  guidance,
  micro,
  resetHapticDebounceForTests,
  success,
  warning,
} from "@/lib/haptics";

function installWindowMocks() {
  vi.stubGlobal("window", {
    matchMedia: (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)" ? false : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });

  vi.stubGlobal("navigator", {
    vibrate: vi.fn(() => true),
    userAgent: "Mozilla/5.0 (Linux; Android 14)",
  });

  vi.stubGlobal("document", {
    visibilityState: "visible",
  });
}

describe("triggerMotionHaptic", () => {
  beforeEach(() => {
    resetHapticDebounceForTests();
    installWindowMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("mappe selection vers guidance", () => {
    expect(triggerMotionHaptic("selection")).toBe(true);
    expect(JSON.stringify(guidance)).toBe(JSON.stringify([20, 200, 20]));
  });

  it("mappe light vers micro", () => {
    expect(triggerMotionHaptic("light")).toBe(true);
    expect(micro).toBe(20);
  });

  it("mappe medium vers confirm", () => {
    expect(triggerMotionHaptic("medium")).toBe(true);
    expect(confirm).toBe(25);
  });

  it("expose les niveaux success, warning et error", () => {
    expect(success).toEqual([30, 50, 30]);
    expect(warning).toEqual([60, 80, 60]);
    expect(error).toEqual([40, 30, 40, 30]);
  });
});
