"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DateStrip } from "@/components/today/DateStrip";
import { TodaySectionLabel } from "@/components/today/TodaySectionLabel";
import { TimeBlockSection } from "@/components/today/TimeBlockSection";
import { MotivationTeamSection } from "@/components/today/MotivationTeamSection";
import { TodoPinnedSection } from "@/components/today/TodoPinnedSection";
import {
  assignUnmappedNeutralHabits,
  getHabitTodoSectionId,
  migrateTodoSectionGroupsIfNeeded,
  readTodoSectionGroups,
  showTodoSection,
  TODO_SECTIONS_PREF_EVENT,
  type TodoSectionGroup,
} from "@/lib/todo-section-groups";
import { EditMotivationTeamSheet } from "@/components/today/EditMotivationTeamSheet";
import { TodayPageHeader } from "@/components/today/TodayPageHeader";
import { PremiumUnlockCard } from "@/components/today/PremiumUnlockCard";
import { TodayHeaderProgressBar } from "@/components/today/TodayHeaderProgressBar";
import { TodayHeaderStatsCard } from "@/components/today/TodayHeaderStatsCard";
import { TodayScreen } from "@/components/today/TodayScreen";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { CreateGroupModal } from "@/components/today/CreateGroupModal";
import { CreateHabitModal } from "@/components/today/CreateHabitModal";
import { EditGroupModal, type EditGroupModalMode } from "@/components/today/EditGroupModal";
import { CheckinHourlySheet } from "@/components/checkin/CheckinHourlySheet";
import { useToast } from "@/components/ui/ToastProvider";
import { syncNativeWidgets } from "@/lib/widget-native-token";
import type { EditGroupContext } from "@/components/today/TimeBlockSection";
import { formatTodaySubtitle } from "@/lib/today-display";
import { VacationModeBanner } from "@/components/today/VacationModeBanner";
import {
  readVacationModeEnabled,
  VACATION_MODE_EVENT,
} from "@/lib/vacation-mode-prefs";
import type { DayCompletionStatus } from "@/lib/day-completion";
import { buildHabitDisplayColorMap } from "@/lib/habit-color-placement";
import { normalizeHourlyCheckinRows } from "@/lib/hourly-checkins";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import {
  readTodayTeamsPrefs,
  TEAMS_PREF_EVENT,
  type TodayTeamsPrefs,
} from "@/lib/today-teams-prefs";
import type { MotivationGroupActivity, MotivationGroupWithMembers, QuitCounterShareLive, ShareDayStats } from "@/lib/motivation-groups";
import { patchGroupAfterViewerShareToggle, patchShareDayStats } from "@/lib/motivation-groups";
import type { HabitLogRow, HabitRowData, TimeBlockRow } from "@/types/today";
import type { HourlyCheckinRow } from "@/types/hourly";

type TodayPageClientProps = {
  logDate: string;
  timeBlocks: TimeBlockRow[];
  habits: HabitRowData[];
  logsByHabitId: Record<string, HabitLogRow>;
  streakByHabitId: Record<string, number>;
  completionByDay: Record<string, DayCompletionStatus>;
  initialCheckinOpen?: boolean;
  initialCheckinRows?: HourlyCheckinRow[];
  initialFocusGroupId?: string;
  initialFocusTeamId?: string;
};

