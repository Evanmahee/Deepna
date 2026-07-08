import { NextResponse } from "next/server";
import { toScheduledTimeOnly } from "@/lib/notification-time";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";

type RouteContext = { params: Promise<{ id: string }> };

type PatchBody = {
  title?: string;
  icon_emoji?: string | null;
  starts_at?: string;
  ends_at?: string;
  notes?: string | null;
};

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "id requis" }, { status: 400 });
  }

  const body = (await request.json()) as PatchBody;
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.title !== undefined) {
    const title = body.title.trim();
    if (!title) {
      return NextResponse.json({ error: "Titre requis" }, { status: 400 });
    }
    updates.title = title;
  }
  if (body.icon_emoji !== undefined) {
    updates.icon_emoji = body.icon_emoji?.trim() || null;
  }
  if (body.starts_at !== undefined) {
    const starts_at = toScheduledTimeOnly(body.starts_at);
    if (!starts_at) {
      return NextResponse.json({ error: "Heure de début invalide" }, { status: 400 });
    }
    updates.starts_at = starts_at;
  }
  if (body.ends_at !== undefined) {
    const ends_at = toScheduledTimeOnly(body.ends_at);
    if (!ends_at) {
      return NextResponse.json({ error: "Heure de fin invalide" }, { status: 400 });
    }
    updates.ends_at = ends_at;
  }
  if (body.notes !== undefined) {
    updates.notes = body.notes;
  }

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { error } = await supabase
    .from("time_blocks")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "id requis" }, { status: 400 });
  }

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { error } = await supabase
    .from("time_blocks")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
