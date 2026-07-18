import type { SupabaseClient } from "@supabase/supabase-js";
import { todayUtcString } from "@/lib/dates";
import {
  dayCompletionRatio,
  habitDayProgressRatio,
  type HabitLite,
} from "@/lib/habit-stats";
import {
  isDurationHabit,
  isMeasurableHabit,
  normalizeNumericField,
} from "@/lib/habit-measurable";
import {
  DEFAULT_MANTRA,
  MANTRA_PRESETS,
} from "@/lib/mantra-presets";
import {
  bestPeriodMs,
  counterLiveStartIso,
  relapseCount,
} from "@/lib/quit-counter-utils";
import { counterDisplayEmoji, counterDisplayLabel } from "@/lib/quit-counter-templates";
import {
  filterHabitsForSlot,
  getSlotConfig,
  groupLabel,
  normalizeWidgetConfigs,
  pickCounterForConfig,
  pickFocusHabitForConfig,
  type TeamShareRow,
  WIDGET_SLOT_FAMILIES,
  WIDGET_SLOT_LABELS,
} from "@/lib/widget-config";
import type {
  WidgetCounterPayload,
  WidgetFocusPayload,
  WidgetHabitItem,
  WidgetMantraPayload,
  WidgetPrefsConfigs,
  WidgetPrefsPayload,
  WidgetSlotKey,
  WidgetSlotPreview,
  WidgetSnapshot,
  WidgetSnapshotMeta,
  WidgetTodayPayload,
} from "@/types/widgets";
import type { HabitLogRow, HabitRowData, TimeBlockRow } from "@/types/today";
import type { QuitCounterPeriodRow, QuitCounterRow } from "@/types/quit-counters";

type WidgetPrefsRow = {
  focus_habit_id: string | null;
  counter_widget_id: string | null;
  configs?: unknown;
};

function toPrefsPayload(row: WidgetPrefsRow | null): WidgetPrefsPayload {
  return {
    focus_habit_id: row?.focus_habit_id ?? null,
    counter_widget_id: row?.counter_widget_id ?? null,
    configs: normalizeWidgetConfigs(row?.configs),
  };
}

function buildMantraForConfig(
  identityStatement: string | null | undefined,
  config: ReturnType<typeof getSlotConfig>,
  habits: HabitRowData[],
  teamShares: TeamShareRow[],
  day = todayUtcString(),
): WidgetMantraPayload {
  if (config.source_kind === "habit" && config.source_id) {
    const habit = habits.find((h) => h.id === config.source_id);
    if (habit) {
      return {
        text: habit.description?.trim() || `Je m'engage sur ${habit.name}.`,
        source: habit.name,
        is_custom: true,
      };
    }
  }

  if (config.source_kind === "team_share" && config.source_id) {
    const share = teamShares.find((s) => s.id === config.source_id);
    if (share) {
      return {
        text: share.title,
        source: share.group_name,
        is_custom: true,
      };
    }
  }

  return resolveMantraText(identityStatement, day);
}

function buildTodayPayloadForConfig(
  habits: HabitRowData[],
  logs: HabitLogRow[],
  config: ReturnType<typeof getSlotConfig>,
  teamShares: TeamShareRow[],
  day = todayUtcString(),
): WidgetTodayPayload {
  const scoped = filterHabitsForSlot(habits, config, teamShares);
  return buildTodayPayload(scoped, logs, day);
}

function buildAllSlotPreviews(
  prefs: WidgetPrefsPayload,
  habits: HabitRowData[],
  logs: HabitLogRow[],
  counters: QuitCounterRow[],
  periodsByCounter: Map<string, QuitCounterPeriodRow[]>,
  teamShares: TeamShareRow[],
  identityStatement: string | null | undefined,
  day = todayUtcString(),
): Partial<Record<WidgetSlotKey, WidgetSlotPreview>> {
  const logsByHabitId: Record<string, HabitLogRow> = {};
  for (const log of logs) {
    logsByHabitId[log.habit_id] = log;
  }

  const slots: Partial<Record<WidgetSlotKey, WidgetSlotPreview>> = {};
  for (const slot of Object.keys(WIDGET_SLOT_LABELS) as WidgetSlotKey[]) {
    const config = getSlotConfig(prefs, slot);
    const family = WIDGET_SLOT_FAMILIES[slot];
    const preview: WidgetSlotPreview = { config };

    if (family === "today") {
      preview.today = buildTodayPayloadForConfig(habits, logs, config, teamShares, day);
    } else if (family === "counter") {
      const counter = pickCounterForConfig(
        counters,
        config,
        teamShares,
        prefs.counter_widget_id,
      );
      preview.counter = counter
        ? buildCounterPayload(counter, periodsByCounter.get(counter.id) ?? [])
        : null;
    } else if (family === "focus") {
      const focusHabit = pickFocusHabitForConfig(
        habits,
        logsByHabitId,
        config,
        teamShares,
        prefs.focus_habit_id,
      );
      preview.focus = focusHabit
        ? buildFocusPayload(focusHabit, logsByHabitId[focusHabit.id])
        : null;
    } else if (family === "mantra") {
      preview.mantra = buildMantraForConfig(
        identityStatement,
        config,
        habits,
        teamShares,
        day,
      );
    }

    slots[slot] = preview;
  }

  return slots;
}

