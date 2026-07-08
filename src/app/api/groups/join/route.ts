import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { createAdminClient } from "@/lib/supabase/admin";
import { serializeSupabaseError } from "@/lib/supabase-errors";
import { normalizeInviteCode } from "@/lib/motivation-groups";

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

type JoinBody = { code?: string };

export async function POST(request: Request) {
  const body = (await request.json()) as JoinBody;
  const code = normalizeInviteCode(body.code ?? "");

  if (code.length < 4) {
    return apiError("Code d'invitation invalide", 400);
  }

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  const admin = createAdminClient();
  const { data: group, error: groupErr } = await admin
    .from("motivation_groups")
    .select("id, name, emoji")
    .eq("invite_code", code)
    .maybeSingle();

  if (groupErr) {
    if (groupErr.message.includes("relation") && groupErr.message.includes("does not exist")) {
      return apiError("Fonctionnalité en cours de déploiement — réessaie bientôt", 503);
    }
    return apiError("Impossible de trouver ce groupe", 500, serializeSupabaseError(groupErr));
  }

  if (!group) {
    return apiError("Aucun groupe avec ce code", 404);
  }

  const { data: existing } = await supabase
    .from("motivation_group_members")
    .select("group_id")
    .eq("group_id", group.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ group_id: group.id, already_member: true });
  }

  const { error: joinErr } = await supabase.from("motivation_group_members").insert({
    group_id: group.id,
    user_id: user.id,
  });

  if (joinErr) {
    return apiError("Impossible de rejoindre le groupe", 500, serializeSupabaseError(joinErr));
  }

  return NextResponse.json({
    group_id: group.id,
    group_name: group.name,
    group_emoji: group.emoji,
    already_member: false,
  });
}
