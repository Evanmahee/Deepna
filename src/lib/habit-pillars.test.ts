import { describe, expect, it } from "vitest";
import { buildHabitDisplayColorMap } from "./habit-color-placement";
import { colorsTooSimilar } from "./habit-color-utils";
import { flattenHabitsCanonical, HABIT_PASTEL_PALETTE } from "./habit-pillars";

describe("buildHabitDisplayColorMap", () => {
  it("évite deux couleurs trop proches consécutives", () => {
    const habits = Array.from({ length: 24 }, (_, i) => ({
      id: `habit-${i}`,
      icon_color: null as string | null,
      time_block_id: null,
      sort_order: i,
      name: `H${i}`,
    }));

    const ordered = flattenHabitsCanonical([], habits);
    const map = buildHabitDisplayColorMap([], habits);
    const colors = ordered.map((h) => map.get(h.id)!);

    for (let i = 1; i < colors.length; i += 1) {
      expect(colorsTooSimilar(colors[i]!, colors[i - 1]!)).toBe(false);
    }
    expect(HABIT_PASTEL_PALETTE).toContain(colors[0]);
  });
});
