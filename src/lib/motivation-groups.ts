import { dayCompletionRatio, type HabitLite } from "@/lib/habit-stats";
import type { HabitLogRow } from "@/types/today";

export type MotivationGroupRow = {
  id: string;
  name: string;
  emoji: string;
  invite_code: string;
  owner_id: string;
  created_at: string;
};

export type MotivationGroupMemberProfile = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  joined_at: string;
  is_you: boolean;
  today_pct: number;
  habits_total: number;
  habits_done: number;
  best_streak: number;
};

export type MotivationGroupWithMembers = MotivationGroupRow & {
  member_count: number;
  members: MotivationGroupMemberProfile[];
  your_rank: number | null;
  shares: MotivationGroupShare[];
};

export type ShareKind =
  | "new_habit"
  | "existing_habit"
  | "habit_group"
  | "quit_counter";

export type MotivationGroupSharePayload = {
  habit_count?: number;
  habit_names?: string[];
  starts_at?: string | null;
  ends_at?: string | null;
  elapsed_label?: string;
};

export type ShareInteractionMode = "common" | "suggestion";

export type MotivationGroupShare = {
  id: string;
  group_id: string;
  created_by: string;
  created_by_name: string;
  share_kind: ShareKind;
  interaction_mode: ShareInteractionMode;
  habit_id: string | null;
  time_block_id: string | null;
  quit_counter_id: string | null;
  title: string;
  icon_emoji: string | null;
  description: string | null;
  payload: MotivationGroupSharePayload | null;
  created_at: string;
  /** Présent côté Today : coche du jour pour l'utilisateur courant */
  completed_today?: boolean;
};

export type ShareDayStats = {
  completed_count: number;
  member_count: number;
};

export type QuitCounterShareLive = {
  started_at: string;
  best_ms: number;
};

export function isCommonGroupShare(share: MotivationGroupShare): boolean {
  if (share.share_kind === "habit_group" || share.share_kind === "quit_counter") {
    return false;
  }
  return (
    share.interaction_mode === "common" ||
    share.share_kind === "new_habit" ||
    share.share_kind === "existing_habit"
  );
}

/** Partage non validable dans l'équipe — proposer l'import dans le Today personnel. */
export function isImportableGroupShare(share: MotivationGroupShare): boolean {
  return !isCommonGroupShare(share);
}

/** Habitudes comptées dans le classement du jour (partagées dans le groupe). */
export function countableGroupHabitShares(
  shares: MotivationGroupShare[],
): MotivationGroupShare[] {
  return shares.filter(isCommonGroupShare);
}

export type ShareCompletionRow = {
  share_id: string;
  user_id: string;
  completed: boolean;
};

export function computeMemberShareDayStats(
  userId: string,
  shareIds: string[],
  rows: ShareCompletionRow[],
): { today_pct: number; habits_total: number; habits_done: number } {
  const habits_total = shareIds.length;
  if (habits_total === 0) {
    return { today_pct: 0, habits_total: 0, habits_done: 0 };
  }
  let habits_done = 0;
  for (const shareId of shareIds) {
    if (
      rows.some(
        (r) => r.user_id === userId && r.share_id === shareId && r.completed,
      )
    ) {
      habits_done += 1;
    }
  }
  return {
    habits_done,
    habits_total,
    today_pct: Math.round((habits_done / habits_total) * 100),
  };
}

export function computeMemberShareStatsFromSet(
  shareIds: string[],
  completedShareIds: Set<string>,
): { today_pct: number; habits_total: number; habits_done: number } {
  const habits_total = shareIds.length;
  if (habits_total === 0) {
    return { today_pct: 0, habits_total: 0, habits_done: 0 };
  }
  const habits_done = shareIds.filter((id) => completedShareIds.has(id)).length;
  return {
    habits_done,
    habits_total,
    today_pct: Math.round((habits_done / habits_total) * 100),
  };
}

export function patchShareDayStats(
  stats: Record<string, ShareDayStats>,
  shareId: string,
  wasCompleted: boolean,
  nowCompleted: boolean,
): Record<string, ShareDayStats> {
  const current = stats[shareId];
  if (!current) return stats;
  let delta = 0;
  if (nowCompleted && !wasCompleted) delta = 1;
  if (!nowCompleted && wasCompleted) delta = -1;
  if (delta === 0) return stats;
  return {
    ...stats,
    [shareId]: {
      ...current,
      completed_count: Math.max(
        0,
        Math.min(current.member_count, current.completed_count + delta),
      ),
    },
  };
}

