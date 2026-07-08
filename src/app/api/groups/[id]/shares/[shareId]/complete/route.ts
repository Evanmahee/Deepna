import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { todayUtcString } from "@/lib/dates";
import { serializeSupabaseError } from "@/lib/supabase-errors";

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

type RouteContext = { params: Promise<{ id: string; shareId: string }> };

type Body = { logged_on?: string; completed?: boolean };

export async function POST(request: Request, context: RouteContext) {
  const { id: groupId, shareId } = await context.params;
  const body = (await request.json()) as Body;
  const loggedOn = body.logged_on?.trim() || todayUtcString();
  const completed = body.completed !== false;

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  const { data: share } = await supabase
    .from("motivation_group_shares")
    .select("id, group_id, interaction_mode, share_kind, title")
    .eq("id", shareId)
    .eq("group_id", groupId)
    .maybeSingle();

  if (!share) {
    return apiError("Élément introuvable", 404);
  }

  const mode = (share.interaction_mode as string | null) ?? "suggestion";
  const kind = share.share_kind as string;
  const canCompleteInTeam =
    mode === "common" || kind === "new_habit" || kind === "existing_habit";
  if (!canCompleteInTeam) {
    return apiError("Cet élément est une suggestion — importe-le dans ton Today", 400);
  }

  const { data, error } = await supabase
    .from("motivation_group_share_completions")
    .upsert(
      {
        share_id: shareId,
        user_id: user.id,
        logged_on: loggedOn,
        completed,
        completed_at: new Date().toISOString(),
      },
      { onConflict: "share_id,user_id,logged_on" },
    )
    .select("completed")
    .single();

  if (error) {
    if (error.message.includes("does not exist")) {
      return apiError(
        "Migration Today équipes requise — exécute 202607072100_motivation_groups_today.sql",
        503,
      );
    }
    return apiError("Impossible d'enregistrer", 500, serializeSupabaseError(error));
  }

  return NextResponse.json({ completed: data.completed });
}
