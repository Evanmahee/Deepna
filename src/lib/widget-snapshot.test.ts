import { describe, expect, it } from "vitest";
import {
  buildTodayPayload,
  pickFocusHabit,
  pickNextHabit,
  pickPriorityHabits,
  resolveMantraText,
  toWidgetHabitItem,
} from "@/lib/widget-snapshot";
import type { HabitLogRow, HabitRowData } from "@/types/today";

function habit(partial: Partial<HabitRowData> & Pick<HabitRowData, "id" | "name">): HabitRowData {
  return {
    user_id: "u1",
    time_block_id: null,
    icon_emoji: "⭐",
    habit_type: "good",
    description: null,
    icon_color: null,
    missed_days_count: 0,
    archived: false,
    sort_order: 0,
    tracking_mode: "boolean",
    ...partial,
  };
}

describe("widget-snapshot", () => {
  it("calcule la progression du jour", () => {
    const habits = [
      habit({ id: "h1", name: "A", sort_order: 0 }),
      habit({ id: "h2", name: "B", sort_order: 1 }),
    ];
    const logs: HabitLogRow[] = [
      {
        id: "l1",
        habit_id: "h1",
        user_id: "u1",
        logged_on: "2026-07-15",
        completed: true,
        value: 0,
        completed_at: null,
      },
    ];

    const today = buildTodayPayload(habits, logs, "2026-07-15");
    expect(today.progress_pct).toBe(50);
    expect(today.remaining_count).toBe(1);
    expect(today.next_habit?.id).toBe("h2");
  });

  it("priorise deep work pour le widget focus", () => {
    const habits = [
      habit({ id: "h1", name: "Eau", sort_order: 0 }),
      habit({
        id: "h2",
        name: "Deep Work",
        sort_order: 1,
        tracking_mode: "duration",
        target_value: 20,
        unit: "min",
      }),
    ];
    const logsByHabitId = {};

    const focus = pickFocusHabit(habits, logsByHabitId, null);
    expect(focus?.id).toBe("h2");
  });

  it("retourne jusqu'à 3 habitudes prioritaires", () => {
    const habits = [
      habit({ id: "h1", name: "Un", sort_order: 0 }),
      habit({ id: "h2", name: "Deux", sort_order: 1 }),
      habit({ id: "h3", name: "Trois", sort_order: 2 }),
      habit({ id: "h4", name: "Quatre", sort_order: 3 }),
    ];
    const items = pickPriorityHabits(habits, {});
    expect(items).toHaveLength(3);
    expect(items.map((h) => h.id)).toEqual(["h1", "h2", "h3"]);
  });

  it("utilise le mantra personnalisé si défini", () => {
    const mantra = resolveMantraText("Mon mantra perso", "2026-07-15");
    expect(mantra.is_custom).toBe(true);
    expect(mantra.text).toBe("Mon mantra perso");
  });

  it("formate une habitude duration avec minutes restantes", () => {
    const h = habit({
      id: "h1",
      name: "Deep Work",
      tracking_mode: "duration",
      target_value: 20,
      unit: "min",
    });
    const log: HabitLogRow = {
      id: "l1",
      habit_id: "h1",
      user_id: "u1",
      logged_on: "2026-07-15",
      completed: false,
      value: 5,
      completed_at: null,
    };
    const item = toWidgetHabitItem(h, log);
    expect(item.subtitle).toBe("15 min restantes");
  });

  it("choisit la prochaine habitude non terminée", () => {
    const habits = [
      habit({ id: "h1", name: "Fait", sort_order: 0 }),
      habit({ id: "h2", name: "Suivant", sort_order: 1 }),
    ];
    const logsByHabitId = {
      h1: {
        id: "l1",
        habit_id: "h1",
        user_id: "u1",
        logged_on: "2026-07-15",
        completed: true,
        value: 0,
        completed_at: null,
      },
    };
    expect(pickNextHabit(habits, logsByHabitId)?.name).toBe("Suivant");
  });
});
