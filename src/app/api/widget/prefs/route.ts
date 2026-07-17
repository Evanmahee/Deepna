import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { normalizeWidgetConfigs } from "@/lib/widget-config";
import { isWidgetMigrationError, WIDGET_MIGRATION_HINT } from "@/lib/widget-migration";
import type { WidgetPrefsConfigs, WidgetSlotKey } from "@/types/widgets";

type PatchBody = {
  focus_habit_id?: string | null;
  counter_widget_id?: string | null;
  configs?: WidgetPrefsConfigs;
  slot?: WidgetSlotKey;
  source_kind?: string;
  source_id?: string | null;
};

export async function GET() {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("widget_prefs")
    .select("focus_habit_id, counter_widget_id, configs")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    if (isWidgetMigrationError(error.message)) {
      return NextResponse.json({
        focus_habit_id: null,
        counter_widget_id: null,
        configs: {},
        migration_required: true,
        hint: WIDGET_MIGRATION_HINT,
      });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    focus_habit_id: data?.focus_habit_id ?? null,
    counter_widget_id: data?.counter_widget_id ?? null,
    configs: normalizeWidgetConfigs(data?.configs),
  });
}

export async function PATCH(request: Request) {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = (await request.json()) as PatchBody;
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if ("focus_habit_id" in body) {
    patch.focus_habit_id = body.focus_habit_id ?? null;
  }
  if ("counter_widget_id" in body) {
    patch.counter_widget_id = body.counter_widget_id ?? null;
  }

  if (body.configs) {
    patch.configs = body.configs;
  } else if (body.slot && body.source_kind) {
    const { data: existing } = await supabase
      .from("widget_prefs")
      .select("configs")
      .eq("user_id", user.id)
      .maybeSingle();

    const configs = normalizeWidgetConfigs(existing?.configs);
    configs[body.slot] = {
      source_kind: body.source_kind as "auto" | "habit" | "group" | "counter" | "team_share",
      source_id: body.source_id ?? null,
    };
    patch.configs = configs;

    if (body.slot === "focus_small" && body.source_kind === "habit") {
      patch.focus_habit_id = body.source_id ?? null;
    }
    if (body.slot.startsWith("counter_") && body.source_kind === "counter") {
      patch.counter_widget_id = body.source_id ?? null;
    }
  }

  const { data, error } = await supabase
    .from("widget_prefs")
    .upsert({ user_id: user.id, ...patch }, { onConflict: "user_id" })
    .select("focus_habit_id, counter_widget_id, configs")
    .single();

  if (error) {
    if (isWidgetMigrationError(error.message)) {
      return NextResponse.json(
        { error: WIDGET_MIGRATION_HINT, migration_required: true },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    focus_habit_id: data.focus_habit_id,
    counter_widget_id: data.counter_widget_id,
    configs: normalizeWidgetConfigs(data.configs),
  });
}
