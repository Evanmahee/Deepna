import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import type { QuitCounterPeriodRow, QuitCounterRow } from "@/types/quit-counters";

type PostBody = {
  name?: string;
  icon_emoji?: string | null;
  template_id?: string | null;
  category?: string;
  is_discrete?: boolean;
  discrete_label?: string | null;
  started_at?: string;
};

export async function GET() {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: counters, error } = await supabase
    .from("quit_counters")
    .select("*")
    .eq("user_id", user.id)
    .eq("archived", false)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const ids = (counters ?? []).map((c) => c.id);
  if (ids.length === 0) {
    return NextResponse.json({ counters: [] });
  }

  const { data: periods, error: pErr } = await supabase
    .from("quit_counter_periods")
    .select("*")
    .eq("user_id", user.id)
    .in("counter_id", ids)
    .order("started_at", { ascending: true });

  if (pErr) {
    return NextResponse.json({ error: pErr.message }, { status: 500 });
  }

  const byCounter = new Map<string, QuitCounterPeriodRow[]>();
  for (const p of (periods ?? []) as QuitCounterPeriodRow[]) {
    const arr = byCounter.get(p.counter_id) ?? [];
    arr.push(p);
    byCounter.set(p.counter_id, arr);
  }

  const result = (counters as QuitCounterRow[]).map((c) => ({
    ...c,
    periods: byCounter.get(c.id) ?? [],
  }));

  return NextResponse.json({ counters: result });
}

export async function POST(request: Request) {
  const body = (await request.json()) as PostBody;
  const name = body.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "Nom requis" }, { status: 400 });
  }

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const startedAt = body.started_at ?? new Date().toISOString();
  const isDiscrete = Boolean(body.is_discrete);

  const { data: counter, error } = await supabase
    .from("quit_counters")
    .insert({
      user_id: user.id,
      name,
      icon_emoji: body.icon_emoji ?? null,
      template_id: body.template_id ?? null,
      category: body.category?.trim() || "autre",
      is_discrete: isDiscrete,
      discrete_label: isDiscrete ? (body.discrete_label?.trim() || "Compteur privé") : null,
      started_at: startedAt,
    })
    .select("id")
    .single();

  if (error || !counter) {
    return NextResponse.json({ error: error?.message ?? "Erreur" }, { status: 500 });
  }

  const { error: periodErr } = await supabase.from("quit_counter_periods").insert({
    counter_id: counter.id,
    user_id: user.id,
    started_at: startedAt,
  });

  if (periodErr) {
    return NextResponse.json({ error: periodErr.message }, { status: 500 });
  }

  return NextResponse.json({ id: counter.id });
}
