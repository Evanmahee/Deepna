"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { HabitPillar, HabitRowData, TimeBlockRow } from "@/types/today";
import { NEW_TIME_BLOCK } from "@/components/today/habit-form-constants";
import { ensurePushSubscription } from "@/lib/push-client";
import { normalizeHabitColor } from "@/lib/habit-colors";
import { pickDefaultHabitColorForInsert } from "@/lib/habit-color-placement";
import { authedFetch, formatApiError } from "@/lib/ensure-server-session";
import { useFeedback } from "@/lib/use-feedback";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import type { HabitTrackingMode } from "@/types/today";
import {
  ALL_NOTIFICATION_DAYS,
  type NotificationDayId,
} from "@/lib/notification-days";
import {
  type HabitFrequency,
  defaultFrequencyForHabitType,
  notificationDaysForFrequency,
} from "@/lib/habit-frequency";
import {
  type HabitPriority,
} from "@/lib/habit-template-defaults";
import { CreateHabitFormMain, formatBlockTimeRange } from "@/components/today/CreateHabitFormMain";
import { HabitIconPicker } from "@/components/today/HabitIconPicker";
import { HabitColorPicker } from "@/components/today/HabitColorPicker";
import { HabitGroupPicker } from "@/components/today/HabitGroupPicker";
import { CreateGroupSheetContent } from "@/components/today/CreateGroupModal";
import {
  assignHabitToTodoSection,
  getDefaultTodoSectionId,
  readTodoSectionGroup,
  showTodoSection,
} from "@/lib/todo-section-groups";
import { HabitNotificationPicker } from "@/components/today/HabitNotificationPicker";
import { HabitTargetPicker } from "@/components/today/HabitTargetPicker";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SelectTodoSectionSheetContent } from "@/components/today/SelectTodoSectionSheetContent";
import { HabitPillarPicker } from "@/components/today/HabitPillarPicker";

export { NEW_TIME_BLOCK };

type Panel = "main" | "icon" | "color" | "group" | "section" | "notifications" | "target" | "pillar" | "post-group";

type SheetProps = {
  onClose: () => void;
  timeBlocks: TimeBlockRow[];
  habits?: HabitRowData[];
  onTimeBlocksChange?: (blocks: TimeBlockRow[]) => void;
  variant?: "light" | "dark";
  embedded?: boolean;
  onBack?: () => void;
  initialName?: string;
  initialEmoji?: string;
  initialType?: "good" | "bad" | "neutral";
  initialPillar?: HabitPillar;
  initialTrackingMode?: "boolean" | "measurable" | "duration";
  initialTargetValue?: number;
  initialUnit?: string;
  initialIncrementStep?: number;
  initialTip?: string | null;
  initialBlockId?: string;
  initialNotifyEnabled?: boolean;
  initialNotifyTime?: string;
  initialPriority?: HabitPriority;
  initialNewBlock?: {
    label: string;
    start: string;
    end: string;
  } | null;
  initialFrequency?: HabitFrequency;
  initialCustomDays?: NotificationDayId[];
  skipPostGroupStep?: boolean;
  taskMode?: boolean;
  initialTodoSectionId?: string;
  onHabitCreated?: (habit: {
    id: string;
    name: string;
    icon_emoji: string;
  }) => void | Promise<void>;
};

