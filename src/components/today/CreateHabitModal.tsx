"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Heart,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";
import type { HabitPillar, HabitRowData, TimeBlockRow } from "@/types/today";
import {
  groupTemplatesByCategorySection,
  groupTemplatesBySection,
  HABIT_TEMPLATES,
  searchHabitTemplates,
  HABIT_TEMPLATE_TABS,
  TEMPLATE_TABS,
  templatesForCategory,
  type HabitTemplate,
  type TemplateCategory,
} from "@/lib/habit-templates";
import { defaultFrequencyForHabitType, type HabitFrequency } from "@/lib/habit-frequency";
import type { NotificationDayId } from "@/lib/notification-days";
import { resolveTemplateFormDefaults } from "@/lib/habit-template-defaults";
import { getHabitTemplateIcon } from "@/lib/habit-template-icons";
import { CreateHabitModalSheet } from "@/components/today/CreateHabitModalSheet";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SheetBackButton } from "@/components/ui/SheetBackButton";
import { HabitTemplateLiquidTabs } from "@/components/ui/HabitTemplateLiquidTabs";
import {
  LiquidGlassButton,
  LiquidGlassViewport,
} from "@/components/ui/apple-tahoe-liquid-glass-button";
import { isBenignFetchError } from "@/lib/fetch-utils";
import { useMounted } from "@/lib/use-mounted";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

const HABIT_TEMPLATES_GLASS_BG = "/backgrounds/light-marble-grey.png";

type CreateHabitModalProps = {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  initialView?: ModalView;
  initialBlockId?: string;
  initialCategory?: TemplateCategory;
  skipPostGroupStep?: boolean;
  initialTodoSectionId?: string;
  onHabitCreated?: (habit: {
    id: string;
    name: string;
    icon_emoji: string;
  }) => void | Promise<void>;
};

type ModalView = "templates" | "custom";

const TAB_ICONS = {
  sun: Sun,
  heart: Heart,
  alert: AlertTriangle,
  check: CheckCircle2,
} as const;

function TemplateTabIcon({ kind }: { kind: (typeof TEMPLATE_TABS)[number]["icon"] }) {
  const Icon = TAB_ICONS[kind];
  return <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />;
}

