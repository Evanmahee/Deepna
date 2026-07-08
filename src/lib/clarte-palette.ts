/**
 * Deepna — palette « Clarté » (dark mode)
 * Source : design system officiel (bg-base #0B0D12, teintes 18–28 %, gradient 120deg).
 */

export type ClarteRgb = { r: number; g: number; b: number };

export type ClarteHabitCategory = {
  id: string;
  /** Teinte pour gradient / bordure (RGB vif) */
  tint: ClarteRgb;
  /** Label clair — sous-titres « Chaque jour », barre de progression */
  accentLabel: string;
  /** Opacité teinte dans le gradient carte (0.18–0.28) */
  gradientOpacity: number;
  /** Opacité bordure (0.25–0.35) */
  borderOpacity: number;
  /** Hex de référence pour pickers / stockage */
  hex: string;
};

/** Fin de gradient carte habitudes — rgba(21, 24, 32, 0.9) */
export const CLARTE_CARD_DARK_END = "rgba(21, 24, 32, 0.9)" as const;
export const CLARTE_CARD_LIGHT_END = "rgba(255, 255, 255, 0.62)" as const;
export const CLARTE_CARD_GRADIENT_ANGLE = "120deg" as const;

export function clarteCardGradientEnd(): string {
  if (typeof document !== "undefined") {
    return document.documentElement.getAttribute("data-theme") === "light"
      ? CLARTE_CARD_LIGHT_END
      : CLARTE_CARD_DARK_END;
  }
  return CLARTE_CARD_DARK_END;
}

export const CLARTE = {
  bg: {
    base: "#0B0D12",
    elevated: "#14181F",
    glassFill: "rgba(255, 255, 255, 0.06)",
    glassBorder: "rgba(255, 255, 255, 0.09)",
    sheet: "#14181F",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "#8B95A8",
    tertiary: "#5B6478",
    mutedLight: "#C7CDD9",
    caption: "#7A8296",
  },
  accent: {
    main: "#4D9FFF",
    light: "#7FCBFF",
    nav: "#6EAAFF",
    gradientStart: "#5AAAFF",
    gradientEnd: "#2E7FD6",
  },
  status: {
    success: "#34D399",
    successLight: "#7EE9BE",
    alert: "#E5626B",
    gold: "#FFB43C",
  },
  counter: {
    amber: {
      tint: { r: 255, g: 159, b: 77 } as ClarteRgb,
      accentLabel: "#FFC98A",
      accent: "#FF9F4D",
      gradientOpacity: 0.24,
      borderOpacity: 0.28,
      borderRgb: { r: 255, g: 180, b: 110 },
    },
    blue: {
      tint: { r: 77, g: 159, b: 255 } as ClarteRgb,
      accentLabel: "#7FCBFF",
      accent: "#4D9FFF",
      gradientOpacity: 0.24,
      borderOpacity: 0.28,
    },
  },
  habitCategories: [
    {
      id: "indigo",
      tint: { r: 123, g: 158, b: 255 },
      accentLabel: "#9DB4FF",
      gradientOpacity: 0.28,
      borderOpacity: 0.35,
      hex: "#7B9EFF",
    },
    {
      id: "violet",
      tint: { r: 155, g: 140, b: 255 },
      accentLabel: "#C1B4FF",
      gradientOpacity: 0.26,
      borderOpacity: 0.3,
      hex: "#9B8CFF",
    },
    {
      id: "turquoise",
      tint: { r: 78, g: 205, b: 196 },
      accentLabel: "#7EDBD1",
      gradientOpacity: 0.26,
      borderOpacity: 0.3,
      hex: "#4ECDC4",
    },
    {
      id: "coral",
      tint: { r: 225, g: 80, b: 80 },
      accentLabel: "#FF9E9E",
      gradientOpacity: 0.22,
      borderOpacity: 0.28,
      hex: "#E15050",
    },
    {
      id: "green",
      tint: { r: 52, g: 211, b: 153 },
      accentLabel: "#7EE9BE",
      gradientOpacity: 0.24,
      borderOpacity: 0.32,
      hex: "#34D399",
    },
    {
      id: "violet-light",
      tint: { r: 140, g: 110, b: 255 },
      accentLabel: "#B9A8FF",
      gradientOpacity: 0.26,
      borderOpacity: 0.3,
      hex: "#8C6EFF",
    },
  ] satisfies ClarteHabitCategory[],
} as const;

/** Hex utilisables pour pickers & assignation habitudes */
export const CLARTE_HABIT_HEX_PALETTE = CLARTE.habitCategories.map((c) => c.hex);

export function clarteHabitCategoryByHex(hex: string): ClarteHabitCategory {
  const upper = hex.replace("#", "").toUpperCase();
  const exact = CLARTE.habitCategories.find(
    (c) => c.hex.replace("#", "").toUpperCase() === upper,
  );
  if (exact) return exact;

  let best = CLARTE.habitCategories[0]!;
  let bestDist = Infinity;
  for (const cat of CLARTE.habitCategories) {
    const dr = cat.tint.r - parseInt(upper.slice(0, 2), 16);
    const dg = cat.tint.g - parseInt(upper.slice(2, 4), 16);
    const db = cat.tint.b - parseInt(upper.slice(4, 6), 16);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      best = cat;
    }
  }
  return best;
}

export function clarteHabitCardGradient(cat: ClarteHabitCategory): string {
  const { r, g, b } = cat.tint;
  return `linear-gradient(${CLARTE_CARD_GRADIENT_ANGLE}, rgba(${r}, ${g}, ${b}, ${cat.gradientOpacity}) 0%, ${clarteCardGradientEnd()} 100%)`;
}

export function clarteHabitCardBorder(cat: ClarteHabitCategory): string {
  const { r, g, b } = cat.tint;
  return `rgba(${r}, ${g}, ${b}, ${cat.borderOpacity})`;
}

export function clarteCounterCardGradient(): string {
  const { tint, gradientOpacity } = CLARTE.counter.amber;
  return `linear-gradient(180deg, rgba(${tint.r}, ${tint.g}, ${tint.b}, ${gradientOpacity}) 0%, rgba(255, 255, 255, 0.03) 100%)`;
}

export function clarteCounterCardBorder(): string {
  const { r, g, b } = CLARTE.counter.amber.borderRgb;
  return `rgba(${r}, ${g}, ${b}, ${CLARTE.counter.amber.borderOpacity})`;
}
