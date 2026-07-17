"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import {
  Check,
  ChevronRight,
  LineChart,
  Minus,
  MoreHorizontal,
  Plus,
  Settings,
  X,
} from "lucide-react";
import {
  formatMeasurableValue,
  formatQuickAddLabel,
  formatUnitLabel,
  isMeasurableHabit,
  isTargetReached,
  measurableRemaining,
  normalizeNumericField,
  resolveOnceHabit,
  roundMeasurableValue,
  type OnceHabitConfig,
} from "@/lib/habit-measurable";
import { findDurationTemplateMatch } from "@/lib/habit-templates";
import { getHabitTipForName } from "@/lib/habit-template-defaults";
import { resolveVividHabitColor } from "@/lib/habit-colors";
import { hexToRgb } from "@/lib/habit-color-utils";
import { celebrateHabitCompletion } from "@/lib/habit-confetti";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { isTimeBasedDetailHabit } from "@/lib/habit-duration-ui";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { useMounted } from "@/lib/use-mounted";
import { HabitDurationDetailBody } from "@/components/today/HabitDurationDetailBody";
import type { HabitRowData } from "@/types/today";

type HabitDetailSheetProps = {
  habit: HabitRowData | null;
  currentValue: number;
  logDate: string;
  accentColor?: string;
  onClose: () => void;
  onChange: (value: number, completed: boolean) => Promise<void>;
  onFinish?: (value: number) => Promise<void>;
  onSkip?: () => Promise<void>;
  onReset?: () => Promise<void>;
  onEdit?: () => void;
  onOpenActions?: () => void;
};

function formatObjectiveLabel(target: number, unit: string, simpleCheck: boolean): string {
  if (simpleCheck || unit === "fois" || !unit) {
    const n = formatMeasurableValue(target, "fois");
    return `${n} fois`;
  }
  return `${formatMeasurableValue(target, unit)} ${formatUnitLabel(unit)}`;
}

function formatProgressRatio(
  value: number,
  target: number,
  unit: string,
  simpleCheck: boolean,
): string {
  if (simpleCheck || unit === "fois" || !unit) {
    return `${formatMeasurableValue(value, "fois")} / ${formatMeasurableValue(target, "fois")} fois`;
  }
  const label = formatUnitLabel(unit);
  const plural = target > 1 && label !== "litre" ? "s" : "";
  return `${formatMeasurableValue(value, unit)} / ${formatMeasurableValue(target, unit)} ${label}${plural}`;
}

