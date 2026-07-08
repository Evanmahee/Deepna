"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  FolderOpen,
  Gauge,
  Pencil,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import { HabitCardPreview } from "@/components/today/HabitCardPreview";
import { IosSwitch } from "@/components/today/HabitFormUi";
import { formatSuggestionTimeRange } from "@/lib/time-block-suggestions";
import {
  frequencyLabel,
  frequencyOptionsForHabitType,
  type HabitFrequency,
} from "@/lib/habit-frequency";
import { HabitTargetFields } from "@/components/today/HabitTargetFields";
import { TaskOnceStepsEditor } from "@/components/today/TaskOnceStepsEditor";
import { normalizeHabitColor, HABIT_BENTO_COLOR_SWATCHES } from "@/lib/habit-colors";
import { habitCardGradientStyle } from "@/lib/habit-color-utils";
import {
  NOTIFICATION_DAYS,
  type NotificationDayId,
} from "@/lib/notification-days";
import { formatNotifyTime } from "@/lib/habit-emojis";
import type { HabitTrackingMode } from "@/types/today";

const TITLE_MAX = 40;

const MINUTE_UNITS = new Set(["minutes", "min"]);

const FREQUENCY_META: Record<
  HabitFrequency,
  { emoji: string; activeClass: string }
> = {
  daily: {
    emoji: "☀️",
    activeClass: "border-sky-400/45 bg-sky-500/15 text-sky-100",
  },
  weekdays: {
    emoji: "💼",
    activeClass: "border-violet-400/45 bg-violet-500/15 text-violet-100",
  },
  custom: {
    emoji: "✏️",
    activeClass: "border-amber-400/45 bg-amber-500/15 text-amber-100",
  },
};

const TRACKING_MODE_OPTIONS = [
  {
    id: "boolean" as const,
    label: "Simple",
    hint: "Cocher",
    icon: CheckCircle2,
    activeClass: "border-emerald-400/50 bg-emerald-500/20 text-emerald-100",
    idleClass: "border-emerald-400/30 bg-emerald-500/10 text-emerald-200/90",
    iconClass: "bg-emerald-500/25 text-emerald-300",
  },
  {
    id: "measurable" as const,
    label: "Mesurable",
    hint: "Quantité",
    icon: Gauge,
    activeClass: "border-sky-400/50 bg-sky-500/20 text-sky-100",
    idleClass: "border-sky-400/30 bg-sky-500/10 text-sky-200/90",
    iconClass: "bg-sky-500/25 text-sky-300",
  },
  {
    id: "duration" as const,
    label: "Durée",
    hint: "Timer",
    icon: Timer,
    activeClass: "border-amber-400/50 bg-amber-500/20 text-amber-100",
    idleClass: "border-amber-400/30 bg-amber-500/10 text-amber-200/90",
    iconClass: "bg-amber-500/25 text-amber-300",
  },
] as const;

