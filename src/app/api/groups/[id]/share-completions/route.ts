import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayUtcString } from "@/lib/dates";
import { serializeSupabaseError } from "@/lib/supabase-errors";
import type { QuitCounterShareLive, ShareDayStats } from "@/lib/motivation-groups";
import { bestPeriodMs, periodDurationMs } from "@/lib/quit-counter-utils";
import type { QuitCounterPeriodRow } from "@/types/quit-counters";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { id: groupId } = await context.params;
  const url = new URL(request.url);
  const loggedOn = url.searchParams.get("date")?.trim() || todayUtcString();

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: membership } = await supabase
    .from("motivation_group_members")
    .select("group_id")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!membership) {
    return NextResponse.json({ error: "Non membre" }, { status: 403 });
  }

  const { data: memberRows } = await supabase
    .from("motivation_group_members")
    .select("user_id")
    .eq("group_id", groupId);

  const memberCount = memberRows?.length ?? 0;

  const { data: shares } = await supabase
    .from("motivation_group_shares")
    .select("id, share_kind, quit_counter_id")
    .eq("group_id", groupId);

  const shareIds = (shares ?? []).map((s) => s.id as string);
  if (shareIds.length === 0) {
    return NextResponse.json({
      completed_share_ids: [],
      share_stats: {},
      quit_counters: {},
    });
  }

  const { data: rows, error } = await supabase
    .from("motivation_group_share_completions")
    .select("share_id, user_id, completed")
    .eq("logged_on", loggedOn)
    .in("share_id", shareIds);

  if (error) {
    if (error.message.includes("does not exist")) {
      return NextResponse.json({
        completed_share_ids: [],
        share_stats: {},
        quit_counters: {},
      });
    }
    return NextResponse.json(
      { error: "Erreur", supabase: serializeSupabaseError(error) },
      { status: 500 },
    );
  }

  const completed_share_ids = (rows ?? [])
    .filter((r) => r.completed && r.user_id === user.id)
    .map((r) => r.share_id as string);

  const share_stats: Record<string, ShareDayStats> = {};
  for (const shareId of shareIds) {
    const done = new Set(
      (rows ?? [])
        .filter((r) => r.share_id === shareId && r.completed)
        .map((r) => r.user_id as string),
    );
    share_stats[shareId] = {
      completed_count: done.size,
      member_count: memberCount,
    };
  }

  const quit_counters: Record<string, QuitCounterShareLive> = {};
  const counterShares = (shares ?? []).filter((s) => s.share_kind === "quit_counter");

  if (counterShares.length > 0) {
    try {
      const admin = createAdminClient();
      for (const share of counterShares) {
        const counterId = share.quit_counter_id as string | null;
        if (!counterId) continue;

        const { data: counter } = await admin
          .from("quit_counters")
          .select("started_at")
          .eq("id", counterId)
          .maybeSingle();

        const { data: periods } = await admin
          .from("quit_counter_periods")
          .select("*")
          .eq("counter_id", counterId);

        const periodRows = (periods ?? []) as QuitCounterPeriodRow[];
        let best_ms = bestPeriodMs(periodRows);
        for (const p of periodRows) {
          if (!p.ended_at) {
            best_ms = Math.max(best_ms, periodDurationMs(p));
          }
        }

        const started_at =
          (counter?.started_at as string | undefined) ??
          periodRows.find((p) => !p.ended_at)?.started_at ??
          periodRows[0]?.started_at;

        if (started_at) {
          quit_counters[share.id as string] = { started_at, best_ms };
        }
      }
    } catch {
      // service role absent — pas de live compteur
    }
  }

  return NextResponse.json({ completed_share_ids, share_stats, quit_counters });
}
