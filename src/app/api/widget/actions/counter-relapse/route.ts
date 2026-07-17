import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveWidgetUserId } from "@/lib/widget-auth";

type PostBody = {
  counterId?: string;
  note?: string | null;
};

export async function POST(request: Request) {
  const userId = await resolveWidgetUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Token widget invalide" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as PostBody;
  const counterId = body.counterId;
  if (!counterId) {
    return NextResponse.json({ error: "counterId requis" }, { status: 400 });
  }

  const admin = createAdminClient();

  const { data: counter } = await admin
    .from("quit_counters")
    .select("id")
    .eq("id", counterId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!counter) {
    return NextResponse.json({ error: "Compteur introuvable" }, { status: 404 });
  }

  const { data: active } = await admin
    .from("quit_counter_periods")
    .select("id")
    .eq("counter_id", counterId)
    .eq("user_id", userId)
    .is("ended_at", null)
    .maybeSingle();

  const now = new Date().toISOString();

  if (active) {
    const { error: closeErr } = await admin
      .from("quit_counter_periods")
      .update({
        ended_at: now,
        end_reason: "relapse",
        note: body.note?.trim() || null,
      })
      .eq("id", active.id)
      .eq("user_id", userId);

    if (closeErr) {
      return NextResponse.json({ error: closeErr.message }, { status: 500 });
    }
  }

  const { error: openErr } = await admin.from("quit_counter_periods").insert({
    counter_id: counterId,
    user_id: userId,
    started_at: now,
  });

  if (openErr) {
    return NextResponse.json({ error: openErr.message }, { status: 500 });
  }

  const { error: counterErr } = await admin
    .from("quit_counters")
    .update({ started_at: now, updated_at: now })
    .eq("id", counterId)
    .eq("user_id", userId);

  if (counterErr) {
    return NextResponse.json({ error: counterErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, restarted_at: now });
}
