import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { createAdminClient } from "@/lib/supabase/admin";
import { serializeSupabaseError } from "@/lib/supabase-errors";
import { todayUtcString, addDaysUtc } from "@/lib/dates";
import {
  computeMemberShareDayStats,
  countableGroupHabitShares,
  findYourRank,
  generateInviteCode,
  memberDisplayName,
  rankMembersByTodayPct,
  type MotivationGroupShare,
  type MotivationGroupMemberProfile,
  type MotivationGroupRow,
  type MotivationGroupWithMembers,
  type ShareCompletionRow,
} from "@/lib/motivation-groups";
import { currentStreak, type HabitLite } from "@/lib/habit-stats";
import type { HabitLogRow } from "@/types/today";

function isMigrationPendingError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    (lower.includes("relation") && lower.includes("does not exist")) ||
    lower.includes("infinite recursion") ||
    lower.includes("is_motivation_group_member")
  );
}

function apiError(message: string, status: number, supabase?: Record<string, unknown>) {
  return NextResponse.json(
    { error: message, ...(supabase ? { supabase } : {}) },
    { status },
  );
}

async function loadGroupsForUser(userId: string): Promise<MotivationGroupRow[]> {
  const supabase = await createRouteHandlerClient();
  const { data: memberships, error: memErr } = await supabase
    .from("motivation_group_members")
    .select("group_id")
    .eq("user_id", userId);

  if (memErr) {
    throw new Error(memErr.message);
  }

  const groupIds = (memberships ?? []).map((m) => m.group_id as string);
  if (groupIds.length === 0) {
    return [];
  }

  const { data: groups, error: groupErr } = await supabase
    .from("motivation_groups")
    .select("id, name, emoji, invite_code, owner_id, created_at")
    .in("id", groupIds)
    .order("created_at", { ascending: false });

  if (groupErr) {
    throw new Error(groupErr.message);
  }

  return (groups ?? []) as MotivationGroupRow[];
}

function isServiceRoleMissing(message: string): boolean {
  return (
    message.includes("SUPABASE_SERVICE_ROLE_KEY") ||
    message.includes("NEXT_PUBLIC_SUPABASE_URL manquant")
  );
}

const SHARE_SELECT_FULL =
  "id, group_id, created_by, share_kind, interaction_mode, habit_id, time_block_id, quit_counter_id, title, icon_emoji, description, payload, created_at";

const SHARE_SELECT_LEGACY =
  "id, group_id, created_by, share_kind, habit_id, title, icon_emoji, description, created_at";

async function loadGroupShares(
  client: SupabaseClient,
  groupId: string,
  profileById: Map<string, { display_name: string; avatar_url: string | null }>,
): Promise<MotivationGroupShare[]> {
  const { data: fullData, error: fullErr } = await client
    .from("motivation_group_shares")
    .select(SHARE_SELECT_FULL)
    .eq("group_id", groupId)
    .order("created_at", { ascending: false });

  if (!fullErr && fullData) {
    const sharesRaw = fullData as Array<Omit<MotivationGroupShare, "created_by_name">>;
    return sharesRaw.map((share) => ({
      ...share,
      created_by_name: profileById.get(share.created_by)?.display_name ?? "Membre",
    }));
  }

  const { data: legacyData, error: legacyErr } = await client
    .from("motivation_group_shares")
    .select(SHARE_SELECT_LEGACY)
    .eq("group_id", groupId)
    .order("created_at", { ascending: false });

  if (legacyErr || !legacyData) {
    return [];
  }

  return (legacyData as Array<Omit<MotivationGroupShare, "created_by_name" | "time_block_id" | "quit_counter_id" | "payload" | "interaction_mode">>).map(
    (share) => ({
      ...share,
      time_block_id: null,
      quit_counter_id: null,
      payload: null,
      interaction_mode: "suggestion" as const,
      created_by_name: profileById.get(share.created_by)?.display_name ?? "Membre",
    }),
  );
}

async function loadGroupShareCompletionRows(
  client: SupabaseClient,
  shareIds: string[],
  today: string,
): Promise<ShareCompletionRow[]> {
  if (shareIds.length === 0) return [];

  const { data: rows, error } = await client
    .from("motivation_group_share_completions")
    .select("share_id, user_id, completed")
    .eq("logged_on", today)
    .in("share_id", shareIds);

  if (error) {
    if (error.message.includes("does not exist")) return [];
    throw new Error(error.message);
  }

  return (rows ?? []) as ShareCompletionRow[];
}

