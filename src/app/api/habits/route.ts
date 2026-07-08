import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { isValidHabitColor } from "@/lib/habit-colors";
import { pickDefaultHabitColorForInsert } from "@/lib/habit-color-placement";
import {
  applyOptionalHabitPillar,
  resolvePillarValue,
} from "@/lib/habit-pillar-persist";
import { toScheduledTimeOnly } from "@/lib/notification-time";

type Body = {
  name?: string;
  icon_emoji?: string | null;
  icon_color?: string | null;
  auto_color?: boolean;
  pillar?: string | null;
  frequency?: string;
  habit_type?: "good" | "bad" | "neutral";
  description?: string | null;
  time_block_id?: string | null;
  notification?: {
    enabled?: boolean;
    scheduled_time?: string;
    days?: string[];
    message?: string;
  };
  duration_minutes?: number | null;
  tracking_mode?: "boolean" | "measurable" | "duration";
  target_value?: number | null;
  unit?: string | null;
  increment_step?: number | null;
};

import {
  normalizeNotificationDays,
} from "@/lib/notification-days";

type HabitInsertRow = Record<string, unknown>;

async function insertHabitRow(
  supabase: Awaited<ReturnType<typeof supabaseRoute>>,
  row: HabitInsertRow,
) {
  const first = await supabase.from("habits").insert(row).select("id").single();
  if (
    first.error &&
    /frequency/i.test(first.error.message) &&
    "frequency" in row
  ) {
    const { frequency: _omit, ...withoutFrequency } = row;
    return supabase.from("habits").insert(withoutFrequency).select("id").single();
  }
  return first;
}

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

export async function GET() {
  const supabase = await supabaseRoute();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: habits, error } = await supabase
    .from("habits")
    .select("id, name, icon_color, time_block_id, sort_order")
    .eq("user_id", user.id)
    .eq("archived", false)
    .order("sort_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ habits: habits ?? [] });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const name = body.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "Nom requis" }, { status: 400 });
  }

  const habit_type = body.habit_type ?? "good";
  if (!["good", "bad", "neutral"].includes(habit_type)) {
    return NextResponse.json({ error: "Type invalide" }, { status: 400 });
  }

  const description = body.description?.trim() || null;
  let icon_color = body.icon_color
    ? isValidHabitColor(body.icon_color)
      ? body.icon_color.toUpperCase()
      : null
    : null;

  const pillar = resolvePillarValue(body.pillar);

  const frequency =
    body.frequency === "weekdays" || body.frequency === "custom"
      ? body.frequency
      : "daily";

  const supabase = await supabaseRoute();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  if (!icon_color || body.auto_color) {
    const [{ data: existingHabits }, { data: timeBlocks }] = await Promise.all([
      supabase
        .from("habits")
        .select("id, name, icon_color, time_block_id, sort_order")
        .eq("user_id", user.id)
        .eq("archived", false),
      supabase.from("time_blocks").select("id").eq("user_id", user.id),
    ]);
    icon_color = pickDefaultHabitColorForInsert(
      timeBlocks ?? [],
      existingHabits ?? [],
      body.time_block_id ?? null,
    );
  }

  if (body.time_block_id) {
    const { data: block } = await supabase
      .from("time_blocks")
      .select("id")
      .eq("id", body.time_block_id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!block) {
      return NextResponse.json({ error: "Créneau invalide" }, { status: 400 });
    }
  }

  const { data: maxRow } = await supabase
    .from("habits")
    .select("sort_order")
    .eq("user_id", user.id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextSort = ((maxRow?.sort_order as number | undefined) ?? -1) + 1;

  const tracking_mode = body.tracking_mode ?? "boolean";
  if (!["boolean", "measurable", "duration"].includes(tracking_mode)) {
    return NextResponse.json({ error: "Mode de suivi invalide" }, { status: 400 });
  }

  const quantifiedFields =
    tracking_mode === "measurable" || tracking_mode === "duration"
      ? {
          tracking_mode,
          target_value: body.target_value ?? (tracking_mode === "duration" ? 5 : 1),
          unit: body.unit?.trim() || (tracking_mode === "duration" ? "minutes" : "fois"),
          increment_step: body.increment_step ?? (tracking_mode === "duration" ? 1 : 1),
        }
      : tracking_mode === "boolean" &&
          typeof body.target_value === "number" &&
          body.target_value > 1
        ? {
            tracking_mode: "boolean" as const,
            target_value: body.target_value,
            unit: body.unit?.trim() || "fois",
            increment_step: body.increment_step ?? 1,
          }
        : {
            tracking_mode: "boolean" as const,
            target_value: null,
            unit: null,
            increment_step: null,
          };

  const { data: row, error } = await insertHabitRow(supabase, {
      user_id: user.id,
      name,
      icon_emoji: body.icon_emoji?.trim() || "⭐",
      habit_type,
      description,
      icon_color,
      frequency,
      sort_order: nextSort,
      ...quantifiedFields,
      ...(body.time_block_id ? { time_block_id: body.time_block_id } : {}),
      ...(body.duration_minutes != null
        ? { duration_minutes: body.duration_minutes }
        : {}),
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (pillar) {
    const pillarResult = await applyOptionalHabitPillar(
      supabase,
      row.id,
      user.id,
      pillar,
    );
    if (pillarResult.error) {
      return NextResponse.json({ error: pillarResult.error }, { status: 500 });
    }
  }

  if (body.notification?.enabled) {
    const scheduled_time = toScheduledTimeOnly(body.notification.scheduled_time);
    if (!scheduled_time) {
      return NextResponse.json(
        { error: "Heure de notification invalide" },
        { status: 400 },
      );
    }

    const emoji = body.icon_emoji?.trim() || "⭐";
    const days = normalizeNotificationDays(body.notification.days);
    const message =
      body.notification.message?.trim() || `${emoji} ${name}`;
    const { error: notifErr } = await supabase.from("notification_settings").insert({
      user_id: user.id,
      habit_id: row.id,
      label: name,
      message,
      scheduled_time,
      days,
      enabled: true,
    });

    if (notifErr) {
      return NextResponse.json({ error: notifErr.message }, { status: 500 });
    }
  }

  return NextResponse.json({ id: row.id });
}