export function patchGroupAfterViewerShareToggle(
  group: MotivationGroupWithMembers,
  viewerId: string,
  viewerCompletedShareIds: Set<string>,
): MotivationGroupWithMembers {
  const shareIds = countableGroupHabitShares(group.shares).map((s) => s.id);
  const viewerStats = computeMemberShareStatsFromSet(shareIds, viewerCompletedShareIds);
  const members = group.members.map((m) =>
    m.user_id === viewerId ? { ...m, ...viewerStats } : m,
  );
  const ranked = rankMembersByTodayPct(members);
  return {
    ...group,
    members: ranked,
    your_rank: findYourRank(ranked, viewerId),
  };
}

export function teamGroupSubtitle(memberCount: number): string {
  return `${memberCount} membre${memberCount > 1 ? "s" : ""} · groupe d'habitudes`;
}

export function shareMembersTodayLabel(stats: ShareDayStats | undefined): string {
  if (!stats || stats.member_count <= 0) return "Membres du groupe";
  return `${stats.completed_count}/${stats.member_count} membres aujourd'hui`;
}

export type MotivationGroupActivity = {
  id: string;
  group_id: string;
  actor_user_id: string;
  actor_name: string;
  kind: "day_complete";
  message: string;
  activity_date: string;
  created_at: string;
};

export type MotivationGroupMemberSettings = {
  notify_peer_complete: boolean;
};

export function defaultInteractionMode(shareKind: ShareKind): ShareInteractionMode {
  if (shareKind === "habit_group" || shareKind === "quit_counter") {
    return "suggestion";
  }
  return "common";
}

export function shareKindLabel(kind: ShareKind): string {
  switch (kind) {
    case "new_habit":
      return "Nouvelle habitude commune";
    case "existing_habit":
      return "Habitude existante";
    case "habit_group":
      return "Groupe d'habitudes";
    case "quit_counter":
      return "Compteur";
    default:
      return "Partage";
  }
}

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateInviteCode(length = 6): string {
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += INVITE_ALPHABET[Math.floor(Math.random() * INVITE_ALPHABET.length)];
  }
  return code;
}

export function normalizeInviteCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function memberDisplayName(
  displayName: string | null | undefined,
  name: string | null | undefined,
  fallback = "Membre",
): string {
  const dn = displayName?.trim();
  if (dn) return dn;
  const n = name?.trim();
  if (n) return n;
  return fallback;
}

export function memberInitials(label: string): string {
  const parts = label.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function computeMemberTodayStats(
  habits: HabitLite[],
  logs: HabitLogRow[],
  day: string,
): { today_pct: number; habits_total: number; habits_done: number } {
  const habits_total = habits.length;
  if (habits_total === 0) {
    return { today_pct: 0, habits_total: 0, habits_done: 0 };
  }
  let habits_done = 0;
  for (const h of habits) {
    const row = logs.find((l) => l.habit_id === h.id && l.logged_on === day);
    if (row?.completed) habits_done += 1;
  }
  const ratio = dayCompletionRatio(logs, habits, day);
  return {
    today_pct: Math.round(ratio * 100),
    habits_total,
    habits_done,
  };
}

export function rankMembersByTodayPct(
  members: MotivationGroupMemberProfile[],
): MotivationGroupMemberProfile[] {
  return [...members].sort((a, b) => {
    if (b.today_pct !== a.today_pct) return b.today_pct - a.today_pct;
    if (b.habits_done !== a.habits_done) return b.habits_done - a.habits_done;
    return a.display_name.localeCompare(b.display_name, "fr");
  });
}

export function findYourRank(
  ranked: MotivationGroupMemberProfile[],
  userId: string,
): number | null {
  const idx = ranked.findIndex((m) => m.user_id === userId);
  return idx >= 0 ? idx + 1 : null;
}

export const GROUP_EMOJI_OPTIONS = [
  "🔥",
  "💪",
  "🎯",
  "⚡",
  "🌱",
  "🏆",
  "🤝",
] as const;
