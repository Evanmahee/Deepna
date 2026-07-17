import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";
import { elapsedSince, formatElapsedCompact } from "@/lib/quit-counter-utils";
import type { ShareKind } from "@/lib/motivation-groups";
import { defaultInteractionMode } from "@/lib/motivation-groups";

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

type RouteContext = { params: Promise<{ id: string }> };

type Body = {
  share_kind?: ShareKind;
  habit_id?: string;
  time_block_id?: string;
  quit_counter_id?: string;
  quit_counter_ids?: string[];
  title?: string;
  icon_emoji?: string | null;
  description?: string | null;
};

const SHARE_SELECT =
  "id, group_id, created_by, share_kind, interaction_mode, habit_id, time_block_id, quit_counter_id, title, icon_emoji, description, payload, created_at";

const VALID_KINDS: ShareKind[] = [
  "new_habit",
  "existing_habit",
  "habit_group",
  "quit_counter",
];

function isIncompleteShareMigration(message: string, code?: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("quit_counter_id") ||
    lower.includes("time_block_id") ||
    lower.includes("payload") ||
    lower.includes("share_kind_check") ||
    lower.includes("motivation_group_shares_share_kind_check") ||
    code === "PGRST204"
  );
}

function shareMigrationError(supabase?: Record<string, unknown>) {
  return apiError(
    "Migration partage incomplète — exécute 202607072000_motivation_group_shares_extend.sql dans Supabase",
    503,
    supabase,
  );
}

export async function POST(request: Request, context: RouteContext) {
  const { id: groupId } = await context.params;
  const body = (await request.json()) as Body;

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  const { data: membership } = await supabase
    .from("motivation_group_members")
    .select("group_id")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!membership) {
    return apiError("Tu n'es pas membre de ce groupe", 403);
  }

  const shareKind = body.share_kind;
  if (!shareKind || !VALID_KINDS.includes(shareKind)) {
    return apiError("Type de partage invalide", 400);
  }

  if (shareKind === "quit_counter") {
    const ids = [
      ...(body.quit_counter_ids ?? []),
      ...(body.quit_counter_id ? [body.quit_counter_id] : []),
    ].filter((id, i, arr) => id && arr.indexOf(id) === i);

    if (ids.length === 0) {
      return apiError("Sélectionne au moins un compteur", 400);
    }

    const { data: counters, error: cErr } = await supabase
      .from("quit_counters")
      .select("id, name, icon_emoji, started_at")
      .eq("user_id", user.id)
      .eq("archived", false)
      .in("id", ids);

    if (cErr) {
      return apiError("Impossible de charger les compteurs", 500, serializeSupabaseError(cErr));
    }
    if ((counters ?? []).length !== ids.length) {
      return apiError("Un ou plusieurs compteurs sont introuvables", 404);
    }

    const rows = (counters ?? []).map((counter) => {
      const elapsed = formatElapsedCompact(elapsedSince(counter.started_at as string));
      return {
        group_id: groupId,
        created_by: user.id,
        share_kind: "quit_counter" as const,
        interaction_mode: defaultInteractionMode("quit_counter"),
        quit_counter_id: counter.id as string,
        habit_id: null,
        time_block_id: null,
        title: (counter.name as string).trim(),
        icon_emoji: (counter.icon_emoji as string | null) ?? "🛡️",
        description: `Série en cours : ${elapsed}`,
        payload: { elapsed_label: elapsed },
      };
    });

    const { data: created, error } = await supabase
      .from("motivation_group_shares")
      .insert(rows)
      .select(SHARE_SELECT);

    if (error) {
      const serialized = serializeSupabaseError(error);
      if (
        error.message.includes("does not exist") ||
        isIncompleteShareMigration(
          String(serialized.message ?? error.message),
          typeof serialized.code === "string" ? serialized.code : undefined,
        )
      ) {
        return shareMigrationError(serialized);
      }
      return apiError("Impossible de partager les compteurs", 500, serialized);
    }

    return NextResponse.json({ shares: created ?? [] });
  }

  let title = body.title?.trim() ?? "";
  let iconEmoji = body.icon_emoji?.trim() || null;
  let description = body.description?.trim() || null;
  let habitId: string | null = null;
  let timeBlockId: string | null = null;
  let payload: Record<string, unknown> | null = null;

  if (shareKind === "existing_habit") {
    if (!body.habit_id) {
      return apiError("Habitude requise", 400);
    }
    const { data: habit } = await supabase
      .from("habits")
      .select("id, name, icon_emoji, description")
      .eq("id", body.habit_id)
      .eq("user_id", user.id)
      .eq("archived", false)
      .maybeSingle();
    if (!habit) {
      return apiError("Habitude introuvable", 404);
    }
    habitId = habit.id as string;
    title = (habit.name as string).trim();
    iconEmoji = (habit.icon_emoji as string | null) ?? null;
    description = (habit.description as string | null) ?? description;
  } else if (shareKind === "habit_group") {
    if (!body.time_block_id) {
      return apiError("Groupe d'habitudes requis", 400);
    }
    const { data: block } = await supabase
      .from("time_blocks")
      .select("id, title, icon_emoji, notes, starts_at, ends_at")
      .eq("id", body.time_block_id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!block) {
      return apiError("Groupe introuvable", 404);
    }

    const { data: habitsInBlock } = await supabase
      .from("habits")
      .select("name")
      .eq("user_id", user.id)
      .eq("time_block_id", block.id)
      .eq("archived", false)
      .order("sort_order", { ascending: true });

    const habitNames = (habitsInBlock ?? []).map((h) => (h.name as string).trim()).filter(Boolean);
    if (habitNames.length === 0) {
      return apiError("Ce groupe ne contient aucune habitude", 400);
    }

    timeBlockId = block.id as string;
    title = (block.title as string).trim();
    iconEmoji = (block.icon_emoji as string | null) ?? "📁";
    const preview = habitNames.slice(0, 4).join(", ");
    const suffix = habitNames.length > 4 ? "…" : "";
    description =
      (block.notes as string | null)?.trim() ||
      `${habitNames.length} habitude${habitNames.length > 1 ? "s" : ""} : ${preview}${suffix}`;
    payload = {
      habit_count: habitNames.length,
      habit_names: habitNames,
      starts_at: block.starts_at as string | null,
      ends_at: block.ends_at as string | null,
    };
  } else if (title.length < 2 || title.length > 80) {
    return apiError("Le nom doit faire entre 2 et 80 caractères", 400);
  }

  const { data: created, error } = await supabase
    .from("motivation_group_shares")
    .insert({
      group_id: groupId,
      created_by: user.id,
      share_kind: shareKind,
      interaction_mode: defaultInteractionMode(shareKind),
      habit_id: habitId,
      time_block_id: timeBlockId,
      quit_counter_id: null,
      title,
      icon_emoji: iconEmoji,
      description,
      payload,
    })
    .select(SHARE_SELECT)
    .single();

  if (error) {
    const serialized = serializeSupabaseError(error);
    if (
      error.message.includes("does not exist") ||
      isIncompleteShareMigration(
        String(serialized.message ?? error.message),
        typeof serialized.code === "string" ? serialized.code : undefined,
      )
    ) {
      return shareMigrationError(serialized);
    }
    return apiError("Impossible de partager", 500, serialized);
  }

  return NextResponse.json({ share: created });
}
