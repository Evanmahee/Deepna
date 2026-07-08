import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { ARCHIVE_PAUSE_NOTE } from "@/lib/quit-counter-utils";

type PatchBody = {
  name?: string;
  icon_emoji?: string | null;
  is_discrete?: boolean;
  discrete_label?: string | null;
  archived?: boolean;
};

function isArchiveConstraintError(message: string): boolean {
  return message.includes("quit_counter_periods_end_reason_check");
}

async function closePeriodForArchivePause(
  supabase: SupabaseClient,
  periodId: string,
  userId: string,
  endedAt: string,
): Promise<string | null> {
  const { error: primaryErr } = await supabase
    .from("quit_counter_periods")
    .update({
      ended_at: endedAt,
      end_reason: "archive",
      note: null,
    })
    .eq("id", periodId)
    .eq("user_id", userId);

  if (!primaryErr) return null;
  if (!isArchiveConstraintError(primaryErr.message)) return primaryErr.message;

  const { error: fallbackErr } = await supabase
    .from("quit_counter_periods")
    .update({
      ended_at: endedAt,
      end_reason: "manual",
      note: ARCHIVE_PAUSE_NOTE,
    })
    .eq("id", periodId)
    .eq("user_id", userId);

  return fallbackErr?.message ?? null;
}

async function findLastArchivePause(
  supabase: SupabaseClient,
  counterId: string,
  userId: string,
) {
  const { data, error } = await supabase
    .from("quit_counter_periods")
    .select("started_at, ended_at, end_reason, note")
    .eq("counter_id", counterId)
    .eq("user_id", userId)
    .not("ended_at", "is", null)
    .order("ended_at", { ascending: false })
    .limit(20);

  if (error) return { error: error.message, period: null as null };

  const period = (data ?? []).find(
    (row) =>
      row.end_reason === "archive" ||
      (row.end_reason === "manual" && row.note === ARCHIVE_PAUSE_NOTE),
  );

  return { error: null, period: period ?? null };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "id requis" }, { status: 400 });
  }

  const body = (await request.json()) as PatchBody;
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: counter } = await supabase
    .from("quit_counters")
    .select("id, archived")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!counter) {
    return NextResponse.json({ error: "Compteur introuvable" }, { status: 404 });
  }

  const now = new Date().toISOString();
  const patch: Record<string, unknown> = { updated_at: now };

  if (body.name !== undefined) patch.name = body.name.trim();
  if (body.icon_emoji !== undefined) patch.icon_emoji = body.icon_emoji;
  if (body.is_discrete !== undefined) patch.is_discrete = body.is_discrete;
  if (body.discrete_label !== undefined) patch.discrete_label = body.discrete_label;

  if (body.archived !== undefined && body.archived !== counter.archived) {
    if (body.archived) {
      const { data: active } = await supabase
        .from("quit_counter_periods")
        .select("id")
        .eq("counter_id", id)
        .eq("user_id", user.id)
        .is("ended_at", null)
        .maybeSingle();

      if (active) {
        const closeErr = await closePeriodForArchivePause(
          supabase,
          active.id,
          user.id,
          now,
        );
        if (closeErr) {
          return NextResponse.json({ error: closeErr }, { status: 500 });
        }
      }

      patch.archived = true;
    } else {
      const { error: pauseLookupErr, period: lastPause } = await findLastArchivePause(
        supabase,
        id,
        user.id,
      );
      if (pauseLookupErr) {
        return NextResponse.json({ error: pauseLookupErr }, { status: 500 });
      }

      let resumeStart = now;
      if (lastPause?.started_at && lastPause?.ended_at) {
        const pausedMs =
          Date.parse(lastPause.ended_at) - Date.parse(lastPause.started_at);
        resumeStart = new Date(Date.now() - Math.max(0, pausedMs)).toISOString();
      } else {
        const { data: staleActive } = await supabase
          .from("quit_counter_periods")
          .select("id, started_at")
          .eq("counter_id", id)
          .eq("user_id", user.id)
          .is("ended_at", null)
          .maybeSingle();

        if (staleActive?.started_at) {
          const { data: fullCounter } = await supabase
            .from("quit_counters")
            .select("updated_at")
            .eq("id", id)
            .eq("user_id", user.id)
            .maybeSingle();

          const freezeAt = fullCounter?.updated_at ?? now;
          const pausedMs = Math.max(
            0,
            Date.parse(freezeAt) - Date.parse(staleActive.started_at),
          );
          resumeStart = new Date(Date.now() - pausedMs).toISOString();

          const closeStaleErr = await closePeriodForArchivePause(
            supabase,
            staleActive.id,
            user.id,
            freezeAt,
          );
          if (closeStaleErr) {
            return NextResponse.json({ error: closeStaleErr }, { status: 500 });
          }
        }
      }

      const { data: stillActive } = await supabase
        .from("quit_counter_periods")
        .select("id")
        .eq("counter_id", id)
        .eq("user_id", user.id)
        .is("ended_at", null)
        .maybeSingle();

      if (!stillActive) {
        const { error: openErr } = await supabase.from("quit_counter_periods").insert({
          counter_id: id,
          user_id: user.id,
          started_at: resumeStart,
        });

        if (openErr) {
          return NextResponse.json({ error: openErr.message }, { status: 500 });
        }
      }

      patch.archived = false;
      patch.started_at = resumeStart;
    }
  } else if (body.archived !== undefined) {
    patch.archived = body.archived;
  }

  const { error } = await supabase
    .from("quit_counters")
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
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
    .from("quit_counters")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
