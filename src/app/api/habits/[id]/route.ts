import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { isValidHabitColor } from "@/lib/habit-colors";
import { isHabitPillar } from "@/lib/habit-pillars";
import { applyOptionalHabitPillar } from "@/lib/habit-pillar-persist";

type PatchBody = {
  name?: string;
  icon_emoji?: string | null;
  icon_color?: string | null;
  habit_type?: "good" | "bad" | "neutral";
  description?: string | null;
  archived?: boolean;
  time_block_id?: string | null;
  duration_minutes?: number | null;
  tracking_mode?: "boolean" | "measurable" | "duration";
  target_value?: number | null;
  unit?: string | null;
  increment_step?: number | null;
  pillar?: string | null;
};

async function supabaseRoute() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );
}

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "id requis" }, { status: 400 });
  }

  const supabase = await supabaseRoute();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "id requis" }, { status: 400 });
  }

  const body = (await request.json()) as PatchBody;
  const updates: Record<string, unknown> = {};

  if (body.name !== undefined) {
    const name = body.name.trim();
    if (!name) {
      return NextResponse.json({ error: "Nom requis" }, { status: 400 });
    }
    updates.name = name;
  }
  if (body.icon_emoji !== undefined) {
    updates.icon_emoji = body.icon_emoji?.trim() || "⭐";
  }
  if (body.habit_type !== undefined) {
    if (!["good", "bad", "neutral"].includes(body.habit_type)) {
      return NextResponse.json({ error: "Type invalide" }, { status: 400 });
    }
    updates.habit_type = body.habit_type;
  }
  if (body.description !== undefined) {
    updates.description = body.description?.trim() || null;
  }
  if (body.icon_color !== undefined) {
    if (body.icon_color !== null && !isValidHabitColor(body.icon_color)) {
      return NextResponse.json({ error: "Couleur invalide" }, { status: 400 });
    }
    updates.icon_color = body.icon_color
      ? body.icon_color.toUpperCase()
      : null;
  }
  if (body.archived !== undefined) {
    updates.archived = body.archived;
  }
  if (body.time_block_id !== undefined) {
    updates.time_block_id = body.time_block_id;
  }
  if (body.duration_minutes !== undefined) {
    updates.duration_minutes = body.duration_minutes;
  }
  if (body.tracking_mode !== undefined) {
    if (!["boolean", "measurable", "duration"].includes(body.tracking_mode)) {
      return NextResponse.json({ error: "Mode de suivi invalide" }, { status: 400 });
    }
    updates.tracking_mode = body.tracking_mode;
    if (body.tracking_mode === "boolean") {
      updates.target_value = null;
      updates.unit = null;
      updates.increment_step = null;
    }
  }
  if (body.target_value !== undefined) {
    updates.target_value = body.target_value;
  }
  if (body.unit !== undefined) {
    updates.unit = body.unit?.trim() || null;
  }
  if (body.increment_step !== undefined) {
    updates.increment_step = body.increment_step;
  }
  if (body.pillar !== undefined) {
    if (body.pillar !== null && !isHabitPillar(body.pillar)) {
      return NextResponse.json({ error: "Catégorie invalide" }, { status: 400 });
    }
  }

  const pillarValue = body.pillar !== undefined ? body.pillar : undefined;
  if (pillarValue !== undefined) {
    delete updates.pillar;
  }

  if (Object.keys(updates).length === 0 && pillarValue === undefined) {
    return NextResponse.json({ error: "Aucun champ à mettre à jour" }, { status: 400 });
  }

  const supabase = await supabaseRoute();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase
      .from("habits")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (pillarValue !== undefined) {
    const pillarResult = await applyOptionalHabitPillar(
      supabase,
      id,
      user.id,
      pillarValue,
    );
    if (pillarResult.error) {
      return NextResponse.json({ error: pillarResult.error }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
