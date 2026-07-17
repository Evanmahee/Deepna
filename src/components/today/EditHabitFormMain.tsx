"use client";

import type { ReactNode } from "react";
import {
  Archive,
  Bell,
  ChevronRight,
  Clock,
  FolderOpen,
  MessageSquare,
  Palette,
  Settings,
  Target,
  Trash2,
  Users,
} from "lucide-react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { SheetHeader } from "@/components/today/HabitFormUi";
import { HabitTargetFields } from "@/components/today/HabitTargetFields";
import { PILLAR_LABELS, type HabitPillar } from "@/lib/habit-pillars";
import type { HabitTrackingMode } from "@/types/today";

const PILLAR_EMOJI: Record<HabitPillar, string> = {
  corps: "💪",
  mental: "🧠",
  nutrition: "🥗",
  sommeil: "😴",
  productivite: "⚡",
};

function EditSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mb-5">
      <h3 className="mb-2 flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
        <span className="text-neutral-600">{icon}</span>
        {title}
      </h3>
      <div className="glass-dark-subtle divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
        {children}
      </div>
    </section>
  );
}

function ColoredIconBox({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${className}`}
    >
      {children}
    </span>
  );
}

function EditRow({
  icon,
  label,
  sublabel,
  value,
  valueMuted,
  badge,
  swatchColor,
  actionLabel,
  onClick,
  danger,
}: {
  icon: ReactNode;
  label: string;
  sublabel?: string;
  value?: string;
  valueMuted?: boolean;
  badge?: string;
  swatchColor?: string;
  actionLabel?: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-3.5 py-3.5 text-left transition-colors ${
        onClick ? "hover:bg-white/[0.04] active:bg-white/[0.06]" : ""
      }`}
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span
          className={`block text-[15px] font-medium ${danger ? "text-rose-400" : "text-white"}`}
        >
          {label}
        </span>
        {sublabel ? (
          <span className="mt-0.5 block text-xs text-neutral-500">{sublabel}</span>
        ) : null}
      </span>
      {badge ? (
        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-sm text-neutral-300">
          {badge}
        </span>
      ) : actionLabel ? (
        <span className="shrink-0 text-sm font-medium text-primary">{actionLabel}</span>
      ) : swatchColor && value !== undefined ? (
        <span className="flex max-w-[42%] shrink-0 items-center gap-2">
          <span
            className="h-5 w-5 shrink-0 rounded-full border border-white/20"
            style={{ backgroundColor: swatchColor }}
            aria-hidden
          />
          <span className="truncate text-sm text-neutral-400">{value}</span>
        </span>
      ) : value !== undefined ? (
        <span
          className={`max-w-[42%] shrink-0 truncate text-sm ${
            valueMuted ? "text-neutral-500" : "text-neutral-400"
          }`}
        >
          {value}
        </span>
      ) : null}
      {onClick ? (
        <ChevronRight className="h-4 w-4 shrink-0 text-neutral-600" strokeWidth={2} />
      ) : null}
    </Tag>
  );
}

function EditNameCard({
  emoji,
  value,
  onChange,
  maxLength = 100,
}: {
  emoji: string;
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
}) {
  return (
    <div className="glass-dark-subtle mb-5 overflow-hidden rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/[0.08]">
          <HabitEmojiDisplay emoji={emoji || "⭐"} size={28} />
        </span>
        <div className="min-w-0 flex-1 border-b border-white/[0.06] pb-3">
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            Nom de l&apos;habitude
          </p>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
            placeholder="Nom de l'habitude"
            className="w-full bg-transparent text-lg font-semibold text-white placeholder:text-neutral-600 focus:outline-none"
            maxLength={maxLength}
          />
        </div>
      </div>
      <p className="mt-2 text-right text-[11px] tabular-nums text-neutral-600">
        {value.length}/{maxLength}
      </p>
    </div>
  );
}

export type EditHabitFormMainProps = {
  title: string;
  onTitleChange: (v: string) => void;
  emoji: string;
  colorLabel: string;
  iconColor: string;
  pillar: HabitPillar;
  groupLabel: string;
  groupMuted: boolean;
  durationLabel: string;
  durationMuted: boolean;
  trackingMode: HabitTrackingMode;
  onTrackingModeChange: (mode: HabitTrackingMode) => void;
  targetValue: number;
  onTargetValueChange: (value: number) => void;
  unit: string;
  onUnitChange: (unit: string) => void;
  incrementStep: number;
  onIncrementStepChange: (step: number) => void;
  notifyLabel: string;
  notifyMuted: boolean;
  description: string;
  loading: boolean;
  err: string | null;
  onHeaderLeft: () => void;
  onSubmit: () => void;
  onIconClick: () => void;
  onColorClick: () => void;
  onPillarClick: () => void;
  onGroupClick: () => void;
  onDurationClick: () => void;
  onNotificationsClick: () => void;
  onDescriptionClick: () => void;
  onArchive: () => void;
  onDelete: () => void;
};

