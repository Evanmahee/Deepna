import { isValidHabitColor, resolveVividHabitColor } from "@/lib/habit-colors";
import { colorsTooSimilar, pickDistinctHabitColor } from "@/lib/habit-color-utils";
import { flattenHabitsCanonical } from "@/lib/habit-pillars";

export type HabitColorRef = {
  id: string;
  icon_color: string | null;
  time_block_id: string | null;
  sort_order?: number | null;
  name: string;
};

/**
 * Couleur affichée par habitude — jamais identique ni trop proche de la précédente.
 */
export function buildHabitDisplayColorMap(
  timeBlocks: { id: string }[],
  habits: HabitColorRef[],
): Map<string, string> {
  const ordered = flattenHabitsCanonical(timeBlocks, habits);
  const map = new Map<string, string>();
  let previous: string | null = null;

  for (let i = 0; i < ordered.length; i += 1) {
    const habit = ordered[i]!;
    const next = ordered[i + 1];
    const nextStored =
      next && isValidHabitColor(next.icon_color)
        ? resolveVividHabitColor(next.icon_color)
        : null;
    const stored = isValidHabitColor(habit.icon_color)
      ? resolveVividHabitColor(habit.icon_color)
      : null;

    let color = stored;
    if (!color || (previous && colorsTooSimilar(color, previous))) {
      const avoid = [previous, nextStored].filter((c): c is string => Boolean(c));
      color = pickDistinctHabitColor({ avoid, prefer: stored ?? undefined });
    }

    map.set(habit.id, color);
    previous = color;
  }

  return map;
}

/** Couleur par défaut à la création — aléatoire, distincte des voisins visuels. */
export function pickDefaultHabitColorForInsert(
  timeBlocks: { id: string }[],
  habits: HabitColorRef[],
  timeBlockId: string | null,
): string {
  const ordered = flattenHabitsCanonical(timeBlocks, habits);
  let insertAt = ordered.length;

  if (timeBlockId) {
    const firstInBlock = ordered.findIndex((h) => h.time_block_id === timeBlockId);
    if (firstInBlock >= 0) {
      let last = firstInBlock;
      while (
        last + 1 < ordered.length &&
        ordered[last + 1]?.time_block_id === timeBlockId
      ) {
        last += 1;
      }
      insertAt = last + 1;
    }
  }

  const avoid: string[] = [];
  const above = insertAt > 0 ? ordered[insertAt - 1] : undefined;
  const below = insertAt < ordered.length ? ordered[insertAt] : undefined;

  for (const neighbor of [above, below]) {
    if (neighbor && isValidHabitColor(neighbor.icon_color)) {
      avoid.push(resolveVividHabitColor(neighbor.icon_color));
    }
  }

  return pickDistinctHabitColor({ avoid, random: true });
}

/** @deprecated Alias — utiliser buildHabitDisplayColorMap */
export function buildTodayHabitAccentMap(
  timeBlocks: { id: string }[],
  habits: HabitColorRef[],
): Map<string, string> {
  return buildHabitDisplayColorMap(timeBlocks, habits);
}
