import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

function isMissingSettingsTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const msg = String(error.message ?? "");
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    msg.includes("motivation_group_member_settings") ||
    msg.includes("schema cache")
  );
}

function settingsTableMissingResponse() {
  return apiError(
    "Réglages indisponibles — exécute la migration SQL des équipes dans Supabase",
    503,
    { code: "MIGRATION_REQUIRED" },
  );
}

async function upsertMemberSettings(
  supabase: Awaited<ReturnType<typeof createRouteHandlerClient>>,
  groupId: string,
  userId: string,
  notifyPeerComplete: boolean,
) {
  const { data: existing, error: readError } = await supabase
    .from("motivation_group_member_settings")
    .select("group_id")
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .maybeSingle();

  if (readError) {
    if (isMissingSettingsTable(readError)) return { error: readError, missingTable: true };
    return { error: readError, missingTable: false };
  }

  const payload = {
    notify_peer_complete: notifyPeerComplete,
    updated_at: new Date().toISOString(),
  };

  if (existing) {
    const { data, error } = await supabase
      .from("motivation_group_member_settings")
      .update(payload)
      .eq("group_id", groupId)
      .eq("user_id", userId)
      .select("notify_peer_complete")
      .single();
    return { data, error, missingTable: isMissingSettingsTable(error) };
  }

  const { data, error } = await supabase
    .from("motivation_group_member_settings")
    .insert({
      group_id: groupId,
      user_id: userId,
      notify_peer_complete: notifyPeerComplete,
    })
    .select("notify_peer_complete")
    .single();
  return { data, error, missingTable: isMissingSettingsTable(error) };
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id: groupId } = await context.params;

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

  const { data, error } = await supabase
    .from("motivation_group_member_settings")
    .select("notify_peer_complete")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    if (isMissingSettingsTable(error)) {
      return settingsTableMissingResponse();
    }
    return apiError("Impossible de charger les réglages", 500, serializeSupabaseError(error));
  }

  return NextResponse.json({
    settings: {
      notify_peer_complete: data?.notify_peer_complete ?? true,
    },
  });
}

type PatchBody = { notify_peer_complete?: boolean };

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

  const { data: membership } = await supabase
    .from("motivation_group_members")
    .select("group_id")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!membership) {
    return apiError("Tu n'es pas membre de ce groupe", 403);
  }

  if (typeof body.notify_peer_complete !== "boolean") {
    return apiError("notify_peer_complete requis", 400);
  }

  const { data, error, missingTable } = await upsertMemberSettings(
    supabase,
    groupId,
    user.id,
    body.notify_peer_complete,
  );

  if (missingTable) {
    return settingsTableMissingResponse();
  }

  if (error) {
    return apiError("Impossible d'enregistrer", 500, serializeSupabaseError(error));
  }

  return NextResponse.json({ settings: data });
}