async function enrichGroupLight(
  group: MotivationGroupRow,
  viewerId: string,
  supabase: SupabaseClient,
): Promise<MotivationGroupWithMembers> {
  const today = todayUtcString();

  const { data: memberRows, error: memberErr } = await supabase
    .from("motivation_group_members")
    .select("user_id, joined_at")
    .eq("group_id", group.id);

  if (memberErr) {
    throw new Error(memberErr.message);
  }

  const userIds = (memberRows ?? []).map((m) => m.user_id as string);
  const joinedAtByUser = new Map(
    (memberRows ?? []).map((m) => [m.user_id as string, m.joined_at as string]),
  );

  const { data: ownProfile } = await supabase
    .from("profiles")
    .select("id, display_name, name, avatar_url")
    .eq("id", viewerId)
    .maybeSingle();

  const profileById = new Map<string, { display_name: string; avatar_url: string | null }>();
  if (ownProfile) {
    profileById.set(viewerId, {
      display_name: memberDisplayName(
        ownProfile.display_name as string | null,
        ownProfile.name as string | null,
      ),
      avatar_url: (ownProfile.avatar_url as string | null) ?? null,
    });
  }

  let viewerStreak = 0;

  const shares = await loadGroupShares(supabase, group.id, profileById);
  const countableShareIds = countableGroupHabitShares(shares).map((s) => s.id);
  const completionRows = await loadGroupShareCompletionRows(
    supabase,
    countableShareIds,
    today,
  );

  const { data: habitsData } = await supabase
    .from("habits")
    .select("id, name, missed_days_count")
    .eq("user_id", viewerId)
    .eq("archived", false);

  const habits = (habitsData ?? []) as HabitLite[];

  if (habits.length > 0) {
    const { data: streakLogsData } = await supabase
      .from("habit_logs")
      .select("*")
      .eq("user_id", viewerId)
      .gte("logged_on", addDaysUtc(today, -90))
      .lte("logged_on", today);

    const streakLogs = (streakLogsData ?? []) as HabitLogRow[];
    for (const h of habits) {
      const streak = currentStreak(streakLogs, h.id, today);
      if (streak > viewerStreak) viewerStreak = streak;
    }
  }

  const members: MotivationGroupMemberProfile[] = userIds.map((uid) => {
    const profile = profileById.get(uid);
    const isYou = uid === viewerId;
    const dayStats = computeMemberShareDayStats(uid, countableShareIds, completionRows);
    return {
      user_id: uid,
      display_name: profile?.display_name ?? "Membre",
      avatar_url: profile?.avatar_url ?? null,
      joined_at: joinedAtByUser.get(uid) ?? new Date().toISOString(),
      is_you: isYou,
      best_streak: isYou ? viewerStreak : 0,
      ...dayStats,
    };
  });

  const ranked = rankMembersByTodayPct(members);

  return {
    ...group,
    member_count: ranked.length,
    members: ranked,
    your_rank: findYourRank(ranked, viewerId),
    shares,
  };
}

