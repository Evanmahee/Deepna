import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

type RouteContext = { params: Promise<{ id: string; userId: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: groupId, userId: targetUserId } = await context.params;

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  const { data: group } = await supabase
    .from("motivation_groups")
    .select("owner_id")
    .eq("id", groupId)
    .maybeSingle();

  if (!group) {
    return apiError("Groupe introuvable", 404);
  }
  if (group.owner_id !== user.id) {
    return apiError("Seul le créateur peut retirer un membre", 403);
  }
  if (targetUserId === user.id) {
    return apiError("Utilise « Quitter le groupe » pour toi-même", 400);
  }

  const { error } = await supabase
    .from("motivation_group_members")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", targetUserId);

  if (error) {
    return apiError("Impossible de retirer ce membre", 500, serializeSupabaseError(error));
  }

  await supabase
    .from("motivation_group_member_settings")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", targetUserId);

  return NextResponse.json({ ok: true });
}
