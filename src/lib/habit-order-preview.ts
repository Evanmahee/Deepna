import { createClient } from "@/lib/supabase/client";
import type { HabitRowData, TimeBlockRow } from "@/types/today";

export const HABITS_ORDER_CHANGED_EVENT = "deepna-habits-order-changed";

export function dispatchHabitsOrderChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(HABITS_ORDER_CHANGED_EVENT));
}

export type HabitOrderPreviewItem = {
  id: string;
  name: string;
  emoji: string;
  groupTitle: string | null;
};

export async function fetchHabitOrderPreview(
  limit = 8,
): Promise<HabitOrderPreviewItem[]> {
  const supabase = createClient();
  const [tbRes, habitsRes] = await Promise.all([
    supabase
      .from("time_blocks")
      .select("id, title, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("habits")
      .select("id, name, icon_emoji, sort_order, time_block_id")
      .eq("archived", false)
      .order("sort_order", { ascending: true }),
  ]);

  const blocks = (tbRes.data ?? []) as Pick<
    TimeBlockRow,
    "id" | "title" | "sort_order"
  >[];
  const habits = ((habitsRes.data ?? []) as HabitRowData[]).sort(
    (a, b) =>
      (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
      a.name.localeCompare(b.name, "fr"),
  );

  const blockById = new Map(blocks.map((b) => [b.id, b.title]));
  const byBlock = new Map<string | null, HabitRowData[]>();
  for (const h of habits) {
    const key = h.time_block_id;
    const arr = byBlock.get(key) ?? [];
    arr.push(h);
    byBlock.set(key, arr);
  }

  const ordered: HabitOrderPreviewItem[] = [];
  for (const block of blocks) {
    for (const h of byBlock.get(block.id) ?? []) {
      ordered.push({
        id: h.id,
        name: h.name,
        emoji: h.icon_emoji ?? "•",
        groupTitle: block.title,
      });
      if (ordered.length >= limit) return ordered;
    }
  }
  for (const h of byBlock.get(null) ?? []) {
    ordered.push({
      id: h.id,
      name: h.name,
      emoji: h.icon_emoji ?? "•",
      groupTitle: null,
    });
    if (ordered.length >= limit) return ordered;
  }
  return ordered;
}

export async function resetHabitsCustomOrder(): Promise<void> {
  const supabase = createClient();
  const [tbRes, habitsRes] = await Promise.all([
    supabase.from("time_blocks").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("habits")
      .select("*")
      .eq("archived", false)
      .order("name", { ascending: true }),
  ]);

  const blocks = ((tbRes.data ?? []) as TimeBlockRow[]).sort((a, b) =>
    a.title.localeCompare(b.title, "fr"),
  );
  const habits = (habitsRes.data ?? []) as HabitRowData[];

  const byBlock = new Map<string | null, HabitRowData[]>();
  for (const h of habits) {
    const key = h.time_block_id;
    const arr = byBlock.get(key) ?? [];
    arr.push(h);
    byBlock.set(key, arr);
  }
  for (const [, list] of byBlock) {
    list.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  }

  const groups: Array<{ time_block_id: string | null; habit_ids: string[] }> =
    blocks.map((block) => ({
      time_block_id: block.id,
      habit_ids: (byBlock.get(block.id) ?? []).map((h) => h.id),
    }));

  const unassigned = byBlock.get(null) ?? [];
  if (unassigned.length > 0) {
    groups.push({
      time_block_id: null,
      habit_ids: unassigned.map((h) => h.id),
    });
  }

  if (groups.some((g) => g.habit_ids.length > 0)) {
    const res = await fetch("/api/habits/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groups }),
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(j.error ?? "Réinitialisation impossible");
  }

  if (blocks.length > 0) {
    const res = await fetch("/api/time-blocks/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ block_ids: blocks.map((b) => b.id) }),
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(j.error ?? "Réinitialisation des groupes impossible");
  }

  dispatchHabitsOrderChanged();
}
