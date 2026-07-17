import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayUtcString } from "@/lib/dates";
import { resolveWidgetUserId } from "@/lib/widget-auth";

type PostBody = {
  habitId?: string;
  loggedOn?: string;
};

export async function POST(request: Request) {
  const userId = await resolveWidgetUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Token widget invalide" }, { status: 401 });
  }

  const body = (await request.json()) as PostBody;
  const habitId = body.habitId;
  if (!habitId) {
    return NextResponse.json({ error: "habitId requis" }, { status: 400 });
  }

  const loggedOn = body.loggedOn?.match(/^\d{4}-\d{2}-\d{2}$/)
    ? body.loggedOn
    : todayUtcString();

  const admin = createAdminClient();

  const { data: habit, error: habitErr } = await admin
    .from("habits")
    .select("id, missed_days_count")
    .eq("id", habitId)
    .eq("user_id", userId)
    .maybeSingle();

  if (habitErr || !habit) {
    return NextResponse.json({ error: "Habitude introuvable" }, { status: 404 });
  }

  const { data: existing } = await admin
    .from("habit_logs")
    .select("id, completed")
    .eq("habit_id", habitId)
    .eq("logged_on", loggedOn)
    .maybeSingle();

  const wasCompleted = Boolean(existing?.completed);
  const nextCompleted = true;
  const n = habit.missed_days_count ?? 0;
  const newMissed = wasCompleted ? n : Math.max(0, n - 1);

  const { error: upsertErr } = await admin.from("habit_logs").upsert(
    {
      habit_id: habitId,
      user_id: userId,
      logged_on: loggedOn,
      completed: nextCompleted,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "habit_id,logged_on" },
  );

  if (upsertErr) {
    return NextResponse.json({ error: upsertErr.message }, { status: 500 });
  }

  if (newMissed !== n) {
    await admin
      .from("habits")
      .update({ missed_days_count: newMissed })
      .eq("id", habitId)
      .eq("user_id", userId);
  }

  return NextResponse.json({ ok: true, completed: true, habit_id: habitId });
}