export function CreateHabitModalSheet({
  onClose,
  timeBlocks,
  onTimeBlocksChange,
  variant = "light",
  embedded = false,
  onBack,
  initialName = "",
  initialEmoji = "⭐",
  initialType = "good",
  initialPillar = "productivite",
  initialTrackingMode = "boolean",
  initialTargetValue = 1.5,
  initialUnit = "L",
  initialIncrementStep = 0.25,
  habits = [],
  initialTip = null,
  initialBlockId = "",
  initialNotifyEnabled = false,
  initialNotifyTime = "09:00",
  initialPriority = "medium",
  initialNewBlock = null,
  initialFrequency,
  initialCustomDays,
  skipPostGroupStep = false,
  taskMode = false,
  initialTodoSectionId,
  onHabitCreated,
}: SheetProps) {
  const router = useRouter();
  const { showToast } = useFeedback();
  const isDark = variant === "dark";
  const isTask = taskMode || initialType === "neutral";
  const groupRequired = !isTask;

  const [panel, setPanel] = useState<Panel>("main");
  const [title, setTitle] = useState(initialName);
  const [emoji, setEmoji] = useState(initialEmoji);
  const [iconColor, setIconColor] = useState("");
  const [colorTouched, setColorTouched] = useState(false);
  const [pillar, setPillar] = useState<HabitPillar>(initialPillar);
  const [blockId, setBlockId] = useState(initialBlockId);
  const [newLabel, setNewLabel] = useState(
    initialNewBlock?.label ?? "Nouveau groupe",
  );
  const [newStart, setNewStart] = useState(initialNewBlock?.start ?? "09:00");
  const [newEnd, setNewEnd] = useState(initialNewBlock?.end ?? "10:00");
  const [notifyEnabled, setNotifyEnabled] = useState(initialNotifyEnabled);
  const [notifyTime, setNotifyTime] = useState(initialNotifyTime);
  const [frequency, setFrequency] = useState<HabitFrequency>(
    () => initialFrequency ?? defaultFrequencyForHabitType(initialType),
  );
  const [customDays, setCustomDays] = useState<NotificationDayId[]>(
    () => initialCustomDays ?? (initialType === "neutral" ? [] : [...ALL_NOTIFICATION_DAYS]),
  );
  const [priority, setPriority] = useState<HabitPriority>(initialPriority);
  const [tip] = useState(initialTip);
  const [trackingMode, setTrackingMode] = useState<HabitTrackingMode>(initialTrackingMode);
  const [targetValue, setTargetValue] = useState(initialTargetValue);
  const [unit, setUnit] = useState(initialUnit);
  const [incrementStep, setIncrementStep] = useState(initialIncrementStep);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [createdHabitId, setCreatedHabitId] = useState<string | null>(null);
  const [groupExplicitlySet, setGroupExplicitlySet] = useState(
    () => Boolean(initialBlockId) || Boolean(initialNewBlock),
  );
  const [taskOnceSteps, setTaskOnceSteps] = useState(1);
  const [taskInitialProgress, setTaskInitialProgress] = useState(0);
  const [taskSectionId, setTaskSectionId] = useState(
    () => initialTodoSectionId || getDefaultTodoSectionId(),
  );

  const taskSection = useMemo(
    () => readTodoSectionGroup(taskSectionId),
    [taskSectionId],
  );

  function handleBlockIdChange(id: string) {
    setBlockId(id);
    setGroupExplicitlySet(id !== "");
  }

  const groupLabel = useMemo(() => {
    if (!blockId) return "Aucun";
    if (blockId === NEW_TIME_BLOCK) {
      return newLabel.trim() || "Nouveau groupe";
    }
    const block = timeBlocks.find((b) => b.id === blockId);
    return block?.title ?? "Groupe";
  }, [blockId, newLabel, timeBlocks]);

  const activeBlock = useMemo(() => {
    if (!blockId || blockId === NEW_TIME_BLOCK) return null;
    return timeBlocks.find((b) => b.id === blockId) ?? null;
  }, [blockId, timeBlocks]);

  const blockTimeRange = useMemo(() => {
    if (blockId === NEW_TIME_BLOCK) {
      return formatBlockTimeRange(newStart, newEnd);
    }
    return formatBlockTimeRange(activeBlock?.starts_at, activeBlock?.ends_at);
  }, [activeBlock, blockId, newEnd, newStart]);

  const notifyDays = useMemo(
    () => notificationDaysForFrequency(frequency, customDays),
    [frequency, customDays],
  );

  const autoIconColor = useMemo(
    () =>
      pickDefaultHabitColorForInsert(
        timeBlocks,
        habits.map((h) => ({
          id: h.id,
          icon_color: h.icon_color,
          time_block_id: h.time_block_id,
          sort_order: h.sort_order,
          name: h.name,
        })),
        blockId && blockId !== NEW_TIME_BLOCK ? blockId : null,
      ),
    [timeBlocks, habits, blockId],
  );

  const resolvedIconColor = colorTouched
    ? iconColor
    : autoIconColor || pickDefaultHabitColorForInsert(
        timeBlocks,
        habits.map((h) => ({
          id: h.id,
          icon_color: h.icon_color,
          time_block_id: h.time_block_id,
          sort_order: h.sort_order,
          name: h.name,
        })),
        blockId && blockId !== NEW_TIME_BLOCK ? blockId : null,
      );

  async function resolveBlockIdForCreate(): Promise<string | null> {
    if (!blockId) return null;
    if (blockId !== NEW_TIME_BLOCK) return blockId;
    const block_date = new Date().toISOString().slice(0, 10);
    const tb = await authedFetch("/api/time-blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newLabel.trim() || "Groupe",
        block_date,
        starts_at: newStart,
        ends_at: newEnd,
      }),
    });
    const tbJson = (await tb.json()) as { id?: string; error?: string };
    if (!tb.ok || !tbJson.id) {
      throw new Error(formatApiError(tb, tbJson.error, "Groupe impossible"));
    }
    const listRes = await authedFetch("/api/time-blocks");
    const listJson = (await listRes.json()) as { time_blocks?: TimeBlockRow[] };
    onTimeBlocksChange?.(listJson.time_blocks ?? timeBlocks);
    return tbJson.id;
  }

  async function assignHabitToBlock(habitId: string, resolvedBlockId: string) {
    const res = await authedFetch(`/api/habits/${habitId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ time_block_id: resolvedBlockId }),
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(j.error ?? "Liaison au groupe impossible");
    }
  }

  function finishCreateFlow(message?: string) {
    if (message) showToast(message);
    onClose();
    router.refresh();
  }

  async function notifyHabitCreated(habitId: string) {
    if (isTask) {
      assignHabitToTodoSection(habitId, taskSectionId);
      showTodoSection(taskSectionId);
    }
    if (!onHabitCreated) return;
    await onHabitCreated({
      id: habitId,
      name: title.trim(),
      icon_emoji: emoji.trim() || "⭐",
    });
  }

  async function submit() {
    setErr(null);
    if (groupRequired && (!groupExplicitlySet || !blockId)) {
      setErr("Lie ton habitude à un groupe avant de continuer.");
      return;
    }
    triggerMotionHaptic("success");
    setLoading(true);
    try {
      const resolved = groupExplicitlySet ? await resolveBlockIdForCreate() : null;

      if (notifyEnabled) {
        const pushOk = await ensurePushSubscription().catch(() => false);
        if (!pushOk) {
          throw new Error(
            "Autorise les notifications dans ton navigateur pour activer le rappel.",
          );
        }
      }

      const res = await authedFetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: title.trim(),
          icon_emoji: emoji.trim() || "⭐",
          ...(colorTouched
            ? { icon_color: normalizeHabitColor(resolvedIconColor) }
            : { auto_color: true }),
          pillar,
          habit_type: initialType,
          frequency,
          time_block_id: resolved,
          tracking_mode: trackingMode,
          ...(trackingMode === "measurable" || trackingMode === "duration"
            ? {
                target_value: targetValue,
                unit,
                increment_step: incrementStep,
              }
            : trackingMode === "boolean" && taskOnceSteps > 1
              ? {
                  target_value: taskOnceSteps,
                  unit: "fois",
                  increment_step: 1,
                }
              : {}),
          notification: notifyEnabled
            ? {
                enabled: true,
                scheduled_time: notifyTime,
                days: notifyDays,
                message: `${emoji.trim() || "⭐"} ${title.trim()}`,
              }
            : undefined,
        }),
      });
      const j = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        throw new Error(formatApiError(res, j.error, "Création impossible"));
      }

      if (!resolved && j.id) {
        if (skipPostGroupStep && !groupRequired) {
          await notifyHabitCreated(j.id);
          finishCreateFlow("Habitude créée");
          return;
        }
        if (groupRequired) {
          throw new Error("Lie ton habitude à un groupe avant de continuer.");
        }
        setCreatedHabitId(j.id);
        handleBlockIdChange("");
        setPanel("post-group");
        return;
      }

      if (j.id) {
        if (
          trackingMode === "boolean" &&
          taskOnceSteps > 1 &&
          taskInitialProgress > 0
        ) {
          const logRes = await authedFetch("/api/habits/log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              habitId: j.id,
              action: "set_value",
              value: taskInitialProgress,
            }),
          });
          if (!logRes.ok) {
            const logJson = (await logRes.json()) as { error?: string };
            setErr(
              formatApiError(
                logRes,
                logJson.error,
                "Tâche créée, mais la progression initiale n'a pas pu être enregistrée.",
              ),
            );
          }
        }
        await notifyHabitCreated(j.id);
      }
      finishCreateFlow(isTask ? "Tâche créée" : "Habitude créée");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  async function handlePostGroupAssign(resolvedBlockId: string) {
    if (!createdHabitId) return;
    await assignHabitToBlock(createdHabitId, resolvedBlockId);
    await notifyHabitCreated(createdHabitId);
    finishCreateFlow("Habitude ajoutée au groupe");
  }

  function handleCancel() {
    if (embedded && onBack) {
      onBack();
      return;
    }
    onClose();
  }

  function handleHeaderLeft() {
    if (panel !== "main") {
      setPanel("main");
      return;
    }
    if (embedded && onBack) {
      onBack();
      return;
    }
    onClose();
  }

  const headerLeftLabel = panel !== "main" ? "Retour" : embedded && onBack ? "Retour" : "Fermer";

  if (!isDark) {
    return (
      <div className="glass-sheet max-h-[85vh] overflow-y-auto rounded-t-2xl px-4 pb-8 pt-4">
        <p className="text-sm text-neutral-500">
          Utilise le thème sombre pour l&apos;expérience complète.
        </p>
      </div>
    );
  }

  if (panel === "icon") {
    return (
      <HabitIconPicker
        emoji={emoji}
        color={resolvedIconColor}
        name={title}
        onSelect={setEmoji}
        onBack={() => setPanel("main")}
      />
    );
  }

  if (panel === "color") {
    return (
      <HabitColorPicker
        color={resolvedIconColor}
        emoji={emoji}
        name={title}
        onSelect={(hex) => {
          setColorTouched(true);
          setIconColor(hex);
        }}
        onBack={() => setPanel("main")}
      />
    );
  }

  if (panel === "pillar") {
    return (
      <HabitPillarPicker
        pillar={pillar}
        onSelect={(p) => {
          setPillar(p);
          setPanel("main");
        }}
        onBack={() => setPanel("main")}
      />
    );
  }

  async function refreshTimeBlocks(): Promise<TimeBlockRow[]> {
    const res = await authedFetch("/api/time-blocks");
    const j = (await res.json()) as { time_blocks?: TimeBlockRow[] };
    const blocks = j.time_blocks ?? [];
    onTimeBlocksChange?.(blocks);
    return blocks;
  }

  async function handleGroupCreated(blockId: string) {
    await refreshTimeBlocks();
    handleBlockIdChange(blockId);
    setPanel("main");
  }

  function handleSelectExistingGroup(blockId: string) {
    handleBlockIdChange(blockId);
    setPanel("main");
  }

  if (panel === "section" && isTask) {
    return (
      <AppSheetBody className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[32px]">
        <SelectTodoSectionSheetContent
          initialSectionId={taskSectionId}
          onBack={() => setPanel("main")}
          onConfirmed={(section) => {
            setTaskSectionId(section.id);
          }}
        />
      </AppSheetBody>
    );
  }

  if (panel === "group") {
    return (
      <AppSheetBody className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[32px]">
        <CreateGroupSheetContent
          embedded
          onBack={() => setPanel("main")}
          existingBlocks={timeBlocks}
          selectedBlockId={blockId}
          onSelectExisting={handleSelectExistingGroup}
          onCreated={handleGroupCreated}
          saveLabel="Créer et lier le groupe"
        />
      </AppSheetBody>
    );
  }

  if (panel === "post-group" && createdHabitId && !skipPostGroupStep) {
    return (
      <HabitGroupPicker
        timeBlocks={timeBlocks}
        blockId={blockId}
        onBlockIdChange={handleBlockIdChange}
        onTimeBlocksChange={onTimeBlocksChange}
        newLabel={newLabel}
        setNewLabel={setNewLabel}
        newStart={newStart}
        setNewStart={setNewStart}
        newEnd={newEnd}
        setNewEnd={setNewEnd}
        onBack={() => finishCreateFlow("Habitude créée")}
        headerTitle="Ajouter à un groupe ?"
        intro={`« ${title.trim() || "Ton habitude"} » est créée. Relie-la à un groupe existant ou crée-en un nouveau.`}
        hideUnassigned
        onAssign={handlePostGroupAssign}
        saveLoading={loading}
      />
    );
  }

  if (panel === "notifications") {
    return (
      <HabitNotificationPicker
        enabled={notifyEnabled}
        onEnabledChange={setNotifyEnabled}
        time={notifyTime}
        onTimeChange={setNotifyTime}
        days={notifyDays}
        onDaysChange={(days) => {
          setCustomDays(days);
          setFrequency("custom");
        }}
        message={`${emoji} ${title}`.trim()}
        onMessageChange={() => {}}
        habitName={title}
        onBack={() => setPanel("main")}
      />
    );
  }

  if (panel === "target") {
    return (
      <HabitTargetPicker
        habitName={title}
        accentColor={resolvedIconColor}
        trackingMode={trackingMode}
        onTrackingModeChange={setTrackingMode}
        targetValue={targetValue}
        onTargetValueChange={setTargetValue}
        unit={unit}
        onUnitChange={setUnit}
        incrementStep={incrementStep}
        onIncrementStepChange={setIncrementStep}
        onBack={() => setPanel("main")}
      />
    );
  }

  const canSubmit =
    Boolean(title.trim()) &&
    !loading &&
    (!groupRequired || (groupExplicitlySet && Boolean(blockId)));

  const MINUTE_UNITS = new Set(["minutes", "min"]);

  function handleTrackingModeChange(mode: HabitTrackingMode) {
    setTrackingMode(mode);
    if (mode === "boolean") {
      setTaskOnceSteps(1);
      setTaskInitialProgress(0);
    }
    if (mode === "duration" && !MINUTE_UNITS.has(unit) && unit !== "fois") {
      setUnit("minutes");
    }
    if (mode === "measurable" && (!unit || unit === "minutes")) {
      setUnit("L");
    }
  }

  return (
    <div className="create-habit-flow flex min-h-0 flex-1 flex-col">
      <header className="create-habit-flow__header">
        <button
          type="button"
          onClick={handleHeaderLeft}
          className="create-habit-flow__header-back"
          aria-label={headerLeftLabel}
        >
          {panel !== "main" || (embedded && onBack) ? (
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          )}
        </button>
        <h2>
          {isTask ? "Nouvelle tâche" : "Nouvelle habitude"}
        </h2>
        <span aria-hidden />
      </header>

      <CreateHabitFormMain
        title={title}
        onTitleChange={setTitle}
        emoji={emoji}
        iconColor={resolvedIconColor}
        onIconClick={() => setPanel("icon")}
        frequency={frequency}
        onFrequencyChange={setFrequency}
        customDays={customDays}
        onCustomDaysChange={(days) => {
          setCustomDays(days);
          setFrequency("custom");
        }}
        groupLabel={groupLabel}
        groupMuted={!blockId}
        hasGroups={timeBlocks.length > 0}
        onGroupClick={() => setPanel("group")}
        notifyEnabled={notifyEnabled}
        onNotifyEnabledChange={setNotifyEnabled}
        notifyTime={notifyTime}
        onNotifyTimeChange={setNotifyTime}
        colorTouched={colorTouched}
        onColorSelect={(hex) => {
          setColorTouched(true);
          setIconColor(hex);
        }}
        onColorMoreClick={() => setPanel("color")}
        trackingMode={trackingMode}
        onTrackingModeChange={handleTrackingModeChange}
        targetValue={targetValue}
        onTargetValueChange={setTargetValue}
        unit={unit}
        onUnitChange={setUnit}
        incrementStep={incrementStep}
        onIncrementStepChange={setIncrementStep}
        taskOnceSteps={taskOnceSteps}
        onTaskOnceStepsChange={setTaskOnceSteps}
        taskInitialProgress={taskInitialProgress}
        onTaskInitialProgressChange={setTaskInitialProgress}
        tip={tip}
        blockTimeRange={blockTimeRange}
        habitType={initialType}
        groupRequired={groupRequired}
        onSectionClick={isTask ? () => setPanel("section") : undefined}
        todoSectionTitle={taskSection?.title ?? "À faire"}
        todoSectionEmoji={taskSection?.emoji ?? "✅"}
      />

      <div className="create-habit-modal__footer create-habit-flow__footer">
        {err ? <p className="create-habit-flow__footer-error" role="alert">{err}</p> : null}
        <button
          type="button"
          onClick={handleCancel}
          className="create-habit-modal__cancel create-habit-flow__secondary"
        >
          Annuler
        </button>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => void submit()}
          className="create-habit-modal__submit create-habit-flow__primary"
        >
          {loading ? "Création…" : isTask ? "Créer la tâche" : "Créer l’habitude"}
        </button>
      </div>
    </div>
  );
}