function groupByBlock(habits: HabitRowData[]) {
  const byBlock = new Map<string | null, HabitRowData[]>();
  for (const h of habits) {
    const key = h.time_block_id;
    const arr = byBlock.get(key) ?? [];
    arr.push(h);
    byBlock.set(key, arr);
  }
  for (const arr of byBlock.values()) {
    arr.sort(
      (a, b) =>
        (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
        a.name.localeCompare(b.name, "fr"),
    );
  }
  return byBlock;
}

export function TodayPageClient({
  logDate,
  timeBlocks,
  habits,
  logsByHabitId: initialLogsByHabitId,
  streakByHabitId,
  completionByDay,
  initialCheckinOpen = false,
  initialCheckinRows = [],
  initialFocusGroupId,
  initialFocusTeamId,
}: TodayPageClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [headerSearchOpen, setHeaderSearchOpen] = useState(false);
  const [checkinOpen, setCheckinOpen] = useState(initialCheckinOpen);
  const [checkinRows, setCheckinRows] = useState(initialCheckinRows);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [addHabitBlockId, setAddHabitBlockId] = useState<string | null>(null);
  const [addTodoOpen, setAddTodoOpen] = useState(false);
  const [addTodoSectionId, setAddTodoSectionId] = useState<string | null>(null);
  const [todoSectionGroups, setTodoSectionGroups] = useState<TodoSectionGroup[]>([]);
  const [sectionsVersion, setSectionsVersion] = useState(0);
  const [editGroupMode, setEditGroupMode] = useState<EditGroupModalMode | null>(null);
  const [motivationGroups, setMotivationGroups] = useState<MotivationGroupWithMembers[]>([]);
  const [flamesByGroup, setFlamesByGroup] = useState<Record<string, boolean>>({});
  const [completedSharesByGroup, setCompletedSharesByGroup] = useState<
    Record<string, Set<string>>
  >({});
  const [shareStatsByGroup, setShareStatsByGroup] = useState<
    Record<string, Record<string, ShareDayStats>>
  >({});
  const [quitCounterLiveByGroup, setQuitCounterLiveByGroup] = useState<
    Record<string, Record<string, QuitCounterShareLive>>
  >({});
  const [teamsPrefs, setTeamsPrefs] = useState<TodayTeamsPrefs>(() =>
    readTodayTeamsPrefs(),
  );
  const [teamsBlockOpen, setTeamsBlockOpen] = useState(
    () => Boolean(initialFocusTeamId) || readTodayTeamsPrefs().defaultExpanded,
  );
  const [todosBlockOpen, setTodosBlockOpen] = useState(false);
  const [vacationMode, setVacationMode] = useState(false);
  const [editTeamGroup, setEditTeamGroup] = useState<MotivationGroupWithMembers | null>(null);
  const seenActivityIds = useRef<Set<string>>(new Set());
  const activitiesReady = useRef(false);
  const { showToast } = useToast();
  const [logsByHabitId, setLogsByHabitId] = useState(initialLogsByHabitId);
  const [prevLogDate, setPrevLogDate] = useState(logDate);
  const [prevInitialLogs, setPrevInitialLogs] = useState(initialLogsByHabitId);

  useEffect(() => {
    migrateTodoSectionGroupsIfNeeded();
    const syncSections = () => {
      setTodoSectionGroups(readTodoSectionGroups());
      setSectionsVersion((v) => v + 1);
    };
    syncSections();
    window.addEventListener(TODO_SECTIONS_PREF_EVENT, syncSections);
    window.addEventListener("deepna-todo-section-pref", syncSections);
    return () => {
      window.removeEventListener(TODO_SECTIONS_PREF_EVENT, syncSections);
      window.removeEventListener("deepna-todo-section-pref", syncSections);
    };
  }, []);

  if (logDate !== prevLogDate || initialLogsByHabitId !== prevInitialLogs) {
    setPrevLogDate(logDate);
    setPrevInitialLogs(initialLogsByHabitId);
    setLogsByHabitId(initialLogsByHabitId);
  }

  const handleAddHabitToGroup = useCallback((blockId: string) => {
    setAddHabitBlockId(blockId);
  }, []);

  const handleEditGroup = useCallback((context: EditGroupContext) => {
    if (context.type === "block") {
      const count = habits.filter((h) => h.time_block_id === context.block.id).length;
      setEditGroupMode({ kind: "edit", block: context.block, habitCount: count });
      return;
    }
    setEditGroupMode({ kind: "convert", habitIds: context.habitIds });
  }, [habits]);

  const loadMotivationGroups = useCallback(async () => {
    try {
      const [groupsRes, actRes] = await Promise.all([
        fetch("/api/groups"),
        fetch(`/api/groups/activities?date=${encodeURIComponent(logDate)}`),
      ]);
      const groupsJson = (await groupsRes.json()) as {
        groups?: MotivationGroupWithMembers[];
      };
      const actJson = (await actRes.json()) as {
        activities?: MotivationGroupActivity[];
        flames_by_group?: Record<string, boolean>;
      };

      if (groupsRes.ok) {
        const groups = groupsJson.groups ?? [];
        setMotivationGroups(groups);

        const completionEntries = (
          await Promise.allSettled(
            groups.map(async (g) => {
              const res = await fetch(
                `/api/groups/${g.id}/share-completions?date=${encodeURIComponent(logDate)}`,
              );
              const json = (await res.json()) as {
                completed_share_ids?: string[];
                share_stats?: Record<string, ShareDayStats>;
                quit_counters?: Record<string, QuitCounterShareLive>;
              };
              if (!res.ok) {
                throw new Error("share-completions");
              }
              return {
                id: g.id,
                completed: new Set(json.completed_share_ids ?? []),
                stats: json.share_stats ?? {},
                counters: json.quit_counters ?? {},
              };
            }),
          )
        )
          .filter(
            (
              entry,
            ): entry is PromiseFulfilledResult<{
              id: string;
              completed: Set<string>;
              stats: Record<string, ShareDayStats>;
              counters: Record<string, QuitCounterShareLive>;
            }> => entry.status === "fulfilled",
          )
          .map((entry) => entry.value);
        setCompletedSharesByGroup(
          Object.fromEntries(completionEntries.map((e) => [e.id, e.completed])),
        );
        setShareStatsByGroup(
          Object.fromEntries(completionEntries.map((e) => [e.id, e.stats])),
        );
        setQuitCounterLiveByGroup(
          Object.fromEntries(completionEntries.map((e) => [e.id, e.counters])),
        );
      }

      if (actRes.ok) {
        setFlamesByGroup(actJson.flames_by_group ?? {});
        for (const act of actJson.activities ?? []) {
          if (seenActivityIds.current.has(act.id)) continue;
          seenActivityIds.current.add(act.id);
          if (activitiesReady.current) {
            showToast(`🔥 ${act.message}`, { type: "success" });
          }
        }
        activitiesReady.current = true;
      }
    } catch {
      // non bloquant
    }
  }, [logDate, showToast]);

  const handleShareValidated = useCallback(
    (
      groupId: string,
      shareId: string,
      completed: boolean,
      wasCompleted: boolean,
    ) => {
      setCompletedSharesByGroup((prev) => {
        const next = new Set(prev[groupId] ?? []);
        if (completed) next.add(shareId);
        else next.delete(shareId);

        setShareStatsByGroup((statsPrev) => ({
          ...statsPrev,
          [groupId]: patchShareDayStats(
            statsPrev[groupId] ?? {},
            shareId,
            wasCompleted,
            completed,
          ),
        }));

        setMotivationGroups((groupsPrev) =>
          groupsPrev.map((group) => {
            if (group.id !== groupId) return group;
            const viewer = group.members.find((m) => m.is_you);
            if (!viewer) return group;
            return patchGroupAfterViewerShareToggle(group, viewer.user_id, next);
          }),
        );

        return { ...prev, [groupId]: next };
      });
    },
    [],
  );

  const handleHabitCompletedChange = useCallback(
    (habitId: string, completed: boolean) => {
      setLogsByHabitId((prev) => {
        const existing = prev[habitId];
        return {
          ...prev,
          [habitId]: {
            id: existing?.id ?? `optimistic-${habitId}`,
            habit_id: habitId,
            user_id: existing?.user_id ?? "",
            logged_on: logDate,
            completed,
            completed_at: completed ? new Date().toISOString() : null,
            value: existing?.value ?? (completed ? 1 : 0),
          },
        };
      });
      void loadMotivationGroups();
      syncNativeWidgets(700);
    },
    [logDate, loadMotivationGroups],
  );

  const handleHabitLogChange = useCallback(
    (habitId: string, value: number, completed: boolean) => {
      setLogsByHabitId((prev) => {
        const existing = prev[habitId];
        return {
          ...prev,
          [habitId]: {
            id: existing?.id ?? `optimistic-${habitId}`,
            habit_id: habitId,
            user_id: existing?.user_id ?? "",
            logged_on: logDate,
            completed,
            completed_at: completed ? new Date().toISOString() : null,
            value,
          },
        };
      });
      void loadMotivationGroups();
      syncNativeWidgets(700);
    },
    [logDate, loadMotivationGroups],
  );

  const filteredHabits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return habits;
    return habits.filter((h) => h.name.toLowerCase().includes(q));
  }, [habits, searchQuery]);

  const todoHabits = useMemo(
    () => filteredHabits.filter((h) => h.habit_type === "neutral"),
    [filteredHabits],
  );

  useEffect(() => {
    assignUnmappedNeutralHabits(todoHabits.map((h) => h.id));
  }, [todoHabits]);

  const todoHabitsBySection = useMemo(() => {
    void sectionsVersion;
    const map = new Map<string, HabitRowData[]>();
    for (const group of todoSectionGroups) {
      if (!group.hidden) map.set(group.id, []);
    }
    for (const habit of todoHabits) {
      const sectionId = getHabitTodoSectionId(habit.id);
      const list = map.get(sectionId) ?? [];
      list.push(habit);
      map.set(sectionId, list);
    }
    return map;
  }, [todoHabits, todoSectionGroups, sectionsVersion]);

  const visibleTodoSections = useMemo(
    () => todoSectionGroups.filter((g) => !g.hidden),
    [todoSectionGroups],
  );

  const regularHabits = useMemo(
    () => filteredHabits.filter((h) => h.habit_type !== "neutral"),
    [filteredHabits],
  );

  const byBlock = useMemo(
    () => groupByBlock(regularHabits),
    [regularHabits],
  );

  const accentByHabitId = useMemo(
    () => buildHabitDisplayColorMap(timeBlocks, filteredHabits),
    [timeBlocks, filteredHabits],
  );

  const habitsById = useMemo(
    () => new Map(filteredHabits.map((h) => [h.id, h])),
    [filteredHabits],
  );

  const unassigned = byBlock.get(null) ?? [];
  const hasNoGroups = timeBlocks.length === 0;
  const noResults =
    searchQuery.trim().length > 0 && filteredHabits.length === 0;

  const completedToday = useMemo(() => {
    let n = 0;
    for (const h of filteredHabits) {
      if (logsByHabitId[h.id]?.completed) n += 1;
    }
    return n;
  }, [filteredHabits, logsByHabitId]);

  const subtitle = formatTodaySubtitle(
    logDate,
    completedToday,
    filteredHabits.length,
  );

  const openCheckin = useCallback(() => {
    // Ouvre tout de suite — le fetch ne doit pas bloquer l’UI.
    setCheckinOpen(true);
    triggerMotionHaptic("light");
    void (async () => {
      try {
        const res = await fetch("/api/checkin/hourly");
        const json = (await res.json()) as {
          rows?: Parameters<typeof normalizeHourlyCheckinRows>[0];
        };
        if (res.ok) {
          setCheckinRows(normalizeHourlyCheckinRows(json.rows));
        }
      } catch {
        // garde les lignes déjà chargées
      }
    })();
  }, []);
  const closeCheckin = useCallback(() => setCheckinOpen(false), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch réseau au montage
    void loadMotivationGroups();
  }, [loadMotivationGroups]);

  useEffect(() => {
    const syncVacation = () => setVacationMode(readVacationModeEnabled());
    syncVacation();
    window.addEventListener(VACATION_MODE_EVENT, syncVacation);
    return () => window.removeEventListener(VACATION_MODE_EVENT, syncVacation);
  }, []);

  useEffect(() => {
    const onTeamsPref = () => {
      const next = readTodayTeamsPrefs();
      setTeamsPrefs(next);
      if (next.defaultExpanded) {
        setTeamsBlockOpen(true);
      }
    };
    window.addEventListener(TEAMS_PREF_EVENT, onTeamsPref);
    return () => window.removeEventListener(TEAMS_PREF_EVENT, onTeamsPref);
  }, []);

  return (
    <>
      <TodayScreen
        header={
          <TodayPageHeader
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            onSearchOpenChange={setHeaderSearchOpen}
            onOpenCheckin={openCheckin}
            subtitle={
              !headerSearchOpen && !noResults && filteredHabits.length > 0
                ? subtitle
                : null
            }
          />
        }
        progressBar={
          !noResults && filteredHabits.length > 0 ? (
            <TodayHeaderProgressBar selectedDate={logDate} />
          ) : null
        }
        statsCard={
          !noResults && filteredHabits.length > 0 ? (
            <TodayHeaderStatsCard
              selectedDate={logDate}
              completedCount={completedToday}
              totalCount={filteredHabits.length}
            />
          ) : null
        }
        calendar={
          <DateStrip
            selectedDate={logDate}
            completionByDay={completionByDay}
          />
        }
        premiumCard={<PremiumUnlockCard variant="pill" />}
      >
        {vacationMode ? <VacationModeBanner /> : null}
        {!noResults ? (
          <>
            {teamsPrefs.showSection && motivationGroups.length > 0 ? (
              <section className="today-block-section">
                <div
                  className={[
                    "today-block-panel",
                    teamsBlockOpen
                      ? "today-block-panel--open"
                      : "today-block-panel--collapsed",
                  ].join(" ")}
                >
                  <TodaySectionLabel
                    title="⚡ Équipes"
                    open={teamsBlockOpen}
                    onClick={() => setTeamsBlockOpen((v) => !v)}
                  />
                  {teamsBlockOpen ? (
                    <div className="today-habit-stack">
                      {motivationGroups.map((team) => (
                        <MotivationTeamSection
                          key={team.id}
                          group={team}
                          logDate={logDate}
                          accentByHabitId={accentByHabitId}
                          habitsById={habitsById}
                          defaultOpen={teamsPrefs.defaultExpanded}
                          showCollectiveMotivation={teamsPrefs.showCollectiveMotivation}
                          focus={initialFocusTeamId === team.id}
                          hasFlame={Boolean(flamesByGroup[team.id])}
                          completedShareIds={
                            completedSharesByGroup[team.id] ?? new Set<string>()
                          }
                          shareStats={shareStatsByGroup[team.id] ?? {}}
                          quitCounterLive={quitCounterLiveByGroup[team.id] ?? {}}
                          onShareValidated={(shareId, completed, wasCompleted) =>
                            handleShareValidated(team.id, shareId, completed, wasCompleted)
                          }
                          onOpenSettings={() => setEditTeamGroup(team)}
                          onRefresh={() => void loadMotivationGroups()}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {visibleTodoSections.length > 0 ? (
              <section className="today-block-section">
                <div
                  className={[
                    "today-block-panel",
                    todosBlockOpen
                      ? "today-block-panel--open"
                      : "today-block-panel--collapsed",
                  ].join(" ")}
                >
                  <TodaySectionLabel
                    title="✅ Tâches"
                    open={todosBlockOpen}
                    onClick={() => setTodosBlockOpen((v) => !v)}
                  />
                  {todosBlockOpen ? (
                    <div className="today-habit-stack">
                      {visibleTodoSections.map((section) => (
                        <TodoPinnedSection
                          key={section.id}
                          section={section}
                          habits={todoHabitsBySection.get(section.id) ?? []}
                          accentByHabitId={accentByHabitId}
                          logsByHabitId={logsByHabitId}
                          streakByHabitId={streakByHabitId}
                          logDate={logDate}
                          onHabitCompletedChange={handleHabitCompletedChange}
                          onHabitLogChange={handleHabitLogChange}
                          onAddTask={() => {
                            setAddTodoSectionId(section.id);
                            setAddTodoOpen(true);
                          }}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}
          </>
        ) : null}

        {noResults ? (
          <p className="glass rounded-xl px-4 py-6 text-center text-sm text-neutral-400">
            Aucune habitude ne correspond à « {searchQuery.trim()} ».
          </p>
        ) : null}

        {!noResults && habits.length === 0 ? (
          <div className="glass rounded-2xl px-6 py-10 text-center">
            <span className="flex justify-center" aria-hidden>
              <HabitEmojiDisplay emoji="🎯" size={48} />
            </span>
            <p className="mt-4 text-base font-medium text-white">
              Commence par créer ton premier groupe d&apos;habitudes
            </p>
            <p className="mt-2 text-sm text-neutral-400">
              Organise tes habitudes par moment de la journée.
            </p>
            <button
              type="button"
              onClick={() => setGroupModalOpen(true)}
              className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-deep"
            >
              Créer mon premier groupe
            </button>
          </div>
        ) : null}

        {hasNoGroups && !noResults && habits.length > 0 ? (
          <div className="glass rounded-2xl px-6 py-10 text-center">
            <span className="flex justify-center" aria-hidden>
              <HabitEmojiDisplay emoji="🎯" size={48} />
            </span>
            <p className="mt-4 text-base font-medium text-white">
              Commence par créer ton premier groupe d&apos;habitudes
            </p>
            <p className="mt-2 text-sm text-neutral-400">
              Organise tes habitudes par moment de la journée (matin, soir…).
            </p>
            <button
              type="button"
              onClick={() => setGroupModalOpen(true)}
              className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-deep"
            >
              Créer un groupe
            </button>
          </div>
        ) : null}

        {!noResults &&
          timeBlocks.map((block) => (
            <TimeBlockSection
              key={block.id}
              block={block}
              habits={byBlock.get(block.id) ?? []}
              accentByHabitId={accentByHabitId}
              logsByHabitId={logsByHabitId}
              streakByHabitId={streakByHabitId}
              logDate={logDate}
              focus={initialFocusGroupId === block.id}
              onHabitCompletedChange={handleHabitCompletedChange}
              onHabitLogChange={handleHabitLogChange}
              onEditGroup={handleEditGroup}
              onAddHabitToGroup={handleAddHabitToGroup}
            />
          ))}

        {!noResults && !hasNoGroups && unassigned.length > 0 ? (
          <TimeBlockSection
            block={null}
            habits={unassigned}
            accentByHabitId={accentByHabitId}
            logsByHabitId={logsByHabitId}
            streakByHabitId={streakByHabitId}
            logDate={logDate}
            onHabitCompletedChange={handleHabitCompletedChange}
            onHabitLogChange={handleHabitLogChange}
            onEditGroup={handleEditGroup}
          />
        ) : null}

        {!noResults && hasNoGroups && unassigned.length > 0 ? (
          <TimeBlockSection
            block={null}
            habits={unassigned}
            accentByHabitId={accentByHabitId}
            logsByHabitId={logsByHabitId}
            streakByHabitId={streakByHabitId}
            logDate={logDate}
            onHabitCompletedChange={handleHabitCompletedChange}
            onHabitLogChange={handleHabitLogChange}
            onEditGroup={handleEditGroup}
            unassignedLabel="Habitudes sans groupe"
          />
        ) : null}
      </TodayScreen>
      <CreateGroupModal
        open={groupModalOpen}
        onClose={() => setGroupModalOpen(false)}
      />
      <CreateHabitModal
        open={addHabitBlockId !== null}
        onClose={() => setAddHabitBlockId(null)}
        initialBlockId={addHabitBlockId ?? undefined}
      />
      <CreateHabitModal
        open={addTodoOpen}
        onClose={() => {
          setAddTodoOpen(false);
          setAddTodoSectionId(null);
        }}
        initialCategory="afaire"
        initialTodoSectionId={addTodoSectionId ?? undefined}
        skipPostGroupStep
        onHabitCreated={() => {
          showTodoSection(addTodoSectionId ?? undefined);
        }}
      />
      <EditGroupModal
        mode={editGroupMode}
        onClose={() => setEditGroupMode(null)}
      />
      <CheckinHourlySheet
        open={checkinOpen}
        onClose={closeCheckin}
        rows={checkinRows}
      />
      <EditMotivationTeamSheet
        key={editTeamGroup?.id ?? "closed"}
        group={editTeamGroup}
        onClose={() => setEditTeamGroup(null)}
        onUpdated={() => {
          setEditTeamGroup(null);
          void loadMotivationGroups();
        }}
      />
    </>
  );
}
