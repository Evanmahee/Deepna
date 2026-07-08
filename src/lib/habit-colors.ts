import { CLARTE_HABIT_HEX_PALETTE } from "@/lib/clarte-palette";
import { HABIT_PASTEL_PALETTE } from "@/lib/habit-pillars";

export type HabitColor = {
  id: string;
  hex: string;
  label: string;
};

/** Palette carte — familles Clarté. */
export const HABIT_CARD_PALETTE: readonly string[] = HABIT_PASTEL_PALETTE;

export const HABIT_COLORS: HabitColor[] = [
  { id: "indigo", hex: "#7B9EFF", label: "Indigo — social" },
  { id: "violet", hex: "#9B8CFF", label: "Violet — repos" },
  { id: "turquoise", hex: "#4ECDC4", label: "Turquoise — soin" },
  { id: "coral", hex: "#E15050", label: "Corail — focus" },
  { id: "green", hex: "#34D399", label: "Vert — sport" },
  { id: "violet-light", hex: "#8C6EFF", label: "Violet clair — priorités" },
];

/** Pastilles affichées dans le bento création (le + ouvre la palette complète). */
export const HABIT_BENTO_COLOR_SWATCHES: readonly string[] = [
  "#9B8CFF",
  "#5BB5FF",
  "#6BCB9A",
  "#FFB347",
  "#FF8FAB",
] as const;

/** Palette complète (écran Couleur via +). */
const HABIT_QUICK_PICK_RAW = [
  ...HABIT_BENTO_COLOR_SWATCHES,
  ...CLARTE_HABIT_HEX_PALETTE,
  "#FCD34D",
  "#FB7185",
  "#38BDF8",
  "#C084FC",
  "#F97316",
  "#2DD4BF",
  "#E879F9",
] as const;

export const HABIT_QUICK_PICK_COLORS: string[] = HABIT_QUICK_PICK_RAW.filter(
  (hex, i, arr) => arr.findIndex((h) => h.toUpperCase() === hex.toUpperCase()) === i,
);

export const DEFAULT_HABIT_COLOR = CLARTE_HABIT_HEX_PALETTE[0]!;

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

/** Ancienne palette → familles Clarté. */
const LEGACY_MUTED_TO_VIVID: Record<string, string> = {
  "#FFFFFF": "#7B9EFF",
  "#A3A3A3": "#7B9EFF",
  "#525252": "#7B9EFF",
  "#000000": "#7B9EFF",
  "#C4A574": "#4ECDC4",
  "#6B8F71": "#34D399",
  "#6B7A8F": "#7B9EFF",
  "#8B6B7A": "#9B8CFF",
  "#8F6B6B": "#E15050",
  "#7A6B8F": "#8C6EFF",
  "#5B8FA8": "#4ECDC4",
  "#5B8F7A": "#34D399",
  "#5BB5FF": "#7B9EFF",
  "#6BCB9A": "#34D399",
  "#4DA3FF": "#7B9EFF",
  "#7CB8FF": "#7B9EFF",
  "#E07A7A": "#E15050",
  "#6366F1": "#8C6EFF",
};

export function isValidHabitColor(value: string | null | undefined): value is string {
  return typeof value === "string" && HEX_RE.test(value);
}

/** Couleur affichée sur les cartes — mappée vers une famille Clarté. */
export function resolveVividHabitColor(value: string | null | undefined): string {
  if (!isValidHabitColor(value)) {
    return DEFAULT_HABIT_COLOR;
  }
  const upper = value.toUpperCase();
  if (LEGACY_MUTED_TO_VIVID[upper]) {
    return LEGACY_MUTED_TO_VIVID[upper]!;
  }
  if (HABIT_COLORS.some((c) => c.hex.toUpperCase() === upper)) {
    return upper;
  }
  const { r, g, b } = (() => {
    const h = upper.replace("#", "");
    return {
      r: Number.parseInt(h.slice(0, 2), 16),
      g: Number.parseInt(h.slice(2, 4), 16),
      b: Number.parseInt(h.slice(4, 6), 16),
    };
  })();
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 28) {
    return HABIT_CARD_PALETTE[(r + g + b) % HABIT_CARD_PALETTE.length]!;
  }
  return upper;
}

export function normalizeHabitColor(value: string | null | undefined): string {
  if (isValidHabitColor(value)) {
    return value.toUpperCase();
  }
  return DEFAULT_HABIT_COLOR;
}

export function habitColorLabel(hex: string): string {
  return HABIT_COLORS.find((c) => c.hex.toUpperCase() === hex.toUpperCase())?.label ?? "Personnalisée";
}

/** Texte lisible sur fond de carte d'habitude. */
export function habitColorForeground(hex: string): string {
  const { r, g, b } = (() => {
    const h = normalizeHabitColor(hex).replace("#", "");
    return {
      r: Number.parseInt(h.slice(0, 2), 16),
      g: Number.parseInt(h.slice(2, 4), 16),
      b: Number.parseInt(h.slice(4, 6), 16),
    };
  })();
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#000000" : "#FFFFFF";
}
