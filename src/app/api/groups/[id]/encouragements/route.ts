import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayUtcString } from "@/lib/dates";
import { serializeSupabaseError } from "@/lib/supabase-errors";
import { sendPushToUsers } from "@/lib/push-send-users";
import { memberDisplayName } from "@/lib/motivation-groups";

const KINDS = ["bravo", "force", "on_y_croit"] as const;
type EncourageKind = (typeof KINDS)[number];

const KIND_TO_DB: Record<EncourageKind, string> = {
  bravo: "encourage_bravo",
  force: "encourage_force",
  on_y_croit: "encourage_croyance",
};

const KIND_LABEL: Record<EncourageKind, string> = {
  bravo: "Bravo",
  force: "Force",
  on_y_croit: "On y croit",
};

const DAILY_LIMIT_PER_TARGET = 10;

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { id: groupId } = await context.params;
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  let body: { to_user_id?: string; kind?: string };
  try {
    body = (await request.json()) as { to_user_id?: string; kind?: string };
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const toUserId = body.to_user_id?.trim();
  const kind = body.kind as EncourageKind | undefined;
  if (!toUserId || !kind || !KINDS.includes(kind)) {
    return NextResponse.json(
      { error: "to_user_id et kind (bravo|force|on_y_croit) requis" },
      { status: 400 },
    );
  }
  if (toUserId === user.id) {
    return NextResponse.json(
      { error: "Tu ne peux pas t'encourager toi-même" },
      { status: 400 },
    );
  }

  const { data: memberships, error: memErr } = await supabase
    .from("motivation_group_members")
    .select("user_id")
    .eq("group_id", groupId)
    .in("user_id", [user.id, toUserId]);

  if (memErr) {
    return NextResponse.json(
      { error: "Impossible de vérifier l'équipe", supabase: serializeSupabaseError(memErr) },
      { status: 500 },
    );
  }
  const memberIds = new Set((memberships ?? []).map((m) => m.user_id as string));
  if (!memberIds.has(user.id) || !memberIds.has(toUserId)) {
    return NextResponse.json(
      { error: "Les deux utilisateurs doivent être dans l'équipe" },
      { status: 403 },
    );
  }

  const activityDate = todayUtcString();
  const dbKind = KIND_TO_DB[kind];

  const { count, error: countErr } = await supabase
    .from("motivation_group_activities")
    .select("id", { count: "exact", head: true })
    .eq("group_id", groupId)
    .eq("actor_user_id", user.id)
    .eq("target_user_id", toUserId)
    .eq("activity_date", activityDate)
    .like("kind", "encourage_%");

  if (countErr && !countErr.message.includes("does not exist")) {
    /* column may miss before migration — continue and let insert fail clearly */
  }
  if ((count ?? 0) >= DAILY_LIMIT_PER_TARGET) {
    return NextResponse.json(
      { error: "Trop d'encouragements aujourd'hui pour ce membre" },
      { status: 429 },
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, name")
    .eq("id", user.id)
    .maybeSingle();
  const actorName = memberDisplayName(
    profile?.display_name as string | null,
    profile?.name as string | null,
  );
  const label = KIND_LABEL[kind];
  const message = `${actorName} · ${label}`;

  const { data: inserted, error: insertErr } = await supabase
    .from("motivation_group_activities")
    .insert({
      group_id: groupId,
      actor_user_id: user.id,
      target_user_id: toUserId,
      kind: dbKind,
      actor_name: actorName,
      message,
      activity_date: activityDate,
    })
    .select("id")
    .maybeSingle();

  if (insertErr) {
    if (
      insertErr.message.includes("does not exist") ||
      insertErr.message.includes("encourage_")
    ) {
      return NextResponse.json(
        {
          error: "Migration SQL requise (encouragements)",
          migration_pending: true,
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Envoi impossible", supabase: serializeSupabaseError(insertErr) },
      { status: 500 },
    );
  }

  try {
    const admin = createAdminClient();
    const { data: settings } = await admin
      .from("motivation_group_member_settings")
      .select("notify_peer_complete")
      .eq("group_id", groupId)
      .eq("user_id", toUserId)
      .maybeSingle();
    const notify = settings?.notify_peer_complete !== false;
    if (notify) {
      await sendPushToUsers(
        [toUserId],
        "Encouragement",
        `${actorName} t'envoie « ${label} »`,
      );
    }
  } catch {
    /* push optional */
  }

  return NextResponse.json({ ok: true, id: inserted?.id, kind, label });
}
