import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: groupId } = await context.params;

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  const { error } = await supabase
    .from("motivation_group_members")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", user.id);

  if (error) {
    return apiError("Impossible de quitter le groupe", 500, serializeSupabaseError(error));
  }

  return NextResponse.json({ ok: true });
}

type PatchBody = { name?: string; emoji?: string };

export async function PATCH(request: Request, context: RouteContext) {
  const { id: groupId } = await context.params;
  const body = (await request.json()) as PatchBody;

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
    return apiError("Seul le créateur peut modifier le groupe", 403);
  }

  const name = body.name?.trim();
  const emoji = body.emoji?.trim();

  if (name !== undefined && (name.length < 2 || name.length > 40)) {
    return apiError("Le nom doit faire entre 2 et 40 caractères", 400);
  }

  const patch: Record<string, string> = {};
  if (name !== undefined) patch.name = name;
  if (emoji !== undefined) patch.emoji = emoji || "🔥";
  if (Object.keys(patch).length === 0) {
    return apiError("Aucune modification", 400);
  }

  const { data: updated, error } = await supabase
    .from("motivation_groups")
    .update(patch)
    .eq("id", groupId)
    .select("id, name, emoji, invite_code, owner_id, created_at")
    .single();

  if (error) {
    return apiError("Impossible de modifier le groupe", 500, serializeSupabaseError(error));
  }

  return NextResponse.json({ group: updated });
}
