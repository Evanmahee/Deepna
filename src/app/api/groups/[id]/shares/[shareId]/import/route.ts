import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

type RouteContext = { params: Promise<{ id: string; shareId: string }> };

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
      "id, group_id, share_kind, title, icon_emoji, description, payload, quit_counter_id",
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

  return apiError(
    "Import de groupe d'habitudes bientôt disponible — configure-le depuis Partage",
    501,
  );
}
