import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";

type PostBody = {
  note?: string | null;
};

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: counterId } = await context.params;
  if (!counterId) {
    return NextResponse.json({ error: "id requis" }, { status: 400 });
  }

  const body = (await request.json().catch(() => ({}))) as PostBody;
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: counter } = await supabase
    .from("quit_counters")
    .select("id")
    .eq("id", counterId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!counter) {
    return NextResponse.json({ error: "Compteur introuvable" }, { status: 404 });
  }

  const { data: active } = await supabase
    .from("quit_counter_periods")
    .select("id")
    .eq("counter_id", counterId)
    .eq("user_id", user.id)
    .is("ended_at", null)
    .maybeSingle();

  const now = new Date().toISOString();

  if (active) {
    const { error: closeErr } = await supabase
      .from("quit_counter_periods")
      .update({
        ended_at: now,
        end_reason: "relapse",
        note: body.note?.trim() || null,
      })
      .eq("id", active.id)
      .eq("user_id", user.id);

    if (closeErr) {
      return NextResponse.json({ error: closeErr.message }, { status: 500 });
    }
  }

  const { error: openErr } = await supabase.from("quit_counter_periods").insert({
    counter_id: counterId,
    user_id: user.id,
    started_at: now,
  });

  if (openErr) {
    return NextResponse.json({ error: openErr.message }, { status: 500 });
  }

  const { error: counterErr } = await supabase
    .from("quit_counters")
    .update({ started_at: now, updated_at: now })
    .eq("id", counterId)
    .eq("user_id", user.id);

  if (counterErr) {
    return NextResponse.json({ error: counterErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, restarted_at: now });
}
