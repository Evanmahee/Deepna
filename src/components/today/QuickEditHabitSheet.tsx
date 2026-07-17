"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { CreateHabitFormMain } from "@/components/today/CreateHabitFormMain";
import { HabitColorPicker } from "@/components/today/HabitColorPicker";
import { HabitIconPicker } from "@/components/today/HabitIconPicker";
import { SelectTodoSectionSheetContent } from "@/components/today/SelectTodoSectionSheetContent";
import { findDurationTemplateMatch } from "@/lib/habit-templates";
import { getHabitTipForName } from "@/lib/habit-template-defaults";
import { resolveOnceHabit } from "@/lib/habit-measurable";
import {
  defaultFrequencyForHabitType,
  inferFrequencyFromDays,
  notificationDaysForFrequency,
  type HabitFrequency,
} from "@/lib/habit-frequency";
import { normalizeHabitColor } from "@/lib/habit-colors";
import { ensurePushSubscription } from "@/lib/push-client";
import { type NotificationDayId } from "@/lib/notification-days";
import {
  assignHabitToTodoSection,
  getHabitTodoSectionId,
  readTodoSectionGroup,
} from "@/lib/todo-section-groups";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { useFeedback } from "@/lib/use-feedback";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useMounted } from "@/lib/use-mounted";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import type { HabitRowData, HabitTrackingMode } from "@/types/today";

type Panel = "main" | "icon" | "color" | "section";

type QuickEditHabitSheetProps = {
  habit: HabitRowData | null;
  onClose: () => void;
  onSaved?: () => void;
};

function initialTaskOnceSteps(habit: HabitRowData): number {
  const once = resolveOnceHabit(habit, findDurationTemplateMatch(habit));
  if (habit.tracking_mode === "boolean" && once.unit === "fois") {
    return Math.max(1, once.target);
  }
  return 1;
}

export function QuickEditHabitSheet({
  habit,
  onClose,
  onSaved,
}: QuickEditHabitSheetProps) {
  const mounted = useMounted();
  if (!habit || !mounted) return null;
  return createPortal(
    <QuickEditHabitSheetForm
      key={habit.id}
      habit={habit}
      onClose={onClose}
      onSaved={onSaved}
    />,
    document.body,
  );
}