function ColoredIconBox({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${className}`}
    >
      {children}
    </span>
  );
}

function CreateSection({
  title,
  icon,
  iconClassName,
  children,
  className = "",
}: {
  title: string;
  icon: ReactNode;
  iconClassName: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`mb-5 ${className}`.trim()}>
      <h3 className="mb-2.5 flex items-center gap-2 px-0.5">
        <ColoredIconBox className={iconClassName}>{icon}</ColoredIconBox>
        <span className="text-sm font-semibold text-white">{title}</span>
      </h3>
      {children}
    </section>
  );
}

function TrackingModeFormSection({
  trackingMode,
  onSelect,
}: {
  trackingMode: HabitTrackingMode;
  onSelect: (mode: HabitTrackingMode) => void;
}) {
  return (
    <div className="glass-dark-subtle overflow-hidden rounded-2xl p-3">
      <div className="grid grid-cols-3 gap-2">
        {TRACKING_MODE_OPTIONS.map((mode) => {
          const selected = trackingMode === mode.id;
          const Icon = mode.icon;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSelect(mode.id)}
              className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-center transition-all active:scale-[0.98] ${
                selected ? mode.activeClass : mode.idleClass
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  selected ? "bg-white/15" : mode.iconClass
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.2} aria-hidden />
              </span>
              <span className="text-[13px] font-semibold leading-tight">{mode.label}</span>
              <span className="text-[10px] font-medium opacity-80">{mode.hint}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type CreateHabitFormMainProps = {
  title: string;
  onTitleChange: (v: string) => void;
  emoji: string;
  iconColor: string;
  onIconClick: () => void;
  frequency: HabitFrequency;
  onFrequencyChange: (f: HabitFrequency) => void;
  customDays: NotificationDayId[];
  onCustomDaysChange: (days: NotificationDayId[]) => void;
  groupLabel: string;
  groupMuted: boolean;
  hasGroups: boolean;
  onGroupClick: () => void;
  notifyEnabled: boolean;
  onNotifyEnabledChange: (v: boolean) => void;
  notifyTime: string;
  onNotifyTimeChange: (v: string) => void;
  colorTouched: boolean;
  onColorSelect: (hex: string) => void;
  onColorMoreClick: () => void;
  trackingMode: HabitTrackingMode;
  onTrackingModeChange?: (mode: HabitTrackingMode) => void;
  targetValue: number;
  onTargetValueChange?: (value: number) => void;
  unit: string;
  onUnitChange?: (unit: string) => void;
  incrementStep?: number;
  onIncrementStepChange?: (step: number) => void;
  /** Nombre de validations pour tâche « cocher » (1 = tout ou rien). */
  taskOnceSteps?: number;
  onTaskOnceStepsChange?: (steps: number) => void;
  taskInitialProgress?: number;
  onTaskInitialProgressChange?: (progress: number) => void;
  tip: string | null;
  blockTimeRange?: string | null;
  habitType?: "good" | "bad" | "neutral";
  groupRequired?: boolean;
  onSectionClick?: () => void;
  todoSectionTitle?: string;
  todoSectionEmoji?: string;
  showPreview?: boolean;
  hideTaskInitialProgress?: boolean;
};

function BentoField({
  label,
  optional,
  icon,
  iconClassName,
  children,
  className = "",
  onClick,
  style,
  onAnimationEnd,
}: {
  label: string;
  optional?: boolean;
  icon?: ReactNode;
  iconClassName?: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  style?: CSSProperties;
  onAnimationEnd?: () => void;
}) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      onAnimationEnd={onAnimationEnd}
      style={style}
      className={`glass-dark-subtle flex min-h-[5.5rem] w-full flex-col rounded-2xl p-3 text-left transition-colors ${
        onClick ? "hover:bg-white/[0.06] active:scale-[0.99]" : ""
      } ${className}`}
    >
      <div className="mb-2 flex items-center gap-2">
        {icon && iconClassName ? (
          <ColoredIconBox className={iconClassName}>{icon}</ColoredIconBox>
        ) : null}
        <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
          {label}
          {optional ? (
            <span className="font-normal normal-case tracking-normal text-neutral-600">
              {" "}
              · optionnel
            </span>
          ) : null}
        </p>
      </div>
      <div className="mt-auto">{children}</div>
    </Comp>
  );
}

function buildPreviewSubtitle(options: {
  frequency: HabitFrequency;
  blockTimeRange: string | null;
  notifyEnabled: boolean;
  notifyTime: string;
}): string {
  const parts: string[] = [frequencyLabel(options.frequency)];
  if (options.blockTimeRange) {
    parts.push(options.blockTimeRange.replace(" – ", " - "));
  }
  if (options.notifyEnabled) {
    parts.push(`Rappel à ${formatNotifyTime(options.notifyTime)}`);
  }
  return parts.join(" • ");
}

export function CreateHabitFormMain({
  title,
  onTitleChange,
  emoji,
  iconColor,
  onIconClick,
  frequency,
  onFrequencyChange,
  customDays,
  onCustomDaysChange,
  groupLabel,
  groupMuted,
  hasGroups,
  onGroupClick,
  notifyEnabled,
  onNotifyEnabledChange,
  notifyTime,
  onNotifyTimeChange,
  colorTouched,
  onColorSelect,
  onColorMoreClick,
  trackingMode,
  onTrackingModeChange,
  targetValue,
  onTargetValueChange,
  unit,
  onUnitChange,
  incrementStep = 0.25,
  onIncrementStepChange,
  tip,
  blockTimeRange,
  habitType = "good",
  groupRequired = false,
  onSectionClick,
  todoSectionTitle = "À faire",
  todoSectionEmoji = "✅",
  taskOnceSteps = 1,
  onTaskOnceStepsChange,
  taskInitialProgress = 0,
  onTaskInitialProgressChange,
  showPreview = true,
  hideTaskInitialProgress = false,
}: CreateHabitFormMainProps) {
  const isTask = habitType === "neutral";
  const [sectionPulse, setSectionPulse] = useState(false);

  useEffect(() => {
    if (!isTask) return;
    const onPref = () => {
      setSectionPulse(false);
      window.requestAnimationFrame(() => setSectionPulse(true));
    };
    window.addEventListener("deepna-todo-section-pref", onPref);
    window.addEventListener("deepna-todo-sections-pref", onPref);
    return () => {
      window.removeEventListener("deepna-todo-section-pref", onPref);
      window.removeEventListener("deepna-todo-sections-pref", onPref);
    };
  }, [isTask]);

  useEffect(() => {
    if (!isTask) return;
    setSectionPulse(false);
    window.requestAnimationFrame(() => setSectionPulse(true));
  }, [isTask, todoSectionTitle, todoSectionEmoji]);

  const frequencyOptions = frequencyOptionsForHabitType(habitType);
  const color = normalizeHabitColor(iconColor);
  const gradient = habitCardGradientStyle(color);
  const accentTintStyle = {
    boxShadow: `0 0 0 1px ${color}40, 0 8px 32px ${color}18`,
    background: `linear-gradient(145deg, ${color}22 0%, rgba(255,255,255,0.03) 55%)`,
  } as const;

  const previewSubtitle = buildPreviewSubtitle({
    frequency,
    blockTimeRange: groupMuted ? null : blockTimeRange ?? null,
    notifyEnabled,
    notifyTime,
  });

  const slotLabel = groupMuted
    ? hasGroups
      ? groupRequired
        ? "Lier à un groupe (obligatoire)"
        : "Ajouter à un groupe…"
      : groupRequired
        ? "Créer un groupe (obligatoire)"
        : "Créer un groupe…"
    : blockTimeRange
      ? `${groupLabel} · ${blockTimeRange.replace(" – ", " - ")}`
      : groupLabel;

  const groupBentoStyle: CSSProperties | undefined = groupRequired
    ? groupMuted
      ? {
          boxShadow: "inset 0 0 0 1px rgba(251, 191, 36, 0.35)",
          background:
            "linear-gradient(145deg, rgba(245, 158, 11, 0.14) 0%, rgba(255,255,255,0.03) 70%)",
          border: "1px dashed rgba(251, 191, 36, 0.4)",
        }
      : {
          boxShadow: "inset 0 0 0 1px rgba(52, 211, 153, 0.28)",
          background:
            "linear-gradient(145deg, rgba(52, 211, 153, 0.12) 0%, rgba(255,255,255,0.03) 70%)",
        }
    : !groupMuted
      ? {
          boxShadow: "inset 0 0 0 1px rgba(52, 211, 153, 0.22)",
          background:
            "linear-gradient(145deg, rgba(52, 211, 153, 0.1) 0%, rgba(255,255,255,0.03) 70%)",
        }
      : undefined;

  function toggleCustomDay(id: NotificationDayId) {
    if (customDays.includes(id)) {
      onCustomDaysChange(customDays.filter((d) => d !== id));
    } else {
      onCustomDaysChange([...customDays, id]);
    }
  }

  function selectTrackingMode(mode: HabitTrackingMode) {
    onTrackingModeChange?.(mode);
    if (mode === "duration" && !MINUTE_UNITS.has(unit) && unit !== "fois") {
      onUnitChange?.("minutes");
    }
    if (mode === "measurable" && (!unit || unit === "minutes")) {
      onUnitChange?.("L");
    }
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
      {/* Identité */}
      <div className="mb-5 flex gap-3 pt-1">
        <button
          type="button"
          onClick={onIconClick}
          className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full text-3xl shadow-lg transition-transform active:scale-95"
          style={{
            ...gradient,
            boxShadow: `${String(gradient.boxShadow ?? "")}, 0 0 0 2px ${color}55`,
          }}
          aria-label="Changer l'icône"
        >
          <span aria-hidden>{emoji || "⭐"}</span>
          <span
            className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 text-white"
            style={{ background: `linear-gradient(135deg, ${color} 0%, #1a1d24 120%)` }}
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
        </button>
        <div
          className="min-w-0 flex-1 rounded-2xl px-3.5 py-3 backdrop-blur-sm"
          style={accentTintStyle}
        >
          <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            {isTask ? "Nom de la tâche" : "Nom de l'habitude"}
          </label>
          <input
            value={title}
            onChange={(e) => onTitleChange(e.target.value.slice(0, TITLE_MAX))}
            placeholder={
              isTask
                ? "Ex. : Déclarer ses impôts, Courses, RDV médecin…"
                : "Ex. : Lire 20 pages, Méditer, Boire 2L d'eau…"
            }
            maxLength={TITLE_MAX}
            className="w-full bg-transparent text-base font-semibold text-white placeholder:text-neutral-500 focus:outline-none"
          />
          <p className="mt-1.5 text-right text-[10px] tabular-nums text-neutral-500">
            {title.length}/{TITLE_MAX}
          </p>
        </div>
      </div>

      {/* Fréquence */}
      <CreateSection
        title="Fréquence"
        icon={<CalendarDays className="h-4 w-4 text-violet-300" strokeWidth={2.2} />}
        iconClassName="bg-violet-500/20"
      >
        <p className="mb-2.5 px-0.5 text-xs leading-relaxed text-neutral-500">
          {isTask
            ? "Les tâches sont souvent ponctuelles — choisis un jour ou laisse vide."
            : "À quelle fréquence veux-tu la faire ?"}
        </p>
        <div className="flex gap-2">
          {frequencyOptions.map((opt) => {
            const selected = frequency === opt.id;
            const meta = FREQUENCY_META[opt.id];
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onFrequencyChange(opt.id)}
                className={[
                  "flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-3 text-[11px] font-semibold leading-tight transition-all active:scale-[0.98]",
                  selected
                    ? meta.activeClass
                    : "border-white/10 bg-white/[0.04] text-neutral-400 hover:bg-white/[0.08]",
                ].join(" ")}
              >
                <span className="text-base leading-none" aria-hidden>
                  {meta.emoji}
                </span>
                <span className="flex items-center gap-0.5">
                  {selected ? (
                    <Check className="h-3 w-3 shrink-0" strokeWidth={2.5} aria-hidden />
                  ) : null}
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
        {frequency === "custom" ? (
          <div className="mt-3 flex justify-center gap-1.5">
            {NOTIFICATION_DAYS.map((day) => {
              const active = customDays.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleCustomDay(day.id)}
                  className={[
                    "flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold transition-all active:scale-95",
                    active
                      ? "text-white ring-2 ring-white/30"
                      : "bg-white/[0.05] text-neutral-500 hover:bg-white/10",
                  ].join(" ")}
                  style={
                    active
                      ? {
                          backgroundColor: `${color}55`,
                          boxShadow: `0 0 0 1px ${color}88`,
                        }
                      : undefined
                  }
                >
                  {day.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </CreateSection>

      {/* Options rapides */}
      <CreateSection
        title="Organisation"
        icon={<FolderOpen className="h-4 w-4 text-emerald-300" strokeWidth={2.2} />}
        iconClassName="bg-emerald-500/20"
      >
        <div className="grid grid-cols-2 gap-2">
          {isTask ? (
            <BentoField
              label="Section"
              icon={<CheckSquare className="h-4 w-4 text-sky-300" strokeWidth={2.2} />}
              iconClassName="bg-sky-500/20"
              onClick={onSectionClick}
              className={sectionPulse ? "todo-section-preview-card--flash" : ""}
              onAnimationEnd={sectionPulse ? () => setSectionPulse(false) : undefined}
              style={{
                boxShadow: "inset 0 0 0 1px rgba(56, 189, 248, 0.28)",
                background:
                  "linear-gradient(145deg, rgba(56, 189, 248, 0.12) 0%, rgba(255, 255, 255, 0.03) 70%)",
              }}
            >
              <div className="flex w-full flex-col gap-1">
                <div className="flex w-full items-center justify-between gap-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      key={todoSectionEmoji}
                      className={`text-lg leading-none ${
                        sectionPulse ? "todo-section-preview-emoji--pop" : ""
                      }`}
                      aria-hidden
                    >
                      {todoSectionEmoji}
                    </span>
                    <span
                      key={todoSectionTitle}
                      className={`truncate text-sm font-semibold text-sky-100 ${
                        sectionPulse ? "todo-section-preview-title--pop" : ""
                      }`}
                    >
                      {todoSectionTitle}
                    </span>
                  </div>
                  <ChevronDown className="h-4 w-4 shrink-0 -rotate-90 text-neutral-500" strokeWidth={2} />
                </div>
                <span className="text-[11px] leading-snug text-neutral-500">
                  Appuyer pour choisir ou créer une section
                </span>
              </div>
            </BentoField>
          ) : (
            <BentoField
              label="Groupe"
              optional={!groupRequired}
              icon={
                <FolderOpen
                  className={`h-4 w-4 ${groupRequired && groupMuted ? "text-amber-300" : "text-emerald-300"}`}
                  strokeWidth={2.2}
                />
              }
              iconClassName={
                groupRequired && groupMuted ? "bg-amber-500/25" : "bg-emerald-500/20"
              }
              onClick={onGroupClick}
              style={groupBentoStyle}
              className={groupRequired && groupMuted ? "border-0" : ""}
            >
              <div className="flex w-full flex-col gap-1">
                <div className="flex w-full items-center justify-between gap-1">
                  <span
                    className={`truncate text-sm font-semibold ${
                      groupRequired && groupMuted
                        ? "text-amber-200"
                        : groupMuted
                          ? "text-neutral-500"
                          : "text-emerald-100"
                    }`}
                  >
                    {slotLabel}
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0 -rotate-90 text-neutral-500" strokeWidth={2} />
                </div>
                <span className="text-[11px] leading-snug text-neutral-500">
                  {groupRequired && !groupMuted
                    ? blockTimeRange ?? "Appuyer pour changer de groupe"
                    : hasGroups
                      ? "Matin, soir, travail… ou crée un nouveau créneau"
                      : "Matin, soir, travail… crée un créneau en un clic"}
                </span>
              </div>
            </BentoField>
          )}

          <BentoField
            label="Rappel"
            optional
            icon={<Bell className="h-4 w-4 text-rose-300" strokeWidth={2.2} />}
            iconClassName="bg-rose-500/20"
            style={
              notifyEnabled
                ? {
                    boxShadow: `inset 0 0 0 1px rgba(251, 113, 133, 0.25)`,
                    background:
                      "linear-gradient(145deg, rgba(251, 113, 133, 0.12) 0%, rgba(255,255,255,0.03) 70%)",
                  }
                : undefined
            }
          >
            <div className="flex items-center justify-between gap-2">
              <IosSwitch
                checked={notifyEnabled}
                onChange={onNotifyEnabledChange}
                ariaLabel="Activer le rappel"
              />
              {notifyEnabled ? (
                <input
                  type="time"
                  value={notifyTime}
                  onChange={(e) => onNotifyTimeChange(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-rose-300/25 bg-rose-500/10 px-2 py-1 text-sm font-medium text-white tabular-nums focus:border-rose-300/45 focus:outline-none"
                />
              ) : (
                <span className="text-sm text-neutral-600">Désactivé</span>
              )}
            </div>
          </BentoField>
        </div>
      </CreateSection>

      {/* Objectif */}
      <CreateSection
        title="Objectif"
        icon={<Target className="h-4 w-4 text-sky-300" strokeWidth={2.2} />}
        iconClassName="bg-sky-500/20"
      >
        <TrackingModeFormSection
          trackingMode={trackingMode}
          onSelect={selectTrackingMode}
        />
        {trackingMode === "boolean" ? (
          <TaskOnceStepsEditor
            accentColor={color}
            steps={taskOnceSteps}
            onStepsChange={(next) => onTaskOnceStepsChange?.(next)}
            initialProgress={taskInitialProgress}
            onInitialProgressChange={(next) => onTaskInitialProgressChange?.(next)}
            hideInitialProgress={hideTaskInitialProgress}
          />
        ) : onTargetValueChange && onUnitChange && onIncrementStepChange ? (
          <div
            className="mt-2 rounded-2xl p-3"
            style={{
              boxShadow: `inset 0 0 0 1px ${color}33`,
              background: `linear-gradient(145deg, ${color}14 0%, rgba(255,255,255,0.03) 70%)`,
            }}
          >
            <HabitTargetFields
              trackingMode={trackingMode}
              onTrackingModeChange={onTrackingModeChange ?? (() => {})}
              targetValue={targetValue}
              onTargetValueChange={onTargetValueChange}
              unit={unit}
              onUnitChange={onUnitChange}
              incrementStep={incrementStep}
              onIncrementStepChange={onIncrementStepChange}
              compact
              hideTrackingMode
            />
          </div>
        ) : null}
      </CreateSection>

      {/* Couleur */}
      <CreateSection
        title="Couleur de la carte"
        icon={<Sparkles className="h-4 w-4 text-fuchsia-300" strokeWidth={2.2} />}
        iconClassName="bg-fuchsia-500/20"
      >
        <div className="glass-dark-subtle rounded-2xl p-3">
          <div className="flex items-center justify-between gap-1.5">
            {HABIT_BENTO_COLOR_SWATCHES.map((hex) => {
              const normalized = hex.toUpperCase();
              const current = normalizeHabitColor(iconColor);
              const selected = colorTouched && current === normalized;
              const isAuto = !colorTouched && current === normalized;
              const active = selected || isAuto;
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onColorSelect(hex)}
                  className={[
                    "h-8 w-8 shrink-0 rounded-full border-2 transition-transform active:scale-95",
                    active ? "scale-110 border-white" : "border-transparent hover:scale-105",
                  ].join(" ")}
                  style={{
                    backgroundColor: hex,
                    boxShadow: active ? `0 0 0 3px ${hex}55, 0 4px 14px ${hex}66` : undefined,
                  }}
                  aria-label={`Couleur ${hex}`}
                  aria-pressed={active}
                />
              );
            })}
            <button
              type="button"
              onClick={onColorMoreClick}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-sm font-semibold text-neutral-300 transition-colors hover:bg-white/12 hover:text-white"
              aria-label="Plus de couleurs"
            >
              +
            </button>
          </div>
        </div>
      </CreateSection>

      {/* Aperçu */}
      {showPreview ? (
      <CreateSection
        title="Aperçu"
        icon={<CheckCircle2 className="h-4 w-4 text-primary" strokeWidth={2.2} />}
        iconClassName="bg-primary/20"
      >
        <div
          className="rounded-2xl p-3"
          style={{
            boxShadow: `inset 0 0 0 1px ${color}44, 0 10px 28px ${color}22`,
            background: `linear-gradient(160deg, ${color}18 0%, rgba(255,255,255,0.02) 65%)`,
          }}
        >
          <HabitCardPreview
            emoji={emoji}
            name={title.trim() || (isTask ? "Nom de la tâche" : "Nom de l'habitude")}
            color={color}
            subtitle={previewSubtitle}
            showRing
          />
        </div>
      </CreateSection>
      ) : null}

      {/* Conseil */}
      {tip ? (
        <div className="flex gap-3 rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent px-4 py-3.5">
          <span className="text-xl leading-none" aria-hidden>
            💡
          </span>
          <p className="text-sm leading-relaxed text-amber-50/90">
            <span className="font-semibold text-amber-100">Conseil :</span> {tip}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function formatBlockTimeRange(
  starts_at?: string | null,
  ends_at?: string | null,
): string | null {
  if (!starts_at || !ends_at) return null;
  return formatSuggestionTimeRange(starts_at, ends_at);
}
