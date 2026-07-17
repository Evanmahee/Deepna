import { NextResponse } from "next/server";
import { pickDefaultHabitColorForInsert } from "@/lib/habit-color-placement";
import { toScheduledTimeOnly } from "@/lib/notification-time";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

type RouteContext = { params: Promise<{ id: string; shareId: string }> };

type HabitGroupPayload = {
  habit_names?: string[];
  starts_at?: string | null;
  ends_at?: string | null;
};

function utcDayString(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(_request: Request, context: RouteContext) {
  const { id: groupId, shareId } = await context.params;

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  const { data: share } = await supabase
    .from("motivation_group_shares")
    .select(
      "id, group_id, share_kind, title, icon_emoji, description, payload, quit_counter_id, time_block_id",
    )
    .eq("id", shareId)
    .eq("group_id", groupId)
    .maybeSingle();

  if (!share) {
    return apiError("Élément introuvable", 404);
  }

  const kind = share.share_kind as string;

  if (kind === "new_habit") {
    const { data: habit, error } = await supabase
      .from("habits")
      .insert({
        user_id: user.id,
        name: (share.title as string).trim(),
        icon_emoji: (share.icon_emoji as string | null) ?? "⭐",
        description: (share.description as string | null) ?? null,
        archived: false,
      })
      .select("id, name")
      .single();

    if (error) {
      return apiError("Impossible de créer l'habitude", 500, serializeSupabaseError(error));
    }
    return NextResponse.json({ kind: "habit", habit });
  }

  if (kind === "quit_counter") {
    const { data: counter, error } = await supabase
      .from("quit_counters")
      .insert({
        user_id: user.id,
        name: (share.title as string).trim(),
        icon_emoji: (share.icon_emoji as string | null) ?? "🛡️",
        category: "autre",
      })
      .select("id, name")
      .single();

    if (error) {
      return apiError("Impossible de créer le compteur", 500, serializeSupabaseError(error));
    }
    return NextResponse.json({ kind: "quit_counter", counter });
  }

  if (kind === "existing_habit") {
    return apiError(
      "Cette habitude appartient à un autre membre — crée la tienne depuis Partage",
      400,
    );
  }

  if (kind === "habit_group") {
    const payload = (share.payload ?? {}) as HabitGroupPayload;
    const habitNames = (payload.habit_names ?? [])
      .map((name) => name.trim())
      .filter(Boolean);
    if (habitNames.length === 0) {
      return apiError("Ce groupe ne contient aucune habitude importable", 400);
    }

    let startsAt = toScheduledTimeOnly(payload.starts_at) ?? "09:00:00";
    let endsAt = toScheduledTimeOnly(payload.ends_at) ?? "10:00:00";

    if (share.time_block_id && !payload.starts_at) {
      const { data: sourceBlock } = await supabase
        .from("time_blocks")
        .select("starts_at, ends_at")
        .eq("id", share.time_block_id as string)
        .maybeSingle();
      if (sourceBlock) {
        startsAt = toScheduledTimeOnly(sourceBlock.starts_at as string) ?? startsAt;
        endsAt = toScheduledTimeOnly(sourceBlock.ends_at as string) ?? endsAt;
      }
    }

    const { data: maxBlock } = await supabase
      .from("time_blocks")
      .select("sort_order")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: block, error: blockError } = await supabase
      .from("time_blocks")
      .insert({
        user_id: user.id,
        title: (share.title as string).trim(),
        icon_emoji: (share.icon_emoji as string | null) ?? "📁",
        notes: (share.description as string | null) ?? null,
        starts_at: startsAt,
        ends_at: endsAt,
        block_date: utcDayString(),
        sort_order: ((maxBlock?.sort_order as number | undefined) ?? -1) + 1,
      })
      .select("id, title")
      .single();

    if (blockError || !block) {
      return apiError(
        "Impossible de créer le groupe",
        500,
        blockError ? serializeSupabaseError(blockError) : undefined,
      );
    }

    const [{ data: existingHabits }, { data: timeBlocks }] = await Promise.all([
      supabase
        .from("habits")
        .select("id, name, icon_color, time_block_id, sort_order")
        .eq("user_id", user.id)
        .eq("archived", false),
      supabase.from("time_blocks").select("id").eq("user_id", user.id),
    ]);

    const { data: maxHabit } = await supabase
      .from("habits")
      .select("sort_order")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const workingHabits = [...(existingHabits ?? [])];
    let nextSort = ((maxHabit?.sort_order as number | undefined) ?? -1) + 1;
    const createdHabits: { id: string; name: string }[] = [];

    for (const name of habitNames) {
      const icon_color = pickDefaultHabitColorForInsert(
        timeBlocks ?? [],
        workingHabits,
        block.id as string,
      );

      const { data: habit, error: habitError } = await supabase
        .from("habits")
        .insert({
          user_id: user.id,
          name,
          icon_emoji: "⭐",
          habit_type: "good",
          icon_color,
          frequency: "daily",
          tracking_mode: "boolean",
          archived: false,
          time_block_id: block.id,
          sort_order: nextSort,
        })
        .select("id, name")
        .single();

      if (habitError || !habit) {
        return apiError(
          `Impossible de créer l'habitude « ${name} »`,
          500,
          habitError ? serializeSupabaseError(habitError) : undefined,
        );
      }

      workingHabits.push({
        id: habit.id as string,
        name: habit.name as string,
        icon_color,
        time_block_id: block.id as string,
        sort_order: nextSort,
      });
      createdHabits.push({ id: habit.id as string, name: habit.name as string });
      nextSort += 1;
    }

    return NextResponse.json({
      kind: "habit_group",
      block,
      habits: createdHabits,
    });
  }

  return apiError("Type de partage non pris en charge", 400);
}