function CreateHabitModalContent({
  onClose,
  onBack,
  initialView,
  initialBlockId = "",
  initialCategory = "bonnes",
  skipPostGroupStep = false,
  initialTodoSectionId,
  onHabitCreated,
}: {
  onClose: () => void;
  onBack?: () => void;
  initialView: ModalView;
  initialBlockId?: string;
  initialCategory?: TemplateCategory;
  skipPostGroupStep?: boolean;
  initialTodoSectionId?: string;
  onHabitCreated?: (habit: {
    id: string;
    name: string;
    icon_emoji: string;
  }) => void | Promise<void>;
}) {
  const initialHabitType =
    initialCategory === "mauvaises"
      ? "bad"
      : initialCategory === "afaire"
        ? "neutral"
        : "good";

  const [timeBlocks, setTimeBlocks] = useState<TimeBlockRow[]>([]);
  const [habits, setHabits] = useState<HabitRowData[]>([]);
  const [view, setView] = useState<ModalView>(initialView);
  const [category, setCategory] = useState<TemplateCategory>(initialCategory);
  const [query, setQuery] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [customDefaults, setCustomDefaults] = useState<{
    name: string;
    emoji: string;
    type: "good" | "bad" | "neutral";
    pillar?: HabitPillar;
    trackingMode?: "boolean" | "measurable" | "duration";
    targetValue?: number;
    unit?: string;
    incrementStep?: number;
    tip?: string | null;
    blockId?: string;
    notifyEnabled?: boolean;
    notifyTime?: string;
    priority?: "low" | "medium" | "high";
    newBlock?: { label: string; start: string; end: string } | null;
    frequency?: HabitFrequency;
    customDays?: NotificationDayId[];
  } | null>(
    initialView === "custom"
      ? {
          name: "",
          emoji: "⭐",
          type: initialHabitType,
          customDays: initialHabitType === "neutral" ? [] : undefined,
        }
      : null,
  );

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    void Promise.all([
      fetch("/api/time-blocks", { signal: controller.signal }),
      fetch("/api/habits", { signal: controller.signal }),
    ])
      .then(async ([tbRes, hRes]) => {
        const tbJson = (await tbRes.json()) as {
          time_blocks?: TimeBlockRow[];
          error?: string;
        };
        const hJson = (await hRes.json()) as {
          habits?: HabitRowData[];
          error?: string;
        };
        if (!tbRes.ok) {
          throw new Error(tbJson.error ?? "Chargement des groupes impossible");
        }
        if (!hRes.ok) {
          throw new Error(hJson.error ?? "Chargement des habitudes impossible");
        }
        if (!cancelled) {
          setTimeBlocks(tbJson.time_blocks ?? []);
          setHabits(hJson.habits ?? []);
        }
      })
      .catch((e) => {
        if (cancelled || isBenignFetchError(e)) return;
        setTimeBlocks([]);
        setHabits([]);
        setErr(e instanceof Error ? e.message : "Erreur de chargement");
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useHideBottomNav();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const isTaskMode = initialCategory === "afaire";

  const isGlobalSearch = query.trim().length > 0;

  const filtered = useMemo(() => {
    const pool = isTaskMode
      ? templatesForCategory("afaire")
      : isGlobalSearch
        ? HABIT_TEMPLATES
        : templatesForCategory(category);
    return searchHabitTemplates(pool, query);
  }, [category, query, isGlobalSearch, isTaskMode]);

  const sections = useMemo(() => {
    if (isGlobalSearch && !isTaskMode) {
      return groupTemplatesByCategorySection(filtered);
    }
    return groupTemplatesBySection(filtered);
  }, [filtered, isGlobalSearch, isTaskMode]);

  function selectTemplateTab(nextCategory: TemplateCategory) {
    if (category === nextCategory) return;
    setCategory(nextCategory);
    setQuery("");
  }

  const customTitle =
    category === "afaire"
      ? "Créer une tâche personnalisée"
      : "Créer une habitude personnalisée";
  const customSubtitle = "Parcours entièrement personnalisé";

  function frequencyDefaultsForType(type: "good" | "bad" | "neutral") {
    return {
      frequency: defaultFrequencyForHabitType(type),
      customDays: type === "neutral" ? ([] as NotificationDayId[]) : undefined,
    };
  }

  async function openFromTemplate(template: HabitTemplate) {
    const defaults = resolveTemplateFormDefaults(template, timeBlocks);

    setCustomDefaults({
      name: template.name,
      emoji: template.emoji,
      type: template.habit_type,
      pillar: template.pillar ?? "productivite",
      trackingMode: template.tracking_mode ?? "boolean",
      targetValue: template.target_value ?? 1.5,
      unit: template.unit ?? "L",
      incrementStep: template.increment_step ?? 0.25,
      tip: defaults.tip,
      blockId: initialBlockId || undefined,
      notifyEnabled: defaults.notifyEnabled,
      notifyTime: defaults.notifyTime,
      priority: defaults.priority,
      ...frequencyDefaultsForType(template.habit_type),
    });
    setView("custom");
  }

  function openCustomForm(defaults?: {
    name: string;
    emoji: string;
    type: "good" | "bad" | "neutral";
    pillar?: HabitPillar;
    trackingMode?: "boolean" | "measurable" | "duration";
    targetValue?: number;
    unit?: string;
    incrementStep?: number;
  }) {
    const type =
      defaults?.type ??
      (category === "mauvaises"
        ? "bad"
        : category === "afaire"
          ? "neutral"
          : "good");
    setCustomDefaults({
      ...(defaults ?? {
        name: "",
        emoji: "⭐",
        type,
      }),
      blockId: initialBlockId || undefined,
      ...frequencyDefaultsForType(type),
    });
    setView("custom");
  }


  return (
    <div
      className={[
        "create-habit-modal fixed z-[600] flex flex-col justify-end",
        view === "templates"
          ? "create-habit-modal--templates inset-x-0 bottom-0"
          : "inset-0",
      ].join(" ")}
    >
      <button
        type="button"
        className={[
          "absolute glass-overlay glass-overlay--sheet",
          view === "templates"
            ? "glass-overlay--habit-templates create-habit-modal__overlay--templates"
            : "inset-0",
        ].join(" ")}
        aria-label="Fermer"
        onClick={onClose}
      />
      {view === "templates" ? (
        <AppSheetBody
          className="create-habit-modal__sheet create-habit-modal__sheet--templates relative w-full flex-col overflow-hidden"
          foregroundClassName="habit-templates-sheet__foreground relative z-[2] flex min-h-0 flex-1 flex-col"
        >
          <div className="sheet-drag-handle" aria-hidden />
          <div className="habit-templates-sheet flex min-h-0 flex-1 flex-col">
            <header className="habit-templates-sheet__header">
              <div className="habit-templates-sheet__header-start">
                {onBack ? (
                  <SheetBackButton onClick={onBack} label="Retour au menu Ajouter" />
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="habit-templates-sheet__close"
                    aria-label="Fermer"
                  >
                    <X className="h-5 w-5" strokeWidth={2} />
                  </button>
                )}
              </div>
              <div className="habit-templates-sheet__heading">
                <h2 className="habit-templates-sheet__title">Modèles</h2>
                <p className="habit-templates-sheet__subtitle">
                  {isTaskMode
                    ? "Choisis un modèle pour créer ta tâche"
                    : "Choisis un modèle pour créer ton habitude"}
                </p>
              </div>
              <div className="habit-templates-sheet__header-end" aria-hidden />
            </header>

            {!isTaskMode ? (
            <div className="habit-templates-sheet__tabs-wrap">
              <div className="habit-templates-sheet__tabs">
                <HabitTemplateLiquidTabs
                  value={category}
                  onValueChange={selectTemplateTab}
                  aria-label="Catégorie de modèle"
                  items={HABIT_TEMPLATE_TABS.map((tab) => ({
                    id: tab.id,
                    label: (
                      <>
                        <TemplateTabIcon kind={tab.icon} />
                        <span>{tab.label}</span>
                      </>
                    ),
                  }))}
                />
              </div>
            </div>
            ) : null}

            <div className="habit-templates-sheet__search-wrap shrink-0 px-4 pb-1 pt-0">
              <label className="habit-templates-search habit-templates-search--prominent">
                <Search className="habit-templates-search__icon" strokeWidth={2} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isTaskMode || category === "afaire"
                      ? "Impôts, CV, rendez-vous, courses…"
                      : "Rechercher un modèle…"
                  }
                  className="habit-templates-search__input"
                />
              </label>
            </div>

            <LiquidGlassViewport
              bgImage={HABIT_TEMPLATES_GLASS_BG}
              forceMode="blur"
              className="habit-templates-glass-viewport min-h-0 flex-1"
            >
            <div className="habit-templates-sheet__body min-h-0 flex-1 overflow-y-auto px-4 pb-4">
              <LiquidGlassButton
                type="button"
                layout="card"
                onClick={() => openCustomForm()}
                className="habit-templates-custom-card habit-templates-liquid-glass-card"
              >
                <span className="flex w-full items-center gap-3">
                  <span className="habit-templates-custom-card__icon" aria-hidden>
                    <Plus className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="habit-templates-custom-card__title block">{customTitle}</span>
                    <span className="habit-templates-custom-card__hint block">{customSubtitle}</span>
                  </span>
                  <ChevronRight
                    className="habit-templates-custom-card__chevron shrink-0"
                    strokeWidth={2}
                  />
                </span>
              </LiquidGlassButton>

              {sections.length === 0 ? (
                <p className="habit-templates-empty">Aucun modèle trouvé.</p>
              ) : (
                sections.map(({ section, items }) => (
                  <section key={section} className="habit-templates-section">
                    <p className="habit-templates-section__label">{section}</p>
                    <ul className="habit-templates-list">
                      {items.map((template) => {
                        const Icon = getHabitTemplateIcon(template);
                        return (
                        <li key={template.id} className="habit-templates-row">
                          <LiquidGlassButton
                            type="button"
                            layout="card"
                            onClick={() => openFromTemplate(template)}
                            aria-label={`Ajouter ${template.name}`}
                            className="habit-templates-row__glass habit-templates-liquid-glass-card min-h-0 w-full rounded-[18px] px-4 py-0"
                          >
                            <span className="flex w-full items-center gap-3">
                              <span className="habit-templates-row__icon" aria-hidden>
                                <Icon strokeWidth={2.2} />
                              </span>
                              <span className="habit-templates-row__name min-w-0 flex-1 truncate text-left">
                                {template.name}
                              </span>
                              <span
                                className="habit-templates-row__add pointer-events-none shrink-0"
                                aria-hidden
                              >
                                <Plus className="h-4 w-4" strokeWidth={2.5} />
                              </span>
                            </span>
                          </LiquidGlassButton>
                        </li>
                        );
                      })}
                    </ul>
                  </section>
                ))
              )}

              {err ? (
                <p className="mt-3 text-center text-sm text-rose-400">{err}</p>
              ) : null}
            </div>
            </LiquidGlassViewport>
          </div>
        </AppSheetBody>
      ) : (
      <AppSheetBody
        expanded
        className="create-habit-modal__sheet create-habit-modal__sheet--custom flex w-full flex-col rounded-t-[32px]"
      >
          <div className="sheet-drag-handle" aria-hidden />
          <CreateHabitModalSheet
            key={customDefaults?.name ?? "custom"}
            variant="dark"
            embedded
            onClose={onClose}
            onBack={() => {
              if (initialView === "custom") {
                if (onBack) onBack();
                else onClose();
                return;
              }
              setView("templates");
            }}
            timeBlocks={timeBlocks}
            habits={habits}
            onTimeBlocksChange={setTimeBlocks}
            initialName={customDefaults?.name ?? ""}
            initialEmoji={customDefaults?.emoji ?? "⭐"}
            initialType={customDefaults?.type ?? (isTaskMode ? "neutral" : "good")}
            taskMode={isTaskMode}
            initialPillar={customDefaults?.pillar ?? "productivite"}
            initialTrackingMode={customDefaults?.trackingMode ?? "boolean"}
            initialTargetValue={customDefaults?.targetValue ?? 1.5}
            initialUnit={customDefaults?.unit ?? "L"}
            initialIncrementStep={customDefaults?.incrementStep ?? 0.25}
            initialTip={customDefaults?.tip ?? null}
            initialBlockId={customDefaults?.blockId ?? initialBlockId}
            initialNotifyEnabled={customDefaults?.notifyEnabled ?? false}
            initialNotifyTime={customDefaults?.notifyTime ?? "09:00"}
            initialPriority={customDefaults?.priority ?? "medium"}
            initialNewBlock={customDefaults?.newBlock ?? null}
            initialFrequency={customDefaults?.frequency}
            initialCustomDays={customDefaults?.customDays}
            skipPostGroupStep={skipPostGroupStep}
            initialTodoSectionId={initialTodoSectionId}
            onHabitCreated={onHabitCreated}
          />
        </AppSheetBody>
      )}
    </div>
  );
}

export function CreateHabitModal({
  open,
  onClose,
  onBack,
  initialView = "templates",
  initialBlockId,
  initialCategory,
  skipPostGroupStep,
  initialTodoSectionId,
  onHabitCreated,
}: CreateHabitModalProps) {
  const mounted = useMounted();
  if (!open || !mounted) return null;
  return createPortal(
    <CreateHabitModalContent
      key={`${initialView}-${initialBlockId ?? ""}-${initialCategory ?? "bonnes"}-${initialTodoSectionId ?? ""}`}
      initialView={initialView}
      initialBlockId={initialBlockId}
      initialCategory={initialCategory}
      skipPostGroupStep={skipPostGroupStep}
      initialTodoSectionId={initialTodoSectionId}
      onHabitCreated={onHabitCreated}
      onClose={onClose}
      onBack={onBack}
    />,
    document.body,
  );
}
