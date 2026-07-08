import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { todayUtcString } from "@/lib/dates";
import { serializeSupabaseError } from "@/lib/supabase-errors";

export async function GET(request: Request) {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const url = new URL(request.url);
  const date = url.searchParams.get("date")?.trim() || todayUtcString();

  const { data: memberships, error: memErr } = await supabase
    .from("motivation_group_members")
    .select("group_id")
    .eq("user_id", user.id);

  if (memErr) {
    return NextResponse.json(
      { error: "Impossible de charger", supabase: serializeSupabaseError(memErr) },
      { status: 500 },
    );
  }

  const groupIds = (memberships ?? []).map((m) => m.group_id as string);
  if (groupIds.length === 0) {
    return NextResponse.json({ activities: [], flames_by_group: {} });
  }

  const { data: activities, error: actErr } = await supabase
    .from("motivation_group_activities")
    .select(
      "id, group_id, actor_user_id, actor_name, kind, message, activity_date, created_at",
    )
    .in("group_id", groupIds)
    .eq("activity_date", date)
    .eq("kind", "day_complete")
    .order("created_at", { ascending: false });

  if (actErr) {
    if (actErr.message.includes("does not exist")) {
      return NextResponse.json({ activities: [], flames_by_group: {} });
    }
    return NextResponse.json(
      { error: "Impossible de charger", supabase: serializeSupabaseError(actErr) },
      { status: 500 },
    );
  }

  const flames_by_group: Record<string, boolean> = {};
  for (const act of activities ?? []) {
    const gid = act.group_id as string;
    const actorId = act.actor_user_id as string;
    if (actorId !== user.id) {
      flames_by_group[gid] = true;
    }
  }

  return NextResponse.json({
    activities: activities ?? [],
    flames_by_group,
  });
}
