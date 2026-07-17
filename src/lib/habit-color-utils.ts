import type { CSSProperties } from "react";
import {
  CLARTE_HABIT_HEX_PALETTE,
  clarteHabitCardBorder,
  clarteHabitCategoryByHex,
} from "@/lib/clarte-palette";
import type { ResolvedColorScheme } from "@/lib/color-scheme-prefs";
import { HABIT_CARD_PALETTE, resolveVividHabitColor } from "@/lib/habit-colors";

export type Rgb = { r: number; g: number; b: number };

export const COLOR_SIMILARITY_THRESHOLD = 42;

/** Fond de base pour anneaux emoji — adapté au thème. */
function habitIconMatteBase(scheme: ResolvedColorScheme): Rgb {
  if (scheme === "light") return { r: 255, g: 255, b: 255 };
  return { r: 11, g: 13, b: 18 };
}

export function hexToRgb(hex: string): Rgb {
  const normalized = hex.replace("#", "").toUpperCase();
  const value =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

/** Teinte RGB 0–1 pour LiquidGlassCanvas. */
export function hexToRgb01(hex: string): [number, number, number] {
  const { r, g, b } = hexToRgb(resolveVividHabitColor(hex));
  return [r / 255, g / 255, b / 255];
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/** Mélange une couleur vive vers une base sombre (effet mat). */
export function blendHabitRgb(vivid: Rgb, base: Rgb, vividWeight: number): Rgb {
  const w = Math.min(1, Math.max(0, vividWeight));
  return {
    r: Math.round(vivid.r * w + base.r * (1 - w)),
    g: Math.round(vivid.g * w + base.g * (1 - w)),
    b: Math.round(vivid.b * w + base.b * (1 - w)),
  };
}

/** Accent pastel pour sous-titres (« Chaque jour ») — version claire Clarté. */
export function habitPastelAccentHex(hex: string): string {
  const cat = clarteHabitCategoryByHex(resolveVividHabitColor(hex));
  return cat.accentLabel;
}

export function colorDistance(a: string, b: string): number {
  const c1 = hexToRgb(a);
  const c2 = hexToRgb(b);
  const dr = c1.r - c2.r;
  const dg = c1.g - c2.g;
  const db = c1.b - c2.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

export function colorsTooSimilar(a: string, b: string): boolean {
  if (a.toUpperCase() === b.toUpperCase()) return true;
  return colorDistance(a, b) < COLOR_SIMILARITY_THRESHOLD;
}

export function pickDistinctHabitColor(options: {
  avoid?: string[];
  prefer?: string;
  random?: boolean;
}): string {
  const avoid = (options.avoid ?? []).map((c) => c.toUpperCase());
  const candidates = HABIT_CARD_PALETTE.filter(
    (hex) => !avoid.some((a) => colorsTooSimilar(hex, a)),
  );
  const pool = candidates.length > 0 ? candidates : [...HABIT_CARD_PALETTE];

  if (options.prefer) {
    const prefer = options.prefer.toUpperCase();
    const preferred = pool.find((c) => c.toUpperCase() === prefer);
    if (preferred) return preferred;
  }

  if (options.random) {
    return pool[Math.floor(Math.random() * pool.length)]!;
  }

  return pool[0]!;
}

/** Dégradé carte — saturé comme les anciennes cartes pilier. */
export function habitCardGradientStyle(
  hex: string,
  scheme: ResolvedColorScheme = "dark",
): CSSProperties {
  const vivid = resolveVividHabitColor(hex);
  const { r, g, b } = hexToRgb(vivid);
  const light = scheme === "light";

  if (light) {
    const midR = Math.round(r * 0.35 + 255 * 0.65);
    const midG = Math.round(g * 0.3 + 255 * 0.7);
    const midB = Math.round(b * 0.28 + 255 * 0.72);
    return {
      background: `linear-gradient(148deg, rgba(${r}, ${g}, ${b}, 0.32) 0%, rgba(${midR}, ${midG}, ${midB}, 0.55) 38%, rgba(255, 255, 255, 0.96) 100%)`,
      borderColor: `rgba(${r}, ${g}, ${b}, 0.35)`,
      boxShadow: `0 8px 24px rgba(${r}, ${g}, ${b}, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.85)`,
      ["--habit-accent" as string]: vivid,
    };
  }

  const midR = Math.round(r * 0.58 + 18);
  const midG = Math.round(g * 0.48 + 22);
  const midB = Math.round(b * 0.45 + 32);
  const darkR = Math.max(12, Math.round(r * 0.2));
  const darkG = Math.max(14, Math.round(g * 0.16));
  const darkB = Math.max(20, Math.round(b * 0.24 + 18));

  return {
    background: `linear-gradient(148deg, rgba(${r}, ${g}, ${b}, 0.58) 0%, rgba(${midR}, ${midG}, ${midB}, 0.48) 34%, rgba(${darkR}, ${darkG}, ${darkB}, 0.94) 100%)`,
    borderColor: `rgba(${r}, ${g}, ${b}, 0.5)`,
    boxShadow: `0 10px 32px rgba(${r}, ${g}, ${b}, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.2)`,
    ["--habit-accent" as string]: vivid,
  };
}

/** Dégradé carte — liquid glass Clarté : verre translucide teinté.
 *  Trois couches : reflet spéculaire blanc en haut, halo d'accent, puis
 *  fumée sombre/claire très transparente pour laisser le backdrop-filter
 *  et la réfraction SVG réfracter le fond de l'écran. */
export function habitCardPastelGradientStyle(
  hex: string,
  scheme: ResolvedColorScheme = "dark",
): CSSProperties {
  const vivid = resolveVividHabitColor(hex);
  const cat = clarteHabitCategoryByHex(vivid);
  const { r, g, b } = cat.tint;
  const light = scheme === "light";

  const background = light ? "transparent" : `
      radial-gradient(ellipse 90% 65% at 8% -18%, rgba(255, 255, 255, 0.16) 0%, transparent 54%),
      radial-gradient(130% 145% at 14% -12%, rgba(${r}, ${g}, ${b}, 0.24) 0%, rgba(${r}, ${g}, ${b}, 0.07) 50%, transparent 78%),
      linear-gradient(125deg, rgba(${r}, ${g}, ${b}, 0.16) 0%, rgba(21, 24, 32, 0.18) 42%, rgba(21, 24, 32, 0.28) 100%)
    `;

  return {
    background,
    /* Bordure double-ton : le haut capte la lumière, le bas ancre le verre */
    ...(light
      ? {
          borderColor: "transparent",
          borderTopColor: "transparent",
          borderLeftColor: "transparent",
          borderBottomColor: "transparent",
          borderRightColor: "transparent",
        }
      : {
          borderColor: clarteHabitCardBorder(cat),
          borderTopColor: `rgba(${Math.round(r * 0.4 + 153)}, ${Math.round(g * 0.4 + 153)}, ${Math.round(b * 0.4 + 153)}, 0.58)`,
          borderLeftColor: `rgba(${Math.round(r * 0.5 + 100)}, ${Math.round(g * 0.5 + 100)}, ${Math.round(b * 0.5 + 100)}, 0.3)`,
          borderBottomColor: "rgba(0, 0, 0, 0.42)",
          borderRightColor: `rgba(${Math.round(r * 0.3)}, ${Math.round(g * 0.3)}, ${Math.round(b * 0.3)}, 0.38)`,
        }),
    boxShadow: light
      ? `
      inset 0 -1px 0 rgba(15, 20, 25, 0.02),
      0 2px 8px rgba(15, 20, 25, 0.03)
    `
      : `
      inset 0 1px 0 rgba(255, 255, 255, 0.18),
      inset 1px 0 0 rgba(255, 255, 255, 0.07),
      inset 0 -1px 0 rgba(0, 0, 0, 0.34),
      inset 0 0 28px rgba(${r}, ${g}, ${b}, 0.06),
      0 1px 2px rgba(0, 0, 0, 0.32),
      0 10px 28px rgba(0, 0, 0, 0.3),
      0 4px 16px rgba(${r}, ${g}, ${b}, 0.14)
    `,
    backdropFilter: light
      ? "blur(28px) saturate(190%) contrast(1.02)"
      : "blur(28px) saturate(175%)",
    WebkitBackdropFilter: light
      ? "blur(28px) saturate(190%) contrast(1.02)"
      : "blur(28px) saturate(175%)",
    ["--habit-accent" as string]: vivid,
    ["--habit-accent-pastel" as string]: cat.accentLabel,
    ["--habit-tint-rgb" as string]: `${r}, ${g}, ${b}`,
  };
}

export function habitCardSurfaceStyle(
  hex: string,
  pastel: boolean,
  scheme: ResolvedColorScheme = "dark",
): CSSProperties {
  return pastel
    ? habitCardPastelGradientStyle(hex, scheme)
    : habitCardGradientStyle(hex, scheme);
}

/** Teinte stable pour en-têtes de section sans couleur dédiée. */
export function resolveSectionAccentColor(
  sectionId: string,
  preferredHex?: string | null,
): string {
  if (preferredHex) return resolveVividHabitColor(preferredHex);
  const palette = CLARTE_HABIT_HEX_PALETTE;
  let hash = 0;
  for (let i = 0; i < sectionId.length; i++) {
    hash = (hash + sectionId.charCodeAt(i) * (i + 3)) % palette.length;
  }
  return palette[hash]!;
}

export function habitEmojiRingPastelStyle(
  hex: string,
  scheme: ResolvedColorScheme = "dark",
): CSSProperties {
  const vivid = resolveVividHabitColor(hex);
  const cat = clarteHabitCategoryByHex(vivid);
  const { r, g, b } = cat.tint;
  const base = habitIconMatteBase(scheme);
  const light = scheme === "light";

  return {
    background: `radial-gradient(circle at 50% 36%, rgba(${r}, ${g}, ${b}, ${light ? 0.36 : 0.34}) 0%, rgba(${r}, ${g}, ${b}, ${light ? 0.14 : 0.14}) 48%, rgba(${base.r}, ${base.g}, ${base.b}, ${light ? 0 : 0.72}) 100%)`,
    borderColor: `rgba(${r}, ${g}, ${b}, ${light ? cat.borderOpacity * 1.15 : cat.borderOpacity})`,
    boxShadow: light
      ? `
      0 0 22px rgba(${r}, ${g}, ${b}, 0.32),
      0 0 10px rgba(${r}, ${g}, ${b}, 0.18),
      0 4px 12px rgba(15, 20, 25, 0.04)
    `
      : `
      inset 0 1px 0 rgba(255, 255, 255, 0.1),
      0 0 12px rgba(${r}, ${g}, ${b}, 0.12)
    `,
  };
}