export function EditHabitFormMain({
  title,
  onTitleChange,
  emoji,
  colorLabel,
  iconColor,
  pillar,
  groupLabel,
  groupMuted,
  durationLabel,
  durationMuted,
  trackingMode,
  onTrackingModeChange,
  targetValue,
  onTargetValueChange,
  unit,
  onUnitChange,
  incrementStep,
  onIncrementStepChange,
  notifyLabel,
  notifyMuted,
  description,
  loading,
  err,
  onHeaderLeft,
  onSubmit,
  onIconClick,
  onColorClick,
  onPillarClick,
  onGroupClick,
  onDurationClick,
  onNotificationsClick,
  onDescriptionClick,
  onArchive,
  onDelete,
}: EditHabitFormMainProps) {
  const descriptionAction = description.trim() ? "Modifier" : "Ajouter";

  return (
    <>
      <SheetHeader
        title="Modifier l'habitude ✨"
        onLeft={onHeaderLeft}
        leftLabel="Fermer"
        onRight={onSubmit}
        rightDisabled={!title.trim()}
        rightLoading={loading}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <EditNameCard emoji={emoji} value={title} onChange={onTitleChange} />

        <EditSection title="Apparence" icon={<Palette className="h-3.5 w-3.5" strokeWidth={2} />}>
          <EditRow
            icon={
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-xl leading-none">
                {emoji || "⭐"}
              </span>
            }
            label="Icône"
            onClick={onIconClick}
          />
          <EditRow
            icon={
              <ColoredIconBox className="bg-primary/20">
                <Palette className="h-4 w-4 text-primary" strokeWidth={2} />
              </ColoredIconBox>
            }
            label="Couleur de la carte"
            value={colorLabel}
            swatchColor={iconColor}
            onClick={onColorClick}
          />
          <EditRow
            icon={
              <ColoredIconBox className="bg-violet-500/20">
                <span className="text-base leading-none">{PILLAR_EMOJI[pillar]}</span>
              </ColoredIconBox>
            }
            label="Catégorie"
            value={PILLAR_LABELS[pillar]}
            onClick={onPillarClick}
          />
        </EditSection>

        <EditSection title="Organisation" icon={<FolderOpen className="h-3.5 w-3.5" strokeWidth={2} />}>
          <EditRow
            icon={
              <ColoredIconBox className="bg-emerald-500/20">
                <Users className="h-4 w-4 text-emerald-400" strokeWidth={2} />
              </ColoredIconBox>
            }
            label="Groupe"
            value={groupLabel}
            valueMuted={groupMuted}
            onClick={onGroupClick}
          />
          <EditRow
            icon={
              <ColoredIconBox className="bg-orange-500/20">
                <Clock className="h-4 w-4 text-orange-400" strokeWidth={2} />
              </ColoredIconBox>
            }
            label="Durée (timer)"
            value={durationLabel}
            valueMuted={durationMuted}
            onClick={onDurationClick}
          />
        </EditSection>

        <EditSection title="Objectif" icon={<Target className="h-3.5 w-3.5" strokeWidth={2} />}>
          <div className="p-3.5">
            <HabitTargetFields
              trackingMode={trackingMode}
              onTrackingModeChange={onTrackingModeChange}
              targetValue={targetValue}
              onTargetValueChange={onTargetValueChange}
              unit={unit}
              onUnitChange={onUnitChange}
              incrementStep={incrementStep}
              onIncrementStepChange={onIncrementStepChange}
              compact
            />
          </div>
        </EditSection>

        <EditSection title="Général" icon={<Settings className="h-3.5 w-3.5" strokeWidth={2} />}>
          <EditRow
            icon={
              <ColoredIconBox className="bg-rose-500/20">
                <Bell className="h-4 w-4 text-rose-400" strokeWidth={2} />
              </ColoredIconBox>
            }
            label="Notifications"
            value={notifyLabel}
            valueMuted={notifyMuted}
            onClick={onNotificationsClick}
          />
          <EditRow
            icon={
              <ColoredIconBox className="bg-emerald-500/20">
                <MessageSquare className="h-4 w-4 text-emerald-400" strokeWidth={2} />
              </ColoredIconBox>
            }
            label="Description"
            sublabel="Ajoute des notes ou du contexte…"
            actionLabel={descriptionAction}
            onClick={onDescriptionClick}
          />
          <EditRow
            icon={
              <ColoredIconBox className="bg-amber-500/15">
                <Archive className="h-4 w-4 text-amber-300" strokeWidth={2} />
              </ColoredIconBox>
            }
            label="Archiver l'habitude"
            sublabel="Masquer sans supprimer"
            onClick={onArchive}
          />
        </EditSection>

        <button
          type="button"
          onClick={onDelete}
          className="w-full rounded-2xl border border-rose-500/20 bg-rose-500/[0.08] px-4 py-4 text-left transition active:opacity-80"
        >
          <div className="flex items-start gap-3">
            <ColoredIconBox className="bg-rose-500/15">
              <Trash2 className="h-4 w-4 text-rose-400" strokeWidth={2} />
            </ColoredIconBox>
            <span>
              <span className="block text-[15px] font-semibold text-rose-400">
                Supprimer l&apos;habitude
              </span>
              <span className="mt-0.5 block text-xs text-rose-400/60">
                Cette action est irréversible.
              </span>
            </span>
          </div>
        </button>

        {err ? (
          <p className="mt-3 px-1 text-center text-sm text-rose-400">{err}</p>
        ) : null}
      </div>
    </>
  );
}
