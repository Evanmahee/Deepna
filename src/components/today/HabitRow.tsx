"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Timer } from "lucide-react";
import { EditHabitModal } from "@/components/today/EditHabitModal";
import { HabitActionSheet } from "@/components/today/HabitActionSheet";
import { QuickEditHabitSheet } from "@/components/today/QuickEditHabitSheet";
import { HabitContextMenu } from "@/components/today/HabitContextMenu";
import { HabitDetailSheet } from "@/components/today/HabitDetailSheet";
import { TodayHabitPlusButton } from "@/components/today/TodayHabitPlusButton";
import { HabitTimerOverlay } from "@/components/today/HabitTimerOverlay";
import { useToast } from "@/components/ui/ToastProvider";
import { useResolvedColorScheme } from "@/components/ThemeProvider";
import {
  formatIncrementToast,
  isMeasurableHabit,
  isOnceHabit,
  measurableProgressLabel,
  onceCardLabel,
  onceProgressLabel,
  resolveOnceHabit,
  shouldShowHabitTimer,
} from "@/lib/habit-measurable";
import { findDurationTemplateMatch } from "@/lib/habit-templates";
import { resolveVividHabitColor } from "@/lib/habit-colors";
import { celebrateHabitCompletion } from "@/lib/habit-confetti";
import { syncNativeWidgets } from "@/lib/widget-native-token";
import { confirmDestructiveAction } from "@/lib/confirm-destructive";

function bumpNativeWidgets() {
  syncNativeWidgets(80);
  // Second pass : WidgetKit rate-limite parfois le 1er reload.
  window.setTimeout(() => syncNativeWidgets(0), 600);
}
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import {
  authedFetch,
  formatApiError,
  toActionErrorMessage,
} from "@/lib/ensure-server-session";
import { clearHabitDayMarker, setHabitDayMarker } from "@/lib/habit-day-markers";
import { habitEmojiRingPastelStyle } from "@/lib/habit-color-utils";
import { TodayHabitGlassCardRow } from "@/components/ui/TodayHabitGlassCardRow";
import { useLongPress } from "@/lib/use-long-press";
import type { HabitRowData } from "@/types/today";

type HabitRowProps = {
  habit: HabitRowData;
  logDate: string;
  completedToday: boolean;
  currentValue?: number;
  streak?: number;
  accentColor?: string;
  dimmed?: boolean;
  onCompletedChange?: (completed: boolean) => void;
  onLogChange?: (value: number, completed: boolean) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  isDragOver?: boolean;
  /** Index dans la liste — WebGL limité aux 6 premières cartes visibles. */
  webGlPriority?: number;
};

const SWIPE_THRESHOLD = 72;

type LogAction =
  | "toggle"
  | "complete"
  | "fail"
  | "skip"
  | "increment"
  | "decrement"
  | "set_value"
  | "finish";

async function logAction(
  habitId: string,
  loggedOn: string,
  action: LogAction,
  value?: number,
) {
  const res = await authedFetch("/api/habits/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ habitId, loggedOn, action, value }),
  });
  const json = (await res.json()) as {
    completed?: boolean;
    value?: number;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(formatApiError(res, json.error, "Impossible d'enregistrer"));
  }
  return json;
}