function QuickEditHabitSheetForm({
  habit,
  onClose,
  onSaved,
}: {
  habit: HabitRowData;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const { showToast } = useFeedback();
  const isTask = habit.habit_type === "neutral";
  const durationTemplate = useMemo(
    () => findDurationTemplateMatch(habit),
    [habit],
  );
  const onceConfig = useMemo(
    () => resolveOnceHabit(habit, durationTemplate),
    [habit, durationTemplate],
  );

  const [panel, setPanel] = useState<Panel>("main");
  const [title, setTitle] = useState(habit.name);
  const [emoji, setEmoji] = useState(habit.icon_emoji || "⭐");
  const [iconColor, setIconColor] = useState(() =>
    normalizeHabitColor(habit.icon_color),
  );
  const [colorTouched, setColorTouched] = useState(true);
  const [trackingMode, setTrackingMode] = useState<HabitTrackingMode>(
    habit.tracking_mode ?? onceConfig.trackingMode,
  );
  const [targetValue, setTargetValue] = useState(
    habit.target_value ?? onceConfig.target ?? 1,
  );
  const [unit, setUnit] = useState(habit.unit ?? onceConfig.unit ?? "fois");
  const [incrementStep, setIncrementStep] = useState(
    habit.increment_step ?? onceConfig.incrementStep ?? 1,
  );
  const [taskOnceSteps, setTaskOnceSteps] = useState(() =>
    initialTaskOnceSteps(habit),
  );
  const [frequency, setFrequency] = useState<HabitFrequency>(() =>
    defaultFrequencyForHabitType(habit.habit_type),
  );
  const [customDays, setCustomDays] = useState<NotificationDayId[]>([]);
  const [notifyEnabled, setNotifyEnabled] = useState(false);
  const [notifyTime, setNotifyTime] = useState("09:00");
  const [taskSectionId, setTaskSectionId] = useState(() =>
    getHabitTodoSectionId(habit.id),
  );
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  const taskSection = useMemo(
    () => readTodoSectionGroup(taskSectionId),
    [taskSectionId],
  );

  useHideBottomNav();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    void (async () => {
      try {
        const res = await fetch(`/api/notifications/habit/${habit.id}`, {
          signal: controller.signal,
        });
        if (!res.ok || cancelled) return;
        const n = (await res.json()) as {
          enabled?: boolean;
          scheduled_time?: string;
          days?: NotificationDayId[];
        };
        if (cancelled) return;
        setNotifyEnabled(n.enabled ?? false);
        setNotifyTime(n.scheduled_time ?? "09:00");
        const days = n.days ?? [];
        const inferred = inferFrequencyFromDays(days);
        setFrequency(inferred.frequency);
        setCustomDays(
          inferred.frequency === "custom" ? inferred.customDays : [],
        );
      } catch {
        // non bloquant
      } finally {
        if (!cancelled) setPrefsLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [habit.id]);

  const notifyDays = useMemo(
    () => notificationDaysForFrequency(frequency, customDays),
    [frequency, customDays],
  );

  const tip = getHabitTipForName(title);

  const MINUTE_UNITS = new Set(["minutes", "min"]);

  function handleTrackingModeChange(mode: HabitTrackingMode) {
    setTrackingMode(mode);
    if (mode === "boolean") {
      setTaskOnceSteps(1);
    }
    if (mode === "duration" && !MINUTE_UNITS.has(unit) && unit !== "fois") {
      setUnit("minutes");
    }
    if (mode === "measurable" && (!unit || unit === "minutes")) {
      setUnit("L");
    }
  }

  function handleOverlayClick() {
    if (panel !== "main") {
      setPanel("main");
      return;
    }
    onClose();
  }

  function handleHeaderLeft() {
    if (panel !== "main") {
      setPanel("main");
      return;
    }
    onClose();
  }

  async function submit() {
    setErr(null);
    const trimmed = title.trim();
    if (!trimmed) {
      triggerMotionHaptic("error");
      showToast("Choisis un nom", { type: "error" });
      return;
    }
    triggerMotionHaptic("medium");
    setLoading(true);
    try {
      if (notifyEnabled) {
        const pushOk = await ensurePushSubscription().catch(() => false);
        if (!pushOk) {
          throw new Error(
            "Autorise les notifications dans ton navigateur pour activer le rappel.",
          );
        }
      }

      const res = await fetch(`/api/habits/${habit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmed,
          icon_emoji: emoji.trim() || "⭐",
          icon_color: normalizeHabitColor(iconColor),
          tracking_mode: trackingMode,
          ...(trackingMode !== "duration" ? { duration_minutes: null } : {}),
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
              : {
                  target_value: 1,
                  unit: "fois",
                  increment_step: 1,
                }),
        }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(j.error ?? "Mise à jour impossible");

      const notifRes = await fetch(`/api/notifications/habit/${habit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: notifyEnabled,
          scheduled_time: notifyTime,
          days: notifyDays,
          message: `${emoji.trim() || "⭐"} ${trimmed}`,
        }),
      });
      const nj = (await notifRes.json()) as { error?: string };
      if (!notifRes.ok) throw new Error(nj.error ?? "Rappel impossible");

      if (isTask) {
        assignHabitToTodoSection(habit.id, taskSectionId);
      }

      showToast("Modifications enregistrées", { type: "success" });
      onSaved?.();
      onClose();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = Boolean(title.trim()) && !loading && prefsLoaded;

  let panelBody: ReactNode;

  if (panel === "icon") {
    panelBody = (
      <HabitIconPicker
        emoji={emoji}
        color={iconColor}
        name={title}
        onSelect={setEmoji}
        onBack={() => setPanel("main")}
      />
    );
  } else if (panel === "color") {
    panelBody = (
      <HabitColorPicker
        color={iconColor}
        emoji={emoji}
        name={title}
        onSelect={(hex) => {
          setColorTouched(true);
          setIconColor(hex);
        }}
        onBack={() => setPanel("main")}
      />
    );
  } else if (panel === "section" && isTask) {
    panelBody = (
      <SelectTodoSectionSheetContent
        initialSectionId={taskSectionId}
        onBack={() => setPanel("main")}
        onConfirmed={(section) => {
          setTaskSectionId(section.id);
        }}
      />
    );
  } else {
    panelBody = (
      <>
        <header className="grid shrink-0 grid-cols-[2.75rem_1fr_2.75rem] items-center px-4 pb-2 pt-3">
          <button
            type="button"
            onClick={handleHeaderLeft}
            className="glass-dark flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20 active:scale-95"
            aria-label="Fermer"
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
          <h2 className="truncate text-center text-lg font-semibold text-white">
            {isTask ? "Modifier la tâche" : "Modification rapide"}
          </h2>
          <span aria-hidden className="h-11 w-11" />
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <CreateHabitFormMain
            title={title}
            onTitleChange={setTitle}
            emoji={emoji}
            iconColor={iconColor}
            onIconClick={() => setPanel("icon")}
            frequency={frequency}
            onFrequencyChange={setFrequency}
            customDays={customDays}
            onCustomDaysChange={(days) => {
              setCustomDays(days);
              setFrequency("custom");
            }}
            groupLabel="Aucun"
            groupMuted
            hasGroups={false}
            onGroupClick={() => {}}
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
            tip={tip}
            habitType={habit.habit_type}
            groupRequired={false}
            onSectionClick={() => setPanel("section")}
            todoSectionTitle={taskSection?.title ?? "À faire"}
            todoSectionEmoji={taskSection?.emoji ?? "✅"}
            showPreview={false}
            hideTaskInitialProgress
          />
        </div>

        {err ? (
          <p className="px-4 pb-2 text-center text-sm text-rose-400">{err}</p>
        ) : null}

        <div className="shrink-0 space-y-2 border-t border-white/[0.06] px-4 pb-8 pt-3">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => void submit()}
            className="glass-primary w-full rounded-2xl py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            style={{
              background: canSubmit
                ? `linear-gradient(135deg, ${normalizeHabitColor(iconColor)} 0%, var(--primary-deep) 100%)`
                : undefined,
              boxShadow: canSubmit
                ? `0 10px 28px ${normalizeHabitColor(iconColor)}44`
                : undefined,
            }}
          >
            {loading ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-medium text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            Annuler
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="motion-sheet-host fixed inset-0 z-[230] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 z-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={handleOverlayClick}
      />
      <AppSheetBody expanded className="flex w-full flex-col overflow-hidden rounded-t-[32px]">
        <div className="flex min-h-0 flex-1 flex-col">{panelBody}</div>
      </AppSheetBody>
    </div>
  );
}
