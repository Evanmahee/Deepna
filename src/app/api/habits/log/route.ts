import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { parseLoggedOnParam, todayUtcString } from "@/lib/dates";
import {
  isDurationHabit,
  isMeasurableHabit,
  isTargetReached,
  normalizeNumericField,
  roundMeasurableValue,
} from "@/lib/habit-measurable";
import { maybeNotifyGroupPeersOnDayComplete } from "@/lib/motivation-group-notify";

type Body = {
  habitId?: string;
  loggedOn?: string;
  action?:
    | "toggle"
    | "complete"
    | "fail"
    | "skip"
    | "increment"
    | "decrement"
    | "set_value"
    | "reset"
    | "finish";
  value?: number;
};

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const habitId = body.habitId;
  if (!habitId) {
    return NextResponse.json({ error: "habitId requis" }, { status: 400 });
  }

  const loggedOn = body.loggedOn
    ? parseLoggedOnParam(body.loggedOn)
    : todayUtcString();

  const cookieStore = await cookies();
  const supabase = createServerClient(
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

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: habit, error: habitErr } = await supabase
    .from("habits")
    .select(
      "id, user_id, missed_days_count, tracking_mode, target_value, unit, increment_step",
    )
    .eq("id", habitId)
    .eq("user_id", user.id)
    .single();

  if (habitErr || !habit) {
    return NextResponse.json({ error: "Habitude introuvable" }, { status: 404 });
  }

  const habitRow = habit;
  const userId = user.id;

  const { data: existing } = await supabase
    .from("habit_logs")
    .select("id, completed, value")
    .eq("habit_id", habitId)
    .eq("logged_on", loggedOn)
    .maybeSingle();

  const action = body.action ?? "toggle";
  const measurable = isMeasurableHabit(habitRow);
  const duration = isDurationHabit(habitRow);
  const currentValue = Number(existing?.value ?? 0);
  const target = Number(habitRow.target_value ?? 1);
  const step = Number(habitRow.increment_step ?? 0.25);
  const unit = habitRow.unit ?? "L";

  async function upsertQuantifiedLog(nextValue: number, nextCompleted: boolean) {
    const wasCompleted = Boolean(existing?.completed);
    const n = habitRow.missed_days_count ?? 0;
    let newMissed = n;
    if (nextCompleted && !wasCompleted) {
      newMissed = Math.max(0, n - 1);
    } else if (!nextCompleted && wasCompleted) {
      newMissed = n + 1;
    }

    const { error: upsertErr } = await supabase.from("habit_logs").upsert(
      {
        habit_id: habitId,
        user_id: userId,
        logged_on: loggedOn,
        completed: nextCompleted,
        value: nextValue,
        ...(nextCompleted
          ? { completed_at: new Date().toISOString() }
          : { completed_at: null }),
      },
      { onConflict: "habit_id,logged_on" },
    );

    if (upsertErr) {
      return NextResponse.json({ error: upsertErr.message }, { status: 500 });
    }

    if (newMissed !== n) {
      await supabase
        .from("habits")
        .update({ missed_days_count: newMissed })
        .eq("id", habitId)
        .eq("user_id", userId);
    }

    void maybeNotifyGroupPeersOnDayComplete(userId, loggedOn);

    return NextResponse.json({
      completed: nextCompleted,
      value: nextValue,
      missed_days_count: newMissed,
    });
  }

  if (action === "skip") {
    if (existing?.id) {
      const wasCompleted = existing.completed;
      const { error: deleteErr } = await supabase
        .from("habit_logs")
        .delete()
        .eq("id", existing.id)
        .eq("user_id", userId);
      if (deleteErr) {
        return NextResponse.json({ error: deleteErr.message }, { status: 500 });
      }
      const n = habitRow.missed_days_count ?? 0;
      const newMissed = wasCompleted ? n + 1 : n;
      if (newMissed !== n) {
        await supabase
          .from("habits")
          .update({ missed_days_count: newMissed })
          .eq("id", habitId)
          .eq("user_id", userId);
      }
    }
    return NextResponse.json({ completed: false, skipped: true, value: 0 });
  }

  if (measurable || duration) {
    let nextValue = currentValue;

    if (action === "increment") {
      nextValue = roundMeasurableValue(currentValue + step, unit);
    } else if (action === "decrement") {
      nextValue = roundMeasurableValue(Math.max(0, currentValue - step), unit);
    } else if (action === "set_value") {
      if (typeof body.value !== "number" || Number.isNaN(body.value)) {
        return NextResponse.json({ error: "value requis" }, { status: 400 });
      }
      nextValue = roundMeasurableValue(Math.max(0, body.value), unit);
    } else if (action === "reset") {
      nextValue = 0;
    } else if (action === "finish") {
      if (!duration) {
        return NextResponse.json({ error: "Action invalide" }, { status: 400 });
      }
      nextValue =
        typeof body.value === "number" && !Number.isNaN(body.value)
          ? roundMeasurableValue(Math.max(0, body.value), unit)
          : currentValue;
      return upsertQuantifiedLog(nextValue, true);
    } else if (action === "complete") {
      nextValue = duration ? target : target;
      return upsertQuantifiedLog(
        nextValue,
        duration ? true : isTargetReached(nextValue, target),
      );
    } else if (action === "fail") {
      return upsertQuantifiedLog(0, false);
    } else if (action === "toggle") {
      if (duration) {
        const nextCompleted = !existing?.completed;
        nextValue = nextCompleted ? target : 0;
        return upsertQuantifiedLog(nextValue, nextCompleted);
      }
      nextValue = currentValue >= target ? 0 : target;
    } else {
      return NextResponse.json({ error: "Action invalide" }, { status: 400 });
    }

    const nextCompleted =
      duration && action !== "set_value"
        ? Boolean(existing?.completed)
        : isTargetReached(nextValue, target);
    return upsertQuantifiedLog(nextValue, nextCompleted);
  }

  let nextCompleted: boolean;
  const boolTarget = normalizeNumericField(habitRow.target_value) ?? 1;
  const boolStep = normalizeNumericField(habitRow.increment_step) ?? 1;
  let boolValue = Number(existing?.value ?? 0);

  if (action === "set_value") {
    if (typeof body.value !== "number" || Number.isNaN(body.value)) {
      return NextResponse.json({ error: "value requis" }, { status: 400 });
    }
    boolValue = Math.max(0, Math.min(boolTarget, Math.round(body.value)));
    nextCompleted = boolValue >= boolTarget;
  } else if (action === "finish") {
    boolValue =
      typeof body.value === "number" && !Number.isNaN(body.value)
        ? Math.max(0, Math.min(boolTarget, body.value))
        : boolTarget;
    nextCompleted = true;
    if (boolValue < boolTarget) {
      boolValue = boolTarget;
    }
  } else if (action === "increment") {
    boolValue = Math.min(boolTarget, boolValue + boolStep);
    nextCompleted = boolValue >= boolTarget;
  } else if (action === "decrement") {
    boolValue = Math.max(0, boolValue - boolStep);
    nextCompleted = false;
  } else if (action === "reset") {
    boolValue = 0;
    nextCompleted = false;
  } else if (action === "complete") {
    nextCompleted = true;
    boolValue = boolTarget;
  } else if (action === "fail") {
    nextCompleted = false;
    boolValue = 0;
  } else {
    nextCompleted = existing ? !existing.completed : true;
    boolValue = nextCompleted ? boolTarget : 0;
  }
  const n = habitRow.missed_days_count ?? 0;
  const newMissed = nextCompleted ? Math.max(0, n - 1) : n + 1;

  const { error: upsertErr } = await supabase.from("habit_logs").upsert(
    {
      habit_id: habitId,
      user_id: userId,
      logged_on: loggedOn,
      completed: nextCompleted,
      value: boolValue,
      ...(nextCompleted
        ? { completed_at: new Date().toISOString() }
        : { completed_at: null }),
    },
    { onConflict: "habit_id,logged_on" },
  );

  if (upsertErr) {
    return NextResponse.json({ error: upsertErr.message }, { status: 500 });
  }

  const { error: habitUpdateErr } = await supabase
    .from("habits")
    .update({ missed_days_count: newMissed })
    .eq("id", habitId)
    .eq("user_id", userId);

  if (habitUpdateErr) {
    return NextResponse.json({ error: habitUpdateErr.message }, { status: 500 });
  }

  void maybeNotifyGroupPeersOnDayComplete(userId, loggedOn);

  return NextResponse.json({
    completed: nextCompleted,
    value: boolValue,
    missed_days_count: newMissed,
  });
}