export function HabitRow({
  habit,
  logDate,
  completedToday,
  currentValue = 0,
  accentColor: accentColorProp,
  dimmed = false,
  onCompletedChange,
  onLogChange,
  draggable = false,
  onDragStart,
  onDragOver,
  onDrop,
  isDragOver = false,
  webGlPriority,
}: HabitRowProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const showActionError = useCallback(
    (error: unknown, fallback = "Impossible d'enregistrer. Réessaie.") => {
      showToast(toActionErrorMessage(error, fallback), { type: "error" });
      triggerMotionHaptic("error");
    },
    [showToast],
  );

  const colorScheme = useResolvedColorScheme();
  const [pending, setPending] = useState(false);
  const [sweep, setSweep] = useState<"in" | "out" | null>(null);
  const [incrementFlash, setIncrementFlash] = useState(false);
  const [checkPop, setCheckPop] = useState(false);
  const [plusCompleteFlash, setPlusCompleteFlash] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [actionSheetOpen, setActionSheetOpen] = useState(false);
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const touchStartX = useRef(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const accentColor = accentColorProp ?? resolveVividHabitColor(habit.icon_color);
  const emojiRingStyle = useMemo(
    () => habitEmojiRingPastelStyle(accentColor, colorScheme),
    [accentColor, colorScheme],
  );
  const completed = completedToday;
  const durationTemplate = findDurationTemplateMatch(habit);
  const isMeasurable = isMeasurableHabit(habit);
  const isOnce = isOnceHabit(habit);
  const onceConfig = resolveOnceHabit(habit, durationTemplate);
  const opensDetailSheet = isMeasurable || isOnce;
  const target = onceConfig.target;
  const unit = onceConfig.unit;
  const incrementStep = onceConfig.incrementStep;

  useEffect(() => {
    if (!sweep) {
      return;
    }
    const t = window.setTimeout(() => setSweep(null), 520);
    return () => window.clearTimeout(t);
  }, [sweep]);

  useEffect(() => {
    if (!checkPop) return;
    const t = window.setTimeout(() => setCheckPop(false), 200);
    return () => window.clearTimeout(t);
  }, [checkPop]);

  useEffect(() => {
    if (!incrementFlash) return;
    const t = window.setTimeout(() => setIncrementFlash(false), 380);
    return () => window.clearTimeout(t);
  }, [incrementFlash]);

  useEffect(() => {
    if (!plusCompleteFlash) return;
    const t = window.setTimeout(() => setPlusCompleteFlash(false), 550);
    return () => window.clearTimeout(t);
  }, [plusCompleteFlash]);

  function triggerIncrementFlash() {
    setIncrementFlash(false);
    requestAnimationFrame(() => setIncrementFlash(true));
  }

  function triggerSweep(mode: "in" | "out") {
    setSweep(null);
    requestAnimationFrame(() => setSweep(mode));
  }

  const openEdit = useCallback(() => {
    setEditing(true);
  }, []);

  const { longPressProps, didLongPress, resetLongPress } = useLongPress({
    onLongPress: openEdit,
    delay: 500,
  });

  const applyLogResult = useCallback(
    (value: number, nextCompleted: boolean) => {
      if (nextCompleted) clearHabitDayMarker(habit.id, logDate);
      onLogChange?.(value, nextCompleted);
      onCompletedChange?.(nextCompleted);
    },
    [habit.id, logDate, onCompletedChange, onLogChange],
  );

  const fireConfettiIfCompleted = useCallback(
    (confirmed: boolean, wasCompleted: boolean) => {
      if (confirmed && !wasCompleted) {
        celebrateHabitCompletion({
          accentColor,
          anchor: rowRef.current,
        });
      }
    },
    [accentColor],
  );

  const toggle = useCallback(async () => {
    const prevC = completedToday;
    const prevV = currentValue;
    const nextC = !prevC;
    if (nextC && !prevC) {
      triggerSweep("in");
      setCheckPop(true);
    } else if (!nextC && prevC) {
      triggerSweep("out");
    }
    applyLogResult(
      isMeasurable || isOnce ? (nextC ? target : 0) : nextC ? 1 : 0,
      nextC,
    );
    if (nextC && !prevC) {
      fireConfettiIfCompleted(true, false);
    }
    setPending(true);
    try {
      const json = await logAction(habit.id, logDate, "toggle");
      const confirmed =
        typeof json.completed === "boolean" ? json.completed : nextC;
      const confirmedValue =
        typeof json.value === "number"
          ? json.value
          : isMeasurable || isOnce
            ? confirmed
              ? target
              : 0
            : confirmed
              ? 1
              : 0;
      applyLogResult(confirmedValue, confirmed);
      showToast(confirmed ? "Habitude cochée ✓" : "Habitude décochée");
      bumpNativeWidgets();
    } catch (e) {
      applyLogResult(prevV, prevC);
      setSweep(null);
      showActionError(e);
    } finally {
      setPending(false);
    }
  }, [
    applyLogResult,
    completedToday,
    currentValue,
    habit.id,
    logDate,
    isMeasurable,
    isOnce,
    showToast,
    showActionError,
    target,
    fireConfettiIfCompleted,
  ]);

  const increment = useCallback(async () => {
    const prevC = completedToday;
    const prevV = currentValue;
    const step = incrementStep;
    const optimistic = prevV + step;
    const optimisticDone = optimistic >= target;

    setCheckPop(true);
    if (optimisticDone && !prevC) {
      triggerSweep("in");
      setPlusCompleteFlash(true);
    } else {
      triggerIncrementFlash();
    }

    applyLogResult(optimistic, optimisticDone);
    triggerMotionHaptic("medium");
    if (optimisticDone && !prevC) {
      fireConfettiIfCompleted(true, false);
    }
    setPending(true);
    try {
      const json = await logAction(habit.id, logDate, "increment");
      const confirmedValue = typeof json.value === "number" ? json.value : optimistic;
      const confirmed =
        typeof json.completed === "boolean" ? json.completed : optimisticDone;
      applyLogResult(confirmedValue, confirmed);
      if (confirmed && !prevC) {
        showToast("Objectif atteint ✓", { type: "success" });
      } else {
        showToast(formatIncrementToast(step, unit));
      }
      bumpNativeWidgets();
    } catch (e) {
      applyLogResult(prevV, prevC);
      setSweep(null);
      setIncrementFlash(false);
      setPlusCompleteFlash(false);
      showActionError(e);
    } finally {
      setPending(false);
    }
  }, [
    applyLogResult,
    completedToday,
    currentValue,
    habit.id,
    incrementStep,
    logDate,
    showToast,
    showActionError,
    target,
    unit,
    fireConfettiIfCompleted,
  ]);

  const setQuantity = useCallback(
    async (value: number, done: boolean) => {
      const prevC = completedToday;
      const prevV = currentValue;
      applyLogResult(value, done);
      if (done && !prevC) {
        fireConfettiIfCompleted(true, false);
      } else if (done && prevC) {
        triggerMotionHaptic("success");
      }
      try {
        const json = await logAction(habit.id, logDate, "set_value", value);
        const confirmedValue = typeof json.value === "number" ? json.value : value;
        const confirmed =
          typeof json.completed === "boolean" ? json.completed : done;
        applyLogResult(confirmedValue, confirmed);
        if (confirmed && !prevC) {
          triggerSweep("in");
          setCheckPop(true);
          showToast("Objectif atteint ✓", { type: "success" });
        } else if (!confirmed && prevC) {
          triggerSweep("out");
        }
        bumpNativeWidgets();
      } catch (e) {
        applyLogResult(prevV, prevC);
        showActionError(e);
      }
    },
    [applyLogResult, completedToday, currentValue, habit.id, logDate, showToast, showActionError, fireConfettiIfCompleted],
  );

  const finishOnce = useCallback(
    async (value: number) => {
      const prevC = completedToday;
      const prevV = currentValue;
      applyLogResult(value, true);
      if (!prevC) {
        fireConfettiIfCompleted(true, false);
      } else {
        triggerMotionHaptic("success");
      }
      setPending(true);
      try {
        const json = await logAction(habit.id, logDate, "finish", value);
        const confirmedValue = typeof json.value === "number" ? json.value : value;
        const confirmed =
          typeof json.completed === "boolean" ? json.completed : true;
        applyLogResult(confirmedValue, confirmed);
        if (confirmed && !prevC) {
          triggerSweep("in");
          setCheckPop(true);
        }
        showToast("Habitude terminée ✓", { type: "success" });
        setDetailOpen(false);
        bumpNativeWidgets();
      } catch (e) {
        applyLogResult(prevV, prevC);
        showActionError(e);
      } finally {
        setPending(false);
      }
    },
    [applyLogResult, completedToday, currentValue, habit.id, logDate, showToast, showActionError, fireConfettiIfCompleted],
  );

  const skipDay = useCallback(async () => {
    const prevC = completedToday;
    const prevV = currentValue;
    applyLogResult(0, false);
    triggerMotionHaptic("light");
    try {
      const json = await logAction(habit.id, logDate, "skip");
      const confirmed =
        typeof json.completed === "boolean" ? json.completed : false;
      const confirmedValue = typeof json.value === "number" ? json.value : 0;
      applyLogResult(confirmedValue, confirmed);
      setHabitDayMarker(habit.id, logDate, "skipped");
      showToast("Journée sautée", { type: "warning" });
      setActionSheetOpen(false);
      bumpNativeWidgets();
    } catch (e) {
      applyLogResult(prevV, prevC);
      showActionError(e);
    }
  }, [applyLogResult, completedToday, currentValue, habit.id, logDate, showToast, showActionError]);

  const resetDay = useCallback(async () => {
    await setQuantity(0, false);
    showToast("Valeur réinitialisée", { type: "info" });
  }, [setQuantity, showToast]);

  const completeDay = useCallback(async () => {
    await setQuantity(target, true);
    showToast("Objectif atteint ✓", { type: "success" });
  }, [setQuantity, showToast, target]);

  const failDay = useCallback(async () => {
    const prevC = completedToday;
    const prevV = currentValue;
    applyLogResult(0, false);
    triggerMotionHaptic("warning");
    try {
      const json = await logAction(habit.id, logDate, "fail");
      const confirmedValue = typeof json.value === "number" ? json.value : 0;
      const confirmed =
        typeof json.completed === "boolean" ? json.completed : false;
      applyLogResult(confirmedValue, confirmed);
      setHabitDayMarker(habit.id, logDate, "failed");
      showToast("Progression annulée", { type: "warning" });
      setActionSheetOpen(false);
      bumpNativeWidgets();
    } catch (e) {
      applyLogResult(prevV, prevC);
      showActionError(e);
    }
  }, [applyLogResult, completedToday, currentValue, habit.id, logDate, showToast, showActionError]);

  async function duplicateHabit() {
    triggerMotionHaptic("medium");
    const res = await authedFetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: habit.name,
        icon_emoji: habit.icon_emoji,
        habit_type: habit.habit_type,
        description: habit.description,
        time_block_id: habit.time_block_id,
        duration_minutes: habit.duration_minutes,
        tracking_mode: habit.tracking_mode ?? "boolean",
        ...(habit.tracking_mode === "measurable" || habit.tracking_mode === "duration"
          ? {
              target_value: habit.target_value,
              unit: habit.unit,
              increment_step: habit.increment_step,
            }
          : {}),
      }),
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(formatApiError(res, j.error, "Duplication impossible"));
    }
    showToast("Habitude dupliquée", { type: "success" });
    router.refresh();
  }

  async function resetHistory() {
    triggerMotionHaptic("warning");
    const res = await authedFetch(`/api/habits/${habit.id}/history`, {
      method: "DELETE",
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(formatApiError(res, j.error, "Réinitialisation impossible"));
    }
    showToast("Historique réinitialisé", { type: "warning" });
    router.refresh();
  }

  async function archiveHabit() {
    setBusy(true);
    try {
      const res = await authedFetch(`/api/habits/${habit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: true }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(formatApiError(res, j.error, "Archivage impossible"));
      }
      showToast("Habitude archivée", { type: "warning" });
      router.refresh();
    } catch (e) {
      showActionError(e, "Archivage impossible");
    } finally {
      setBusy(false);
    }
  }

  async function deleteHabit() {
    if (!confirmDestructiveAction("supprimer", `« ${habit.name} »`)) return;
    triggerMotionHaptic("warning");
    setBusy(true);
    try {
      const res = await authedFetch(`/api/habits/${habit.id}`, { method: "DELETE" });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(formatApiError(res, j.error, "Suppression impossible"));
      }
      showToast("Habitude supprimée", { type: "warning" });
      router.refresh();
    } catch (e) {
      showActionError(e, "Suppression impossible");
    } finally {
      setBusy(false);
    }
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? 0;
    longPressProps.onTouchStart?.(e);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    const endX = e.changedTouches[0]?.clientX ?? 0;
    const deltaX = endX - touchStartX.current;
    if (deltaX < -SWIPE_THRESHOLD && !didLongPress()) {
      triggerMotionHaptic("light");
      setMenuOpen(true);
    }
    longPressProps.onTouchEnd?.(e);
  }

  async function ensureDurationModeSaved() {
    if (habit.tracking_mode === "duration" || !durationTemplate || busy) {
      return;
    }
    setBusy(true);
    try {
      const res = await authedFetch(`/api/habits/${habit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tracking_mode: "duration",
          target_value: target,
          unit,
          increment_step: incrementStep,
        }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        const j = (await res.json()) as { error?: string };
        showActionError(
          new Error(formatApiError(res, j.error, "Enregistrement impossible")),
        );
      }
    } catch (e) {
      showActionError(e, "Enregistrement impossible");
    } finally {
      setBusy(false);
    }
  }

  async function openDetailSheet() {
    if (pending || busy) return;
    if (isOnce) {
      await ensureDurationModeSaved();
    }
    setDetailOpen(true);
  }

  function handleBodyClick() {
    if (didLongPress()) {
      resetLongPress();
      return;
    }
    if (pending || busy) {
      return;
    }
    if (isOnce || isMeasurable) {
      void openDetailSheet();
    }
  }

  function handleOnceQuickComplete(e: React.MouseEvent) {
    e.stopPropagation();
    if (didLongPress()) {
      e.preventDefault();
      resetLongPress();
      return;
    }
    if (pending || busy) {
      return;
    }
    void toggle();
  }

  function handlePlusClick(e: React.MouseEvent) {
    e.stopPropagation();
    if (didLongPress()) {
      e.preventDefault();
      resetLongPress();
      return;
    }
    if (pending || busy) {
      return;
    }
    void increment();
  }

  const cardClassName = `${dimmed ? "opacity-55 saturate-[0.4]" : ""} ${busy ? "pointer-events-none opacity-40" : ""} ${isDragOver ? "ring-2 ring-primary" : ""}`.trim();

  const sweepOverlay = sweep ? (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-[1] bg-white/10 ${
        sweep === "in" ? "habit-complete-sweep" : "habit-uncheck-sweep"
      }`}
    />
  ) : incrementFlash ? (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] habit-increment-flash"
    />
  ) : null;

  const iconBlock = habit.icon_emoji || "•";

  const subtitleText = isMeasurable
    ? measurableProgressLabel(currentValue, target, unit)
    : isOnce
      ? onceConfig.simpleCheck
        ? "Chaque jour"
        : completed || currentValue > 0
          ? onceProgressLabel(currentValue, completed, onceConfig)
          : onceCardLabel(onceConfig)
      : "Chaque jour";

  const timerButton = shouldShowHabitTimer(habit, onceConfig) ? (
      <button
        type="button"
        data-no-long-press
        onClick={(e) => {
          e.stopPropagation();
          setTimerOpen(true);
        }}
        className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15"
        aria-label="Lancer le timer"
        data-habit-action
      >
        <Timer className="h-4 w-4" strokeWidth={2} />
      </button>
    ) : null;

  const actionButton = isMeasurable ? (
    <TodayHabitPlusButton
      disabled={pending}
      variant="plus"
      onClick={handlePlusClick}
      ariaLabel="Ajouter une portion"
    />
  ) : isOnce ? (
    onceConfig.simpleCheck ? (
      <TodayHabitPlusButton
        disabled={pending}
        variant={completed ? "check" : "plus"}
        completed={completed}
        onClick={handleOnceQuickComplete}
        ariaLabel={completed ? "Marquer non fait" : "Valider l'habitude"}
        ariaPressed={completed}
      />
    ) : (
      <TodayHabitPlusButton
        disabled={pending}
        variant={completed ? "check" : "plus"}
        completed={completed}
        onClick={handlePlusClick}
        ariaLabel={
          completed
            ? "Marquer non fait"
            : `Avancer (+1/${target})`
        }
        ariaPressed={completed}
      />
    )
  ) : null;

  return (
    <>
      {opensDetailSheet ? (
        <TodayHabitGlassCardRow
          ref={rowRef}
          accentColor={accentColor}
          liquidKind="habit"
          webGlPriority={webGlPriority}
          emoji={iconBlock}
          emojiStyle={emojiRingStyle}
          title={habit.name}
          subtitle={subtitleText}
          className={cardClassName}
          overlay={sweepOverlay}
          shellProps={{
            ...longPressProps,
            draggable,
            onDragStart,
            onDragOver,
            onDrop,
            onTouchStart: handleTouchStart,
            onTouchEnd: handleTouchEnd,
          }}
          bodyAriaLabel={`${habit.name}. Clic pour ouvrir le détail, appui long pour modifier.`}
          onBodyClick={handleBodyClick}
          trailing={
            <>
              {timerButton}
              {actionButton}
            </>
          }
        />
      ) : null}

      <HabitContextMenu
        habit={menuOpen ? habit : null}
        onClose={() => setMenuOpen(false)}
        onEdit={() => setEditing(true)}
        onArchive={() => archiveHabit()}
        onDelete={() => deleteHabit()}
      />

      <EditHabitModal
        habit={editing ? habit : null}
        onClose={() => setEditing(false)}
      />

      <HabitDetailSheet
        key={detailOpen ? habit.id : "closed"}
        habit={detailOpen ? habit : null}
        currentValue={currentValue}
        logDate={logDate}
        accentColor={accentColor}
        onClose={() => setDetailOpen(false)}
        onChange={setQuantity}
        onFinish={finishOnce}
        onSkip={skipDay}
        onReset={resetDay}
        onEdit={() => {
          setDetailOpen(false);
          setActionSheetOpen(false);
          setEditing(true);
        }}
        onOpenActions={() => {
          if (habit.habit_type === "neutral") {
            setQuickEditOpen(true);
          } else {
            setActionSheetOpen(true);
          }
        }}
      />

      <QuickEditHabitSheet
        habit={quickEditOpen && detailOpen ? habit : null}
        onClose={() => setQuickEditOpen(false)}
        onSaved={() => setQuickEditOpen(false)}
      />

      <HabitActionSheet
        habit={actionSheetOpen && detailOpen ? habit : null}
        logDate={logDate}
        completed={completed}
        onClose={() => {
          setActionSheetOpen(false);
          setDetailOpen(false);
        }}
        onBack={() => setActionSheetOpen(false)}
        onComplete={completeDay}
        onFail={failDay}
        onSkip={skipDay}
        onResetToday={resetDay}
        onEdit={() => {
          setActionSheetOpen(false);
          setDetailOpen(false);
          setEditing(true);
        }}
        onEditValue={() => setActionSheetOpen(false)}
        onAddNote={() => {
          setActionSheetOpen(false);
          setDetailOpen(false);
          setEditing(true);
        }}
        onInspect={() => {
          setActionSheetOpen(false);
          setDetailOpen(false);
          setEditing(true);
        }}
        onDuplicate={duplicateHabit}
        onResetHistory={resetHistory}
        onArchive={archiveHabit}
        onDelete={deleteHabit}
      />

      {timerOpen ? (
        <HabitTimerOverlay
          habitName={habit.name}
          defaultMinutes={habit.duration_minutes}
          onClose={() => setTimerOpen(false)}
          onComplete={() => {
            if (!completed && !pending) {
              if (isMeasurable) void increment();
              else void toggle();
            }
          }}
        />
      ) : null}
    </>
  );
}