async function enrichGroupWithAdmin(
  group: MotivationGroupRow,
  viewerId: string,
  admin: SupabaseClient,
): Promise<MotivationGroupWithMembers> {
  const today = todayUtcString();

  const { data: memberRows, error: memberErr } = await admin
    .from("motivation_group_members")
    .select("user_id, joined_at")
    .eq("group_id", group.id);

  if (memberErr) {
    throw new Error(memberErr.message);
  }

  const userIds = (memberRows ?? []).map((m) => m.user_id as string);
  const joinedAtByUser = new Map(
    (memberRows ?? []).map((m) => [m.user_id as string, m.joined_at as string]),
  );

  const { data: profiles } = await admin
    .from("profiles")
    .select("id, display_name, name, avatar_url")
    .in("id", userIds);

  const profileById = new Map(
    (profiles ?? []).map((p) => [
      p.id as string,
      {
        display_name: memberDisplayName(
          p.display_name as string | null,
          p.name as string | null,
        ),
        avatar_url: (p.avatar_url as string | null) ?? null,
      },
    ]),
  );

  const members: MotivationGroupMemberProfile[] = [];
  const shares = await loadGroupShares(admin, group.id, profileById);
  const countableShareIds = countableGroupHabitShares(shares).map((s) => s.id);
  const completionRows = await loadGroupShareCompletionRows(
    admin,
    countableShareIds,
    today,
  );

  for (const uid of userIds) {
    const dayStats = computeMemberShareDayStats(uid, countableShareIds, completionRows);

    let best_streak = 0;
    const { data: habitsData } = await admin
      .from("habits")
      .select("id, name, missed_days_count")
      .eq("user_id", uid)
      .eq("archived", false);

    const habits = (habitsData ?? []) as HabitLite[];

    if (habits.length > 0) {
      const { data: streakLogsData } = await admin
        .from("habit_logs")
        .select("*")
        .eq("user_id", uid)
        .gte("logged_on", addDaysUtc(today, -90))
        .lte("logged_on", today);

      const streakLogs = (streakLogsData ?? []) as HabitLogRow[];
      for (const h of habits) {
        const streak = currentStreak(streakLogs, h.id, today);
        if (streak > best_streak) best_streak = streak;
      }
    }

    const profile = profileById.get(uid);
    members.push({
      user_id: uid,
      display_name: profile?.display_name ?? "Membre",
      avatar_url: profile?.avatar_url ?? null,
      joined_at: joinedAtByUser.get(uid) ?? new Date().toISOString(),
      is_you: uid === viewerId,
      best_streak,
      ...dayStats,
    });
  }

  const ranked = rankMembersByTodayPct(members);

  return {
    ...group,
    member_count: ranked.length,
    members: ranked,
    your_rank: findYourRank(ranked, viewerId),
    shares,
  };
}

async function enrichGroup(
  group: MotivationGroupRow,
  viewerId: string,
  supabase: SupabaseClient,
): Promise<MotivationGroupWithMembers> {
  try {
    const admin = createAdminClient();
    return await enrichGroupWithAdmin(group, viewerId, admin);
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (isServiceRoleMissing(message)) {
      return enrichGroupLight(group, viewerId, supabase);
    }
    throw e;
  }
}

export async function GET() {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  try {
    const groups = await loadGroupsForUser(user.id);
    const enriched = await Promise.all(
      groups.map((g) => enrichGroup(g, user.id, supabase)),
    );
    return NextResponse.json({ groups: enriched });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erreur";
    if (isMigrationPendingError(message)) {
      return NextResponse.json({ groups: [], migration_pending: true });
    }
    return apiError("Impossible de charger les groupes", 500, { message });
  }
}

type CreateBody = { name?: string; emoji?: string };

export async function POST(request: Request) {
  const body = (await request.json()) as CreateBody;
  const name = body.name?.trim() ?? "";
  const emoji = body.emoji?.trim() || "🔥";

  if (name.length < 2 || name.length > 40) {
    return apiError("Le nom du groupe doit faire entre 2 et 40 caractères", 400);
  }

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("Non authentifié", 401);
  }

  let invite_code = generateInviteCode();
  let group: MotivationGroupRow | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { data, error } = await supabase
      .from("motivation_groups")
      .insert({
        name,
        emoji,
        invite_code,
        owner_id: user.id,
      })
      .select("id, name, emoji, invite_code, owner_id, created_at")
      .single();

    if (!error && data) {
      group = data as MotivationGroupRow;
      break;
    }

    if (error?.code === "23505") {
      invite_code = generateInviteCode();
      continue;
    }

    const errMsg = error?.message ?? "";
    if (errMsg.includes("does not exist")) {
      return apiError(
        "Tables groupes absentes — exécute apply_motivation_groups_all.sql dans Supabase",
        503,
        serializeSupabaseError(error),
      );
    }

    return apiError(
      "Impossible de créer le groupe",
      500,
      serializeSupabaseError(error),
    );
  }

  if (!group) {
    return apiError("Impossible de créer le groupe", 500);
  }

  const { error: memberErr } = await supabase.from("motivation_group_members").insert({
    group_id: group.id,
    user_id: user.id,
  });

  if (memberErr) {
    return apiError(
      "Groupe créé mais adhésion impossible",
      500,
      serializeSupabaseError(memberErr),
    );
  }

  try {
    const enriched = await enrichGroup(group, user.id, supabase);
    return NextResponse.json({ group: enriched });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erreur";
    if (isServiceRoleMissing(message)) {
      return NextResponse.json({
        group: {
          ...group,
          member_count: 1,
          members: [],
          shares: [],
          your_rank: 1,
        },
      });
    }
    return apiError("Groupe créé mais chargement impossible", 500, { message });
  }
}
