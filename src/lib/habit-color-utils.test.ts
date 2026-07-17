import { describe, expect, it } from "vitest";
import {
  blendHabitRgb,
  colorsTooSimilar,
  habitCardPastelGradientStyle,
  habitPastelAccentHex,
  hexToRgb,
  pickDistinctHabitColor,
} from "./habit-color-utils";

describe("colorsTooSimilar", () => {
  it("détecte les couleurs identiques", () => {
    expect(colorsTooSimilar("#7B9EFF", "#7B9EFF")).toBe(true);
  });

  it("détecte les bleus proches", () => {
    expect(colorsTooSimilar("#7B9EFF", "#9B8CFF")).toBe(true);
  });

  it("accepte des couleurs éloignées", () => {
    expect(colorsTooSimilar("#7B9EFF", "#E15050")).toBe(false);
  });
});

describe("pickDistinctHabitColor", () => {
  it("évite les couleurs voisines", () => {
    const color = pickDistinctHabitColor({ avoid: ["#7B9EFF", "#9B8CFF"] });
    expect(colorsTooSimilar(color, "#7B9EFF")).toBe(false);
    expect(colorsTooSimilar(color, "#9B8CFF")).toBe(false);
  });
});

describe("habitCardPastelGradientStyle", () => {
  it("compose un verre translucide teinté et expose un accent pastel Clarté", () => {
    const style = habitCardPastelGradientStyle("#34D399");
    /* Trois couches : spéculaire radial, halo d'accent, puis fumée 125deg (design liquid glass) */
    expect(style.background).toContain("radial-gradient");
    expect(style.background).toContain("linear-gradient(125deg");
    expect(style.background).toContain("rgba(21, 24, 32, 0.28)");
    expect(style.backdropFilter).toContain("blur");
    expect(style["--habit-accent-pastel"]).toBe("#7EE9BE");
    expect(style.borderColor).toContain("0.32");
  });
});

describe("blendHabitRgb", () => {
  it("adoucit la couleur vers la base sombre", () => {
    const vivid = hexToRgb("#6BCB9A");
    const blended = blendHabitRgb(vivid, { r: 14, g: 16, b: 22 }, 0.28);
    expect(blended.r).toBeLessThan(vivid.r);
    expect(blended.g).toBeLessThan(vivid.g);
    expect(blended.b).toBeLessThan(vivid.b);
  });
});

describe("habitPastelAccentHex", () => {
  it("retourne le label Clarté de la catégorie", () => {
    expect(habitPastelAccentHex("#7B9EFF")).toBe("#9DB4FF");
    expect(habitPastelAccentHex("#E15050")).toBe("#FF9E9E");
  });
});
