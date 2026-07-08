import { CLARTE_HABIT_HEX_PALETTE } from "@/lib/clarte-palette";

export const HABIT_PILLARS = [
  "corps",
  "mental",
  "nutrition",
  "sommeil",
  "productivite",
] as const;

export type HabitPillar = (typeof HABIT_PILLARS)[number];

export const PILLAR_LABELS: Record<HabitPillar, string> = {
  corps: "Corps",
  mental: "Mental",
  nutrition: "Nutrition",
  sommeil: "Sommeil",
  productivite: "Productivité",
};

export function isHabitPillar(value: string | null | undefined): value is HabitPillar {
  return HABIT_PILLARS.includes(value as HabitPillar);
}

type PillarCardStyle = {
  card: string;
  accent: string;
  emojiRing: string;
};

/** Palette Clarté — 6 familles de teintes habitudes. */
export const HABIT_PASTEL_PALETTE = CLARTE_HABIT_HEX_PALETTE;

/** Accents par pilier — palette Clarté. */
const PILLAR_ACCENT_COLORS: Record<HabitPillar, string> = {
  corps: "#4ECDC4",
  mental: "#7B9EFF",
  nutrition: "#34D399",
  sommeil: "#9B8CFF",
  productivite: "#E15050",
};

const PILLAR_CARD_STYLES: Record<HabitPillar, PillarCardStyle> = {
  corps: {
    card: "habit-card habit-card--corps",
    accent: "text-muted",
    emojiRing: "habit-emoji-ring habit-emoji-ring--corps",
  },
  mental: {
    card: "habit-card habit-card--mental",
    accent: "text-muted",
    emojiRing: "habit-emoji-ring habit-emoji-ring--mental",
  },
  nutrition: {
    card: "habit-card habit-card--nutrition",
    accent: "text-muted",
    emojiRing: "habit-emoji-ring habit-emoji-ring--nutrition",
  },
  sommeil: {
    card: "habit-card habit-card--sommeil",
    accent: "text-muted",
    emojiRing: "habit-emoji-ring habit-emoji-ring--sommeil",
  },
  productivite: {
    card: "habit-card habit-card--productivite",
    accent: "text-muted",
    emojiRing: "habit-emoji-ring habit-emoji-ring--productivite",
  },
};

function hashHabitId(habitId: string): number {
  let hash = 0;
  for (let i = 0; i < habitId.length; i += 1) {
    hash = (hash * 31 + habitId.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Couleur pastel unique par habitude (fallback hors liste ordonnée). */
export function getHabitPastelAccent(habitId: string): string {
  return HABIT_PASTEL_PALETTE[hashHabitId(habitId) % HABIT_PASTEL_PALETTE.length];
}

/** Ordre canonique : blocs triés, puis habitudes par sort_order, puis sans créneau. */
export function flattenHabitsCanonical<
  T extends {
    id: string;
    time_block_id: string | null;
    sort_order?: number | null;
    name: string;
  },
>(timeBlocks: { id: string }[], habits: T[]): T[] {
  const byBlock = new Map<string | null, T[]>();
  for (const h of habits) {
    const key = h.time_block_id;
    const arr = byBlock.get(key) ?? [];
    arr.push(h);
    byBlock.set(key, arr);
  }
  for (const arr of byBlock.values()) {
    arr.sort(
      (a, b) =>
        (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
        a.name.localeCompare(b.name, "fr"),
    );
  }
  const result: T[] = [];
  for (const block of timeBlocks) {
    result.push(...(byBlock.get(block.id) ?? []));
  }
  result.push(...(byBlock.get(null) ?? []));
  return result;
}

/**
 * Aucune paire d'habitudes consécutives ne partage la même couleur pastel.
 * L'ordre suit flattenHabitsCanonical.
 */
export function buildConsecutivePastelAccentMap(
  orderedHabits: { id: string }[],
): Map<string, string> {
  const map = new Map<string, string>();
  let previous: string | null = null;

  for (const habit of orderedHabits) {
    let index = hashHabitId(habit.id) % HABIT_PASTEL_PALETTE.length;
    let color = HABIT_PASTEL_PALETTE[index];
    let attempts = 0;

    while (color === previous && attempts < HABIT_PASTEL_PALETTE.length - 1) {
      index = (index + 1) % HABIT_PASTEL_PALETTE.length;
      color = HABIT_PASTEL_PALETTE[index];
      attempts += 1;
    }

    map.set(habit.id, color);
    previous = color;
  }

  return map;
}

export function buildTodayHabitAccentMap(
  timeBlocks: { id: string }[],
  habits: { id: string; time_block_id: string | null; sort_order?: number | null; name: string }[],
): Map<string, string> {
  return buildConsecutivePastelAccentMap(flattenHabitsCanonical(timeBlocks, habits));
}

/** Pilier effectif : assigné en base, sinon rotation stable sur les 5 teintes. */
export function resolveHabitPillar(
  pillar: string | null | undefined,
  habitId?: string,
): HabitPillar {
  if (pillar && isHabitPillar(pillar)) {
    return pillar;
  }
  if (!habitId) {
    return HABIT_PILLARS[0];
  }
  let hash = 0;
  for (let i = 0; i < habitId.length; i += 1) {
    hash = (hash * 31 + habitId.charCodeAt(i)) >>> 0;
  }
  return HABIT_PILLARS[hash % HABIT_PILLARS.length];
}

export function getPillarAccentColor(
  pillar: string | null | undefined,
  habitId?: string,
  accentOverride?: string | null,
): string {
  if (accentOverride) {
    return accentOverride;
  }
  if (habitId) {
    return getHabitPastelAccent(habitId);
  }
  return PILLAR_ACCENT_COLORS[resolveHabitPillar(pillar, habitId)];
}

export function getPillarCardStyle(
  pillar: string | null | undefined,
  habitId?: string,
): PillarCardStyle {
  return PILLAR_CARD_STYLES[resolveHabitPillar(pillar, habitId)];
}

export function getHabitCardClass(
  pillar: string | null | undefined,
  completed: boolean,
  habitId?: string,
): string {
  const style = getPillarCardStyle(pillar, habitId);
  const completedClass = completed
    ? "habit-card--completed ring-2 ring-white/25 brightness-[1.1] saturate-[1.15]"
    : "";
  return `${style.card} ${completedClass}`.trim();
}