function compareHabits(a: HabitRowData, b: HabitRowData): number {
  return (
    (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
    a.name.localeCompare(b.name, "fr")
  );
}

function habitProgressPct(
  habit: HabitRowData,
  log: HabitLogRow | undefined,
): number {
  return Math.round(habitDayProgressRatio(habit, log) * 100);
}

function habitSubtitle(
  habit: HabitRowData,
  log: HabitLogRow | undefined,
): string | null {
  if (log?.completed) return "Terminé";
  if (isDurationHabit(habit)) {
    const target = normalizeNumericField(habit.target_value) ?? habit.duration_minutes ?? 25;
    const done = Number(log?.value ?? 0);
    const remaining = Math.max(0, target - done);
    if (remaining <= 0) return "Prêt à valider";
    return `${Math.round(remaining)} min restantes`;
  }
  if (isMeasurableHabit(habit)) {
    const target = normalizeNumericField(habit.target_value) ?? 1;
    const done = Number(log?.value ?? 0);
    const unit = habit.unit ?? "";
    return `${done}/${target}${unit ? ` ${unit}` : ""}`;
  }
  return null;
}

export function toWidgetHabitItem(
  habit: HabitRowData,
  log: HabitLogRow | undefined,
): WidgetHabitItem {
  return {
    id: habit.id,
    name: habit.name,
    emoji: habit.icon_emoji ?? "⭐",
    completed: Boolean(log?.completed),
    progress_pct: habitProgressPct(habit, log),
    subtitle: habitSubtitle(habit, log),
    deep_link: `deepna://habit/${habit.id}`,
  };
}

export function pickIncompleteHabits(
  habits: HabitRowData[],
  logsByHabitId: Record<string, HabitLogRow | undefined>,
): HabitRowData[] {
  return [...habits]
    .filter((h) => !logsByHabitId[h.id]?.completed)
    .sort(compareHabits);
}

export function pickNextHabit(
  habits: HabitRowData[],
  logsByHabitId: Record<string, HabitLogRow | undefined>,
): WidgetHabitItem | null {
  const next = pickIncompleteHabits(habits, logsByHabitId)[0];
  return next ? toWidgetHabitItem(next, logsByHabitId[next.id]) : null;
}

export function pickPriorityHabits(
  habits: HabitRowData[],
  logsByHabitId: Record<string, HabitLogRow | undefined>,
  limit = 3,
): WidgetHabitItem[] {
  return pickIncompleteHabits(habits, logsByHabitId)
    .slice(0, limit)
    .map((h) => toWidgetHabitItem(h, logsByHabitId[h.id]));
}

export function pickFocusHabit(
  habits: HabitRowData[],
  logsByHabitId: Record<string, HabitLogRow | undefined>,
  prefs: WidgetPrefsRow | null,
): HabitRowData | null {
  if (prefs?.focus_habit_id) {
    const preferred = habits.find((h) => h.id === prefs.focus_habit_id);
    if (preferred && !logsByHabitId[preferred.id]?.completed) {
      return preferred;
    }
  }

  const incomplete = pickIncompleteHabits(habits, logsByHabitId);
  const duration = incomplete.find((h) => isDurationHabit(h));
  if (duration) return duration;

  const deepWork = incomplete.find((h) =>
    /deep\s*work|focus|concentration/i.test(h.name),
  );
  if (deepWork) return deepWork;

  return incomplete[0] ?? null;
}

export function buildFocusPayload(
  habit: HabitRowData,
  log: HabitLogRow | undefined,
): WidgetFocusPayload {
  const item = toWidgetHabitItem(habit, log);
  const subtitle = item.subtitle ?? habit.name;
  return {
    habit: item,
    remaining_label: subtitle,
  };
}

export function resolveMantraText(
  identityStatement: string | null | undefined,
  day = todayUtcString(),
): WidgetMantraPayload {
  const custom = identityStatement?.trim();
  if (custom) {
    return { text: custom, source: null, is_custom: true };
  }

  const presets = MANTRA_PRESETS;
  if (presets.length === 0) {
    return { text: DEFAULT_MANTRA, source: null, is_custom: false };
  }

  const dayNum = Date.parse(`${day}T12:00:00Z`);
  const index = Math.abs(dayNum) % presets.length;
  const preset = presets[index]!;
  return {
    text: preset.text,
    source: preset.source ?? null,
    is_custom: false,
  };
}

export function pickCounterForWidget(
  counters: QuitCounterRow[],
  periodsByCounter: Map<string, QuitCounterPeriodRow[]>,
  prefs: WidgetPrefsRow | null,
): QuitCounterRow | null {
  const active = counters.filter((c) => !c.archived);
  if (active.length === 0) return null;

  if (prefs?.counter_widget_id) {
    const preferred = active.find((c) => c.id === prefs.counter_widget_id);
    if (preferred) return preferred;
  }

  return [...active].sort(
    (a, b) =>
      (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
      a.name.localeCompare(b.name, "fr"),
  )[0]!;
}

export function buildCounterPayload(
  counter: QuitCounterRow,
  periods: QuitCounterPeriodRow[],
  now = Date.now(),
): WidgetCounterPayload {
  const startIso = counterLiveStartIso(counter, periods);
  const elapsedSeconds = startIso
    ? Math.floor(Math.max(0, now - Date.parse(startIso)) / 1000)
    : 0;

  return {
    id: counter.id,
    name: counterDisplayLabel(counter),
    emoji: counterDisplayEmoji(counter),
    discrete: counter.is_discrete,
    started_at: startIso,
    elapsed_seconds: elapsedSeconds,
    record_seconds: Math.floor(bestPeriodMs(periods) / 1000),
    relapse_count: relapseCount(periods),
    deep_link: `deepna://counter/${counter.id}`,
  };
}

export function buildTodayPayload(
  habits: HabitRowData[],
  logs: HabitLogRow[],
  day = todayUtcString(),
): WidgetTodayPayload {
  const logsByHabitId: Record<string, HabitLogRow> = {};
  for (const log of logs) {
    logsByHabitId[log.habit_id] = log;
  }

  const habitLite: HabitLite[] = habits.map((h) => ({
    id: h.id,
    name: h.name,
    missed_days_count: h.missed_days_count,
    tracking_mode: h.tracking_mode,
    target_value: h.target_value,
  }));

  const progress = Math.round(dayCompletionRatio(logs, habitLite, day) * 100);
  const completedCount = habits.filter((h) => logsByHabitId[h.id]?.completed).length;

  return {
    date: day,
    progress_pct: progress,
    completed_count: completedCount,
    total_count: habits.length,
    remaining_count: Math.max(0, habits.length - completedCount),
    next_habit: pickNextHabit(habits, logsByHabitId),
    priority_habits: pickPriorityHabits(habits, logsByHabitId),
  };
}

function buildSnapshotMeta(
  habits: HabitRowData[],
  counters: QuitCounterRow[],
  groups: TimeBlockRow[],
  teamShares: TeamShareRow[],
): WidgetSnapshotMeta {
  return {
    habit_options: habits.map((habit) => ({
      id: habit.id,
      name: habit.name,
      emoji: habit.icon_emoji ?? "⭐",
    })),
    counter_options: counters
      .filter((c) => !c.archived)
      .map((counter) => ({
        id: counter.id,
        name: counterDisplayLabel(counter),
        emoji: counterDisplayEmoji(counter),
      })),
    group_options: groups.map((group) => ({
      id: group.id,
      name: groupLabel(group),
      emoji: group.icon_emoji ?? "📁",
      subtitle: `${habits.filter((h) => h.time_block_id === group.id).length} habitudes`,
    })),
    team_share_options: teamShares.map((share) => ({
      id: share.id,
      name: share.title,
      emoji: share.icon_emoji ?? "🤝",
      subtitle: share.group_name,
    })),
  };
}

async function loadTeamShares(
  admin: SupabaseClient,
  userId: string,
): Promise<TeamShareRow[]> {
  const { data: memberships } = await admin
    .from("motivation_group_members")
    .select("group_id")
    .eq("user_id", userId);

  const groupIds = (memberships ?? []).map((m) => m.group_id as string);
  if (groupIds.length === 0) return [];

  const [{ data: groups }, { data: shares }] = await Promise.all([
    admin.from("motivation_groups").select("id, name").in("id", groupIds),
    admin
      .from("motivation_group_shares")
      .select(
        "id, title, icon_emoji, share_kind, habit_id, time_block_id, quit_counter_id, group_id",
      )
      .in("group_id", groupIds)
      .order("created_at", { ascending: false }),
  ]);

  const groupNames = new Map(
    (groups ?? []).map((g) => [g.id as string, (g.name as string) || "Équipe"]),
  );

  return (shares ?? []).map((share) => ({
    id: share.id as string,
    title: share.title as string,
    icon_emoji: (share.icon_emoji as string | null) ?? null,
    share_kind: share.share_kind as string,
    habit_id: (share.habit_id as string | null) ?? null,
    time_block_id: (share.time_block_id as string | null) ?? null,
    quit_counter_id: (share.quit_counter_id as string | null) ?? null,
    group_name: groupNames.get(share.group_id as string) ?? "Équipe",
  }));
}

export async function buildWidgetSnapshot(
  admin: SupabaseClient,
  userId: string,
  day = todayUtcString(),
  options?: { includeMeta?: boolean; includeSlots?: boolean },
): Promise<WidgetSnapshot> {
  const [habitsRes, logsRes, profileRes, countersRes, prefsRes, groupsRes] =
    await Promise.all([
    admin
      .from("habits")
      .select("*")
      .eq("user_id", userId)
      .eq("archived", false)
      .order("sort_order", { ascending: true }),
    admin
      .from("habit_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("logged_on", day),
    admin
      .from("profiles")
      .select("identity_statement")
      .eq("id", userId)
      .maybeSingle(),
    admin
      .from("quit_counters")
      .select("*")
      .eq("user_id", userId)
      .order("sort_order", { ascending: true }),
    admin.from("widget_prefs").select("*").eq("user_id", userId).maybeSingle(),
    admin
      .from("time_blocks")
      .select("*")
      .eq("user_id", userId)
      .order("sort_order", { ascending: true }),
  ]);

  const prefsError = prefsRes.error;
  const migrationRequired = Boolean(
    prefsError && /widget_prefs|schema cache/i.test(prefsError.message),
  );

  const habits = (habitsRes.data ?? []) as HabitRowData[];
  const logs = (logsRes.data ?? []) as HabitLogRow[];
  const counters = (countersRes.data ?? []) as QuitCounterRow[];
  const groups = (groupsRes.data ?? []) as TimeBlockRow[];
  const prefsRow = migrationRequired ? null : ((prefsRes.data ?? null) as WidgetPrefsRow | null);
  const prefsPayload = toPrefsPayload(prefsRow);
  const teamShares = await loadTeamShares(admin, userId);

  const logsByHabitId: Record<string, HabitLogRow> = {};
  for (const log of logs) {
    logsByHabitId[log.habit_id] = log;
  }

  const counterIds = counters.map((c) => c.id);
  let periods: QuitCounterPeriodRow[] = [];
  if (counterIds.length > 0) {
    const { data: periodRows } = await admin
      .from("quit_counter_periods")
      .select("*")
      .eq("user_id", userId)
      .in("counter_id", counterIds);
    periods = (periodRows ?? []) as QuitCounterPeriodRow[];
  }

  const periodsByCounter = new Map<string, QuitCounterPeriodRow[]>();
  for (const period of periods) {
    const list = periodsByCounter.get(period.counter_id) ?? [];
    list.push(period);
    periodsByCounter.set(period.counter_id, list);
  }

  const focusConfig = getSlotConfig(prefsPayload, "focus_small");
  const counterConfig = getSlotConfig(prefsPayload, "counter_medium");
  const todayConfig = getSlotConfig(prefsPayload, "today_medium");

  const focusHabit = pickFocusHabitForConfig(
    habits,
    logsByHabitId,
    focusConfig,
    teamShares,
    prefsPayload.focus_habit_id,
  );
  const counterRow = pickCounterForConfig(
    counters,
    counterConfig,
    teamShares,
    prefsPayload.counter_widget_id,
  );
  const mantraConfig = getSlotConfig(prefsPayload, "mantra_small");

  const snapshot: WidgetSnapshot = {
    generated_at: new Date().toISOString(),
    today: buildTodayPayloadForConfig(habits, logs, todayConfig, teamShares, day),
    counter: counterRow
      ? buildCounterPayload(counterRow, periodsByCounter.get(counterRow.id) ?? [])
      : null,
    focus: focusHabit
      ? buildFocusPayload(focusHabit, logsByHabitId[focusHabit.id])
      : null,
    mantra: buildMantraForConfig(
      profileRes.data?.identity_statement,
      mantraConfig,
      habits,
      teamShares,
      day,
    ),
    prefs: prefsPayload,
    migration_required: migrationRequired,
  };

  if (options?.includeMeta) {
    snapshot.meta = buildSnapshotMeta(habits, counters, groups, teamShares);
  }

  // Slots = config Paramètres (petit/moyen/grand) pour l’extension WidgetKit.
  if (options?.includeSlots !== false || options?.includeMeta) {
    snapshot.slots = buildAllSlotPreviews(
      prefsPayload,
      habits,
      logs,
      counters,
      periodsByCounter,
      teamShares,
      profileRes.data?.identity_statement,
      day,
    );
  }

  return snapshot;
}
