"use client";

import {
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  FolderOpen,
  Gauge,
  Lightbulb,
  Pencil,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import { HabitCardPreview } from "@/components/today/HabitCardPreview";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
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
import { NOTIFICATION_DAYS, type NotificationDayId } from "@/lib/notification-days";
import { formatNotifyTime } from "@/lib/habit-emojis";
import type { HabitTrackingMode } from "@/types/today";

const TITLE_MAX = 40;
const MINUTE_UNITS = new Set(["minutes", "min"]);

const TRACKING_MODE_OPTIONS = [
  { id: "boolean" as const, label: "Simple", Icon: CheckCircle2 },
  { id: "measurable" as const, label: "Mesurable", Icon: Gauge },
  { id: "duration" as const, label: "Durée", Icon: Timer },
] as const;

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

function SectionCard({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`create-habit-flow__card ${className}`}>
      <div className="create-habit-flow__section-heading">
        <span className="create-habit-flow__section-icon" aria-hidden>{icon}</span>
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<{ id: T; label: string; Icon?: typeof CheckCircle2 }>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="create-habit-flow__segments" role="radiogroup" aria-label={label}>
      {options.map(({ id, label: optionLabel, Icon }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            className="create-habit-flow__segment"
            data-active={active ? "true" : undefined}
            onClick={() => onChange(id)}
          >
            {Icon ? <Icon aria-hidden /> : null}
            <span>{optionLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

function Preview({
  emoji,
  title,
  color,
  subtitle,
}: {
  emoji: string;
  title: string;
  color: string;
  subtitle: string;
}) {
  return (
    <div className="create-habit-flow__preview" style={{ "--preview-accent": color } as React.CSSProperties}>
      <HabitCardPreview emoji={emoji} name={title} color={color} subtitle={subtitle} showRing />
    </div>
  );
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
  taskOnceSteps = 1,
  onTaskOnceStepsChange,
  taskInitialProgress = 0,
  onTaskInitialProgressChange,
  tip,
  blockTimeRange,
  habitType = "good",
  groupRequired = false,
  onSectionClick,
  todoSectionTitle = "À faire",
  todoSectionEmoji = "✅",
  showPreview = true,
  hideTaskInitialProgress = false,
}: CreateHabitFormMainProps) {
  const isTask = habitType === "neutral";
  const color = normalizeHabitColor(iconColor);
  const frequencyOptions = frequencyOptionsForHabitType(habitType);

  function toggleCustomDay(id: NotificationDayId) {
    onCustomDaysChange(
      customDays.includes(id) ? customDays.filter((day) => day !== id) : [...customDays, id],
    );
  }

  function selectTrackingMode(mode: HabitTrackingMode) {
    onTrackingModeChange?.(mode);
    if (mode === "duration" && !MINUTE_UNITS.has(unit) && unit !== "fois") onUnitChange?.("minutes");
    if (mode === "measurable" && (!unit || unit === "minutes")) onUnitChange?.("L");
  }

  const previewSubtitle = [
    frequencyLabel(frequency),
    !groupMuted && blockTimeRange ? blockTimeRange.replace(" – ", " - ") : null,
    notifyEnabled ? `Rappel à ${formatNotifyTime(notifyTime)}` : null,
    trackingMode === "boolean" ? "Simple" : trackingMode === "duration" ? "Durée" : "Mesurable",
  ].filter(Boolean).join(" • ");

  return (
    <div className="create-habit-flow__scroll">
      <div className="create-habit-flow__step">
          <>
            <div className="create-habit-flow__section-heading create-habit-flow__section-heading--standalone">
              <span className="create-habit-flow__section-icon" aria-hidden><Pencil /></span>
              <h3>Identité</h3>
            </div>
            <section className="create-habit-flow__identity-card">
              <button type="button" className="create-habit-flow__emoji" onClick={onIconClick} aria-label="Changer l’emoji">
                <HabitEmojiDisplay emoji={emoji || "⭐"} size={31} />
                <span className="create-habit-flow__emoji-edit" aria-hidden><Pencil /></span>
              </button>
              <label className="create-habit-flow__name-field">
                <span>{isTask ? "Nom de la tâche" : "Nom de l’habitude"}</span>
                <input
                  autoFocus
                  value={title}
                  onChange={(event) => onTitleChange(event.target.value.slice(0, TITLE_MAX))}
                  placeholder={isTask ? "Ex. Préparer le rendez-vous" : "Ex. Lire 20 pages"}
                  maxLength={TITLE_MAX}
                  aria-invalid={!title.trim()}
                />
                <small>{title.length}/{TITLE_MAX}</small>
              </label>
            </section>
          </>
          <>
            <SectionCard title="Fréquence" icon={<CalendarDays />}>
              <SegmentedControl
                label="Fréquence"
                value={frequency}
                options={frequencyOptions.map((option) => ({ id: option.id, label: option.label, Icon: option.id === frequency ? Check : undefined }))}
                onChange={onFrequencyChange}
              />
              {frequency === "custom" ? (
                <div className="create-habit-flow__days" aria-label="Jours personnalisés">
                  {NOTIFICATION_DAYS.map((day) => (
                    <button key={day.id} type="button" aria-pressed={customDays.includes(day.id)} onClick={() => toggleCustomDay(day.id)}>{day.label}</button>
                  ))}
                </div>
              ) : null}
            </SectionCard>
            <SectionCard title="Organisation" icon={<FolderOpen />}>
              <div className="create-habit-flow__settings-list">
                <button type="button" className="create-habit-flow__setting" onClick={isTask ? onSectionClick : onGroupClick} data-invalid={!isTask && groupRequired && groupMuted ? "true" : undefined}>
                  <span className="create-habit-flow__setting-icon">{isTask ? <CheckSquare /> : <FolderOpen />}</span>
                  <span className="create-habit-flow__setting-copy">
                    <strong>{isTask ? "Section" : "Groupe"}</strong>
                    <span>{isTask ? `${todoSectionEmoji} ${todoSectionTitle}` : groupMuted ? "Aucun groupe sélectionné" : groupLabel}</span>
                    {!isTask && groupRequired && groupMuted ? <small>Requis pour créer l’habitude</small> : <small>{blockTimeRange ?? (hasGroups ? "Appuyer pour modifier" : "Créer un premier groupe")}</small>}
                  </span>
                  <ChevronRight aria-hidden />
                </button>
                <div className="create-habit-flow__setting">
                  <span className="create-habit-flow__setting-icon"><Bell /></span>
                  <span className="create-habit-flow__setting-copy"><strong>Rappel</strong><span>{notifyEnabled ? `Chaque jour à ${formatNotifyTime(notifyTime)}` : "Désactivé"}</span></span>
                  {notifyEnabled ? <input type="time" value={notifyTime} onChange={(event) => onNotifyTimeChange(event.target.value)} aria-label="Heure du rappel" /> : null}
                  <IosSwitch checked={notifyEnabled} onChange={onNotifyEnabledChange} ariaLabel="Activer le rappel" />
                </div>
              </div>
            </SectionCard>
          </>
          <>
            <SectionCard title="Objectif" icon={<Target />}>
              <SegmentedControl label="Type d’objectif" value={trackingMode} options={TRACKING_MODE_OPTIONS} onChange={selectTrackingMode} />
              <div className="create-habit-flow__conditional">
                {trackingMode === "boolean" ? (
                  <TaskOnceStepsEditor accentColor={color} steps={taskOnceSteps} onStepsChange={(next) => onTaskOnceStepsChange?.(next)} initialProgress={taskInitialProgress} onInitialProgressChange={(next) => onTaskInitialProgressChange?.(next)} hideInitialProgress={hideTaskInitialProgress} />
                ) : onTargetValueChange && onUnitChange && onIncrementStepChange ? (
                  <HabitTargetFields trackingMode={trackingMode} onTrackingModeChange={onTrackingModeChange ?? (() => {})} targetValue={targetValue} onTargetValueChange={onTargetValueChange} unit={unit} onUnitChange={onUnitChange} incrementStep={incrementStep} onIncrementStepChange={onIncrementStepChange} compact hideTrackingMode />
                ) : null}
              </div>
            </SectionCard>
          </>
          <>
            <SectionCard title="Couleur de la carte" icon={<Sparkles />}>
              <div className="create-habit-flow__palette">
                {HABIT_BENTO_COLOR_SWATCHES.slice(0, 5).map((hex) => {
                  const active = normalizeHabitColor(hex) === color;
                  return <button key={hex} type="button" aria-label={`Couleur ${hex}`} aria-pressed={active} data-active={active ? "true" : undefined} style={{ backgroundColor: hex }} onClick={() => onColorSelect(hex)} />;
                })}
                <button type="button" className="create-habit-flow__palette-more" aria-label="Choisir une autre couleur" onClick={onColorMoreClick}>+</button>
              </div>
            </SectionCard>
            {showPreview ? (
              <SectionCard title="Aperçu en direct" icon={<CheckCircle2 />}>
                <Preview emoji={emoji} title={title.trim() || "Nouvelle habitude"} color={color} subtitle={previewSubtitle} />
              </SectionCard>
            ) : null}
            {tip ? <aside className="create-habit-flow__tip"><Lightbulb aria-hidden /><div><strong>Conseil</strong><p>{tip}</p></div></aside> : null}
          </>
      </div>
    </div>
  );
}

export function formatBlockTimeRange(starts_at?: string | null, ends_at?: string | null): string | null {
  if (!starts_at || !ends_at) return null;
  return formatSuggestionTimeRange(starts_at, ends_at);
}
