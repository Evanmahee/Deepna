import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";
import {
  currentUtcHour,
  HOURLY_CHECKIN_SELECT,
  normalizeHourlyCheckinRow,
  normalizeHourlyCheckinRows,
  startOfUtcDayIso,
} from "@/lib/hourly-checkins";

type Body = {
  note?: string | null;
  mood?: number;
  productive?: boolean;
  slot_hour?: number;
};

function apiError(
  message: string,
  status: number,
  supabase?: Record<string, unknown>,
) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

async function listOwnCheckins(scope: "all" | "today" | "recent" = "all") {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: apiError("Non authentifié", 401) };
  }

  let query = supabase
    .from("hourly_checkins")
    .select(HOURLY_CHECKIN_SELECT)
    .eq("user_id", user.id);

  if (scope === "today") {
    query = query
      .gte("created_at", startOfUtcDayIso())
      .order("created_at", { ascending: true });
  } else if (scope === "recent") {
    query = query.order("created_at", { ascending: false }).limit(10);
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;

  if (error) {
    return {
      error: apiError(
        "Impossible de charger les check-ins",
        500,
        serializeSupabaseError(error),
      ),
    };
  }

  return { rows: normalizeHourlyCheckinRows(data) };
}

export async function GET(request: Request) {
  const scopeParam = new URL(request.url).searchParams.get("scope");
  const scope =
    scopeParam === "today"
      ? "today"
      : scopeParam === "recent"
        ? "recent"
        : "all";
  const result = await listOwnCheckins(scope);
  if ("error" in result && result.error) {
    return result.error;
  }
  return NextResponse.json({ rows: result.rows ?? [] });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const mood = Number(body.mood);
  if (![1, 2, 3].includes(mood)) {
    return apiError("mood doit être 1, 2 ou 3", 400);
  }

  if (typeof body.productive !== "boolean") {
    return apiError("productive doit être true ou false", 400);
  }

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  const slot_hour =
    typeof body.slot_hour === "number" &&
    body.slot_hour >= 0 &&
    body.slot_hour <= 23
      ? body.slot_hour
      : currentUtcHour();

  const now = new Date().toISOString();

  const { data: row, error } = await supabase
    .from("hourly_checkins")
    .insert({
      user_id: user.id,
      slot_hour,
      note: body.note?.trim() || null,
      mood,
      productive: body.productive,
      created_at: now,
    })
    .select(HOURLY_CHECKIN_SELECT)
    .single();

  if (error) {
    return apiError(
      "Impossible d'enregistrer le check-in",
      500,
      serializeSupabaseError(error),
    );
  }

  const normalized = normalizeHourlyCheckinRow(row);
  if (!normalized) {
    return apiError("Réponse check-in invalide", 500);
  }

  return NextResponse.json({ row: normalized, id: normalized.id });
}