function habitColorTint(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveHabitTarget(habit: HabitRowData): number {
  const measurable = isMeasurableHabit(habit);
  const durationTemplate = findDurationTemplateMatch(habit);
  const once = resolveOnceHabit(habit, durationTemplate);
  return measurable
    ? normalizeNumericField(habit.target_value) ?? 1
    : once.target;
}

export function HabitDetailSheet(props: HabitDetailSheetProps) {
  const mounted = useMounted();
  if (!props.habit || !mounted) return null;
  return (
    <HabitDetailSheetForm
      key={`${props.habit.id}-${props.logDate}`}
      {...props}
      habit={props.habit}
    />
  );
}

function HabitDetailSheetForm({
  habit,
  currentValue,
  logDate,
  accentColor: accentColorProp,
  onClose,
  onChange,
  onFinish,
  onEdit,
  onOpenActions,
}: HabitDetailSheetProps & { habit: HabitRowData }) {
  const router = useRouter();
  const [value, setValue] = useState(currentValue);
  const [pending, setPending] = useState(false);
  const [valuePop, setValuePop] = useState(false);
  const [barShine, setBarShine] = useState(false);
  const [cardPulse, setCardPulse] = useState(false);
  const [animatedPct, setAnimatedPct] = useState(0);
  const [draftValue, setDraftValue] = useState(currentValue);
  const prevValueRef = useRef(currentValue);
  const prevPctRef = useRef(0);
  const wasCompletedRef = useRef(isTargetReached(currentValue, resolveHabitTarget(habit)));
  const progressCardRef = useRef<HTMLDivElement>(null);

  useHideBottomNav();

  const isMeasurable = isMeasurableHabit(habit);
  const durationTemplate = useMemo(
    () => findDurationTemplateMatch(habit),
    [habit],
  );
  const onceConfig: OnceHabitConfig = useMemo(
    () => resolveOnceHabit(habit, durationTemplate),
    [habit, durationTemplate],
  );
  const target = useMemo(
    () =>
      isMeasurable
        ? normalizeNumericField(habit.target_value) ?? 1
        : onceConfig.target,
    [habit.target_value, isMeasurable, onceConfig.target],
  );
  const unit = isMeasurable ? habit.unit ?? "" : onceConfig.unit;
  const step = isMeasurable
    ? normalizeNumericField(habit.increment_step) ?? 0.25
    : onceConfig.incrementStep;
  const simpleCheck = !isMeasurable && onceConfig.simpleCheck;
  const isTimeBased = isTimeBasedDetailHabit(habit, onceConfig);
  const displayValue = isTimeBased ? draftValue : value;
  const pct = useMemo(() => {
    if (target <= 0) return 0;
    const raw = (displayValue / target) * 100;
    return isTimeBased ? raw : Math.min(100, raw);
  }, [displayValue, target, isTimeBased]);
  const completed = isTargetReached(value, target);
  const remaining = measurableRemaining(value, target);
  const accentColor = accentColorProp ?? resolveVividHabitColor(habit.icon_color);
  const sheetAccentStyle = { "--habit-accent": accentColor } as React.CSSProperties;

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimatedPct(pct));
    });
    return () => cancelAnimationFrame(id);
  }, [pct]);

  useEffect(() => {
    if (pct > prevPctRef.current) {
      setBarShine(true);
      const t = window.setTimeout(() => setBarShine(false), 900);
      prevPctRef.current = pct;
      return () => window.clearTimeout(t);
    }
    prevPctRef.current = pct;
  }, [pct]);

  useEffect(() => {
    const watched = isTimeBased ? draftValue : value;
    if (watched === prevValueRef.current) return;
    prevValueRef.current = watched;
    setValuePop(false);
    requestAnimationFrame(() => setValuePop(true));
    const t = window.setTimeout(() => setValuePop(false), 420);
    return () => window.clearTimeout(t);
  }, [value, draftValue, isTimeBased]);

  const statusLabel = completed ? "Fait aujourd'hui" : "À faire aujourd'hui";
  const statusDotClass = completed ? "bg-emerald-400" : "bg-primary";
  const progressRatio = formatProgressRatio(value, target, unit, simpleCheck);
  const objectiveLabel = formatObjectiveLabel(target, unit, simpleCheck);
  const tip = getHabitTipForName(habit.name);
  const isTask = habit.habit_type === "neutral";

  function celebrateCompletion(done: boolean) {
    if (!done || wasCompletedRef.current) return;
    wasCompletedRef.current = true;
    setCardPulse(true);
    window.setTimeout(() => setCardPulse(false), 550);

    celebrateHabitCompletion({
      accentColor,
      anchor: progressCardRef.current,
    });
  }

  async function apply(next: number, options?: { skipCelebrate?: boolean }) {
    const rounded = roundMeasurableValue(
      Math.max(
        0,
        isTimeBased || isMeasurable ? next : Math.min(target, next),
      ),
      unit,
    );
    const done = isTargetReached(rounded, target);
    const wasAlreadyCompleted = wasCompletedRef.current;
    if (!done) {
      wasCompletedRef.current = false;
    }
    setValue(rounded);
    if (done && !wasAlreadyCompleted && !options?.skipCelebrate) {
      celebrateCompletion(true);
    }
    setPending(true);
    try {
      await onChange(rounded, done);
    } finally {
      setPending(false);
    }
  }

  async function completeToTarget() {
    if (pending || completed) return;
    if (isMeasurable || onceConfig.trackingMode === "boolean") {
      await apply(target);
      return;
    }
    if (onFinish) {
      const finalValue = roundMeasurableValue(
        simpleCheck ? target : Math.max(value, target),
        unit,
      );
      setValue(finalValue);
      setPending(true);
      try {
        await onFinish(finalValue);
      } finally {
        setPending(false);
      }
    } else {
      await apply(target);
    }
  }

  async function saveDurationDraft(next: number) {
    const rounded = roundMeasurableValue(Math.max(0, next), unit);
    const wasAlreadyCompleted = wasCompletedRef.current;
    const willCelebrate = isTargetReached(rounded, target) && !wasAlreadyCompleted;
    setDraftValue(rounded);
    if (willCelebrate) {
      celebrateCompletion(true);
    } else {
      triggerMotionHaptic("light");
    }
    await apply(rounded, { skipCelebrate: willCelebrate });
  }

  async function finishDurationTarget() {
    const wasAlreadyCompleted = wasCompletedRef.current;
    setDraftValue(target);
    if (!wasAlreadyCompleted) {
      celebrateCompletion(true);
    } else {
      triggerMotionHaptic("success");
    }
    await apply(target, { skipCelebrate: true });
  }

  const primaryLabel = completed
    ? "Déjà fait aujourd'hui"
    : simpleCheck
      ? "Marquer comme fait"
      : formatQuickAddLabel(remaining, unit, { simpleCheck });

  const primarySubtext = completed
    ? "Tu as validé cette habitude pour aujourd'hui"
    : simpleCheck
      ? "Valider cette habitude pour aujourd'hui"
      : `Ajouter ${formatMeasurableValue(remaining, unit)} ${formatUnitLabel(unit)}`;

  return createPortal(
    <div className="habit-detail-sheet-portal motion-sheet-host fixed inset-0 z-[220] flex flex-col" data-motion-phase="enter">
      <button
        type="button"
        className="min-h-0 flex-1 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />

      <AppSheetBody
        scrollable
        className="habit-detail-sheet relative z-10 mx-auto w-full max-w-lg shrink-0 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5 [-webkit-overflow-scrolling:touch]"
        style={sheetAccentStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby="habit-detail-title"
      >
        <span className="habit-detail-accent-line" aria-hidden />
        <div className="habit-detail-grabber" aria-hidden />

        {/* Toolbar */}
        <div className="flex items-center justify-between pt-3">
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/8 text-white/70 transition-colors hover:bg-white/12 hover:text-white"
              aria-label="Statistiques"
              onClick={() => {
                onClose();
                router.push("/stats");
              }}
            >
              <LineChart className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/8 text-white/70 transition-colors hover:bg-white/12 hover:text-white"
              aria-label="Modifier l'habitude"
              onClick={() => onEdit?.()}
            >
              <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Identité */}
        <div className="mt-3 flex items-start gap-3">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-[1.75rem] leading-none"
            aria-hidden
          >
            <HabitEmojiDisplay emoji={habit.icon_emoji || "⭐"} size={28} />
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <h2
              id="habit-detail-title"
              className="truncate text-xl font-bold tracking-tight text-white"
            >
              {habit.name}
            </h2>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-neutral-400">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDotClass}`}
                aria-hidden
              />
              {statusLabel}
            </p>
          </div>
        </div>

        {isTimeBased ? (
          <HabitDurationDetailBody
            habit={habit}
            currentValue={value}
            draftValue={draftValue}
            target={target}
            unit={unit}
            step={step}
            accentColor={accentColor}
            pending={pending}
            completed={completed}
            animatedPct={animatedPct}
            barShine={barShine}
            valuePop={valuePop}
            cardPulse={cardPulse}
            progressCardRef={progressCardRef}
            habitColorTint={habitColorTint}
            tip={tip}
            onDraftChange={setDraftValue}
            onSave={saveDurationDraft}
            onFinishTarget={finishDurationTarget}
            onEdit={onEdit}
          />
        ) : (
          <>
        {/* Progrès */}
        <div
          ref={progressCardRef}
          className={[
            "habit-detail-progress-card mt-5 rounded-2xl border p-4",
            cardPulse ? "habit-detail-progress-card--pulse" : "",
          ].join(" ")}
          style={{
            background: `linear-gradient(145deg, ${habitColorTint(accentColor, completed ? 0.2 : 0.11)} 0%, ${habitColorTint(accentColor, completed ? 0.09 : 0.04)} 55%, rgba(255,255,255,0.02) 100%)`,
            borderColor: habitColorTint(accentColor, completed ? 0.42 : 0.14),
            boxShadow: completed
              ? `0 0 28px ${habitColorTint(accentColor, 0.22)}`
              : undefined,
          }}
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold" style={{ color: accentColor }}>
              Ton progrès aujourd&apos;hui
            </span>
            <span
              className={`text-sm font-bold tabular-nums text-white transition-transform duration-300 ${valuePop ? "scale-110" : ""}`}
            >
              {Math.round(animatedPct)}%
            </span>
          </div>
          <div
            className="habit-detail-progress-bar my-3"
            role="progressbar"
            aria-valuenow={Math.round(pct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progression du jour"
          >
            <div
              className={[
                "habit-detail-progress-bar-fill",
                barShine ? "habit-detail-progress-bar-fill--shine" : "",
                animatedPct > 0 ? "habit-detail-progress-bar-fill--active" : "",
              ].join(" ")}
              style={{
                width: `${Math.max(animatedPct, 0)}%`,
                backgroundColor: accentColor,
                boxShadow:
                  animatedPct > 0
                    ? `0 0 12px ${habitColorTint(accentColor, 0.45)}`
                    : undefined,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span className="tabular-nums">{progressRatio}</span>
            <span>🎯 Objectif : {objectiveLabel}</span>
          </div>
        </div>

        {/* Mesurable : ajustements rapides */}
        {isMeasurable && !completed ? (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={pending || value <= 0}
              onClick={() => void apply(value - step)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white disabled:opacity-40"
            >
              <Minus className="h-4 w-4" strokeWidth={2} />
              −{formatMeasurableValue(step, unit)}
            </button>
            <button
              type="button"
              disabled={pending || value >= target}
              onClick={() => void apply(value + step)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-black disabled:opacity-40"
              style={{ backgroundColor: accentColor }}
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              +{formatMeasurableValue(step, unit)}
            </button>
          </div>
        ) : null}

        {/* Actions principales */}
        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            disabled={pending || completed}
            onClick={() => void completeToTarget()}
            className="flex w-full items-center gap-3 rounded-2xl border border-white/10 p-4 text-left transition-opacity disabled:opacity-60"
            style={{
              background: `linear-gradient(135deg, color-mix(in srgb, ${accentColor} 18%, transparent), color-mix(in srgb, ${accentColor} 32%, transparent))`,
            }}
          >
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white"
              aria-hidden
            >
              <Check className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold text-white">
                {primaryLabel}
              </span>
              <span className="mt-0.5 block text-xs text-white/55">
                {primarySubtext}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-white/40" strokeWidth={2} />
          </button>

          <button
            type="button"
            disabled={pending}
            onClick={() => onOpenActions?.()}
            className="flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.05] p-4 text-left transition-colors hover:bg-white/[0.08]"
          >
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80"
              aria-hidden
            >
              <MoreHorizontal className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold text-white">
                Autres actions
              </span>
              <span className="mt-0.5 block text-xs text-neutral-500">
                {isTask
                  ? "Modifier le nom, la section, l'objectif…"
                  : "Reporter, dupliquer ou plus d'options"}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-neutral-600" strokeWidth={2} />
          </button>
        </div>

        {/* Conseil */}
        {tip ? (
          <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3.5">
            <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold" style={{ color: accentColor }}>
              <span aria-hidden>✨</span>
              Petit conseil
            </p>
            <p className="text-sm leading-relaxed text-neutral-400">{tip}</p>
          </div>
        ) : null}

        {pending && !isTimeBased ? (
          <p className="mt-3 text-center text-xs text-neutral-600">Enregistrement…</p>
        ) : null}

        <p className="sr-only">{logDate}</p>
          </>
        )}
      </AppSheetBody>
    </div>,
    document.body,
  );
}
