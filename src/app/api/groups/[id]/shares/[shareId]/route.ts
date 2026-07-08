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

export async function DELETE(_request: Request, context: RouteContext) {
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
    .select("id, group_id, created_by")
    .eq("id", shareId)
    .eq("group_id", groupId)
    .maybeSingle();

  if (!share) {
    return apiError("Élément introuvable", 404);
  }

  const { data: group } = await supabase
    .from("motivation_groups")
    .select("owner_id")
    .eq("id", groupId)
    .maybeSingle();

  const isOwner = group?.owner_id === user.id;
  const isAuthor = share.created_by === user.id;
  if (!isOwner && !isAuthor) {
    return apiError("Tu ne peux retirer que tes propres partages", 403);
  }

  const { error } = await supabase
    .from("motivation_group_shares")
    .delete()
    .eq("id", shareId)
    .eq("group_id", groupId);

  if (error) {
    return apiError("Impossible de retirer", 500, serializeSupabaseError(error));
  }

  return NextResponse.json({ ok: true });
}
