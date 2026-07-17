"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { glassInputClass } from "@/lib/glass";
import {
  getQuitCounterTemplateIcon,
  QUIT_COUNTER_TAB_ICONS,
} from "@/lib/quit-counter-icons";
import {
  groupQuitTemplatesBySection,
  QUIT_COUNTER_CATEGORY_LABELS,
  QUIT_COUNTER_FILTER_TABS,
  searchQuitCounterTemplates,
  type QuitCounterFilterTabId,
  type QuitCounterTemplate,
} from "@/lib/quit-counter-templates";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { InlineAlert } from "@/components/ui/InlineAlert";
import {
  LiquidGlassButton,
  LiquidGlassViewport,
} from "@/components/ui/apple-tahoe-liquid-glass-button";
import { authedFetch, formatApiError, toActionErrorMessage } from "@/lib/ensure-server-session";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { useMounted } from "@/lib/use-mounted";

const COUNTER_TEMPLATES_GLASS_BG = "/backgrounds/light-marble-grey.png";

type CreateCounterModalProps = {
  open: boolean;
  onClose: () => void;
  onCounterCreated?: (counter: { id: string }) => void | Promise<void>;
};

type Step = "pick" | "custom" | "visibility" | "confirm";

function CounterSheetHeader({
  title,
  subtitle,
  onClose,
  onBack,
}: {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  onBack?: () => void;
}) {
  if (onBack) {
    return (
      <header className="grid shrink-0 grid-cols-[2.75rem_1fr_2.75rem] items-center px-4 pb-2 pt-3">
        <button
          type="button"
          onClick={onBack}
          className="glass-dark flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20 active:scale-95"
          aria-label="Retour"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <div className="min-w-0 text-center">
          <h2 className="truncate text-lg font-semibold text-white">{title}</h2>
          {subtitle ? (
            <p className="mt-0.5 truncate text-xs text-muted">{subtitle}</p>
          ) : null}
        </div>
        <span aria-hidden className="h-11 w-11" />
      </header>
    );
  }

  return (
    <header className="habit-templates-sheet__header">
      <div className="habit-templates-sheet__header-start">
        <button
          type="button"
          onClick={onClose}
          className="habit-templates-sheet__close"
          aria-label="Fermer"
        >
          <X className="h-5 w-5" strokeWidth={2} />
        </button>
      </div>
      <div className="habit-templates-sheet__heading">
        <h2 className="habit-templates-sheet__title">{title}</h2>
        {subtitle ? (
          <p className="habit-templates-sheet__subtitle">{subtitle}</p>
        ) : null}
      </div>
      <div className="habit-templates-sheet__header-end" aria-hidden />
    </header>
  );
}

export function CreateCounterModal({
  open,
  onClose,
  onCounterCreated,
}: CreateCounterModalProps) {
  const router = useRouter();
  const mounted = useMounted();
  const [step, setStep] = useState<Step>("pick");
  const [query, setQuery] = useState("");
  const [sectionTab, setSectionTab] = useState<QuitCounterFilterTabId>("tous");
  const [selected, setSelected] = useState<QuitCounterTemplate | null>(null);
  const [isCustom, setIsCustom] = useState(false);
  const [customCounterName, setCustomCounterName] = useState("");
  const [customCounterEmoji, setCustomCounterEmoji] = useState("⭐");
  const [isDiscrete, setIsDiscrete] = useState(false);
  const [discreteLabel, setDiscreteLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const searched = searchQuitCounterTemplates(query);
    if (sectionTab === "tous" || query.trim()) return searched;
    return searched.filter((t) => t.section === sectionTab);
  }, [query, sectionTab]);
  const grouped = useMemo(() => groupQuitTemplatesBySection(filtered), [filtered]);

  useHideBottomNav(open);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  function handleClose() {
    setStep("pick");
    setQuery("");
    setSectionTab("tous");
    setSelected(null);
    setIsCustom(false);
    setCustomCounterName("");
    setCustomCounterEmoji("⭐");
    setIsDiscrete(false);
    setDiscreteLabel("");
    setErr(null);
    onClose();
  }

  const displayName = isCustom
    ? customCounterName.trim()
    : (selected?.name ?? "");
  const displayEmoji = isCustom
    ? customCounterEmoji.trim() || "⭐"
    : (selected?.emoji ?? "⭐");

  function selectTemplate(template: QuitCounterTemplate) {
    setIsCustom(false);
    setSelected(template);
    setStep("visibility");
  }

  async function submit() {
    if (!isCustom && !selected) return;
    if (isCustom && customCounterName.trim().length < 2) {
      setErr("Ajoute un nom (2 caractères minimum)");
      return;
    }
    setErr(null);
    triggerMotionHaptic("success");
    setLoading(true);
    try {
      const res = await authedFetch("/api/quit-counters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: displayName,
          icon_emoji: displayEmoji,
          template_id: isCustom ? null : selected!.id,
          category: isCustom ? "autre" : selected!.category,
          is_discrete: isDiscrete,
          discrete_label: isDiscrete ? discreteLabel.trim() || "Compteur privé" : null,
        }),
      });
      const j = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) throw new Error(formatApiError(res, j.error, "Création impossible"));
      if (j.id && onCounterCreated) {
        await onCounterCreated({ id: j.id });
      }
      handleClose();
      router.refresh();
    } catch (e) {
      setErr(toActionErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  if (!open || !mounted) return null;

  const isPick = step === "pick";

  return createPortal(
    <div
      className={[
        "create-habit-modal fixed z-[200] flex flex-col justify-end",
        isPick
          ? "create-habit-modal--templates create-habit-modal--counter-templates inset-x-0 bottom-0"
          : "motion-sheet-host inset-0",
      ].join(" ")}
      data-motion-phase="enter"
    >
      <button
        type="button"
        className={[
          "absolute glass-overlay glass-overlay--sheet",
          isPick
            ? "glass-overlay--habit-templates create-habit-modal__overlay--templates"
            : "motion-sheet-backdrop inset-0",
        ].join(" ")}
        aria-label="Fermer"
        onClick={handleClose}
      />

      {isPick ? (
        <AppSheetBody
          className="create-habit-modal__sheet create-habit-modal__sheet--templates relative w-full flex-col overflow-hidden"
          foregroundClassName="habit-templates-sheet__foreground relative z-[2] flex min-h-0 flex-1 flex-col"
        >
          <div className="sheet-drag-handle" aria-hidden />
          <div className="habit-templates-sheet flex min-h-0 flex-1 flex-col">
            <CounterSheetHeader
              title="Nouveau compteur"
              subtitle="Cherche ton addiction — tabac, alcool, écrans…"
              onClose={handleClose}
            />

            <div className="habit-templates-sheet__tabs-wrap">
              <div
                className="counter-templates-tabs"
                role="tablist"
                aria-label="Catégorie de compteur"
              >
                {QUIT_COUNTER_FILTER_TABS.map((tab) => {
                  const active = sectionTab === tab.id;
                  const Icon = QUIT_COUNTER_TAB_ICONS[tab.id] ?? Sparkles;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        triggerMotionHaptic("light");
                        setSectionTab(tab.id);
                      }}
                      className={[
                        "counter-templates-tabs__chip",
                        active ? "counter-templates-tabs__chip--active" : "",
                      ].join(" ")}
                    >
                      <span className="counter-templates-tabs__chip-icon" aria-hidden>
                        <Icon strokeWidth={2.2} />
                      </span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="habit-templates-sheet__search-wrap shrink-0 px-4 pb-1 pt-0">
              <label className="habit-templates-search habit-templates-search--prominent">
                <Search className="habit-templates-search__icon" strokeWidth={2} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ex. cigarette, alcool, tiktok…"
                  className="habit-templates-search__input"
                />
              </label>
            </div>

            <LiquidGlassViewport
              bgImage={COUNTER_TEMPLATES_GLASS_BG}
              forceMode="blur"
              className="habit-templates-glass-viewport min-h-0 flex-1"
            >
              <div className="habit-templates-sheet__body min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                <LiquidGlassButton
                  type="button"
                  layout="card"
                  onClick={() => {
                    setIsCustom(true);
                    setSelected(null);
                    setStep("custom");
                  }}
                  className="habit-templates-custom-card habit-templates-liquid-glass-card"
                >
                  <span className="flex w-full items-center gap-3">
                    <span className="habit-templates-custom-card__icon" aria-hidden>
                      <Plus className="h-5 w-5" strokeWidth={2.5} />
                    </span>
                    <span className="min-w-0 flex-1 text-left">
                      <span className="habit-templates-custom-card__title block">
                        Compteur personnalisé
                      </span>
                      <span className="habit-templates-custom-card__hint block">
                        Choisis ton propre nom et emoji
                      </span>
                    </span>
                    <ChevronRight
                      className="habit-templates-custom-card__chevron shrink-0"
                      strokeWidth={2}
                    />
                  </span>
                </LiquidGlassButton>

                {grouped.length === 0 ? (
                  <p className="habit-templates-empty">Aucun résultat</p>
                ) : (
                  grouped.map(({ section, items }) => (
                    <section key={section} className="habit-templates-section">
                      <p className="habit-templates-section__label">{section}</p>
                      <ul className="habit-templates-list">
                        {items.map((t) => {
                          const RowIcon = getQuitCounterTemplateIcon(t);
                          return (
                          <li key={t.id} className="habit-templates-row">
                            <LiquidGlassButton
                              type="button"
                              layout="card"
                              onClick={() => selectTemplate(t)}
                              aria-label={`Ajouter ${t.name}`}
                              className="habit-templates-row__glass habit-templates-liquid-glass-card min-h-0 w-full rounded-[18px] px-4 py-0"
                            >
                              <span className="flex w-full items-center gap-3">
                                <span className="counter-templates-row__icon" aria-hidden>
                                  <RowIcon strokeWidth={2.2} />
                                </span>
                                <span className="min-w-0 flex-1 text-left">
                                  <span className="habit-templates-row__name block truncate">
                                    {t.name}
                                  </span>
                                  <span className="counter-templates-row__meta">
                                    {QUIT_COUNTER_CATEGORY_LABELS[t.category]}
                                  </span>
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
              </div>
            </LiquidGlassViewport>
          </div>
        </AppSheetBody>
      ) : (
        <AppSheetBody expanded className="flex w-full flex-col overflow-hidden rounded-t-[32px]">
          {step === "custom" ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <CounterSheetHeader
                title="Compteur personnalisé"
                subtitle="Donne un nom à ce que tu veux arrêter ou réduire."
                onBack={() => {
                  setIsCustom(false);
                  setStep("pick");
                }}
              />
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                <div className="mt-1 flex gap-2">
                  <input
                    value={customCounterEmoji}
                    onChange={(e) => setCustomCounterEmoji(e.target.value)}
                    maxLength={2}
                    className={`${glassInputClass} w-16 text-center text-xl`}
                    placeholder="⭐"
                    aria-label="Emoji"
                  />
                  <input
                    value={customCounterName}
                    onChange={(e) => setCustomCounterName(e.target.value)}
                    maxLength={60}
                    placeholder="Ex. Grignotage nocturne"
                    className={`${glassInputClass} min-w-0 flex-1 placeholder:text-neutral-500`}
                    aria-label="Nom du compteur"
                    autoFocus
                  />
                </div>
                {err ? <InlineAlert message={err} /> : null}
              </div>
              <div className="shrink-0 space-y-2 px-4 pb-8 pt-2">
                <button
                  type="button"
                  disabled={customCounterName.trim().length < 2}
                  onClick={() => {
                    setErr(null);
                    setStep("visibility");
                  }}
                  className="glass-primary w-full rounded-2xl py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  Continuer
                </button>
              </div>
            </div>
          ) : null}

          {step === "visibility" && (selected || isCustom) ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <CounterSheetHeader
                title={displayName}
                subtitle="Comment l'afficher ?"
                onBack={() => setStep(isCustom ? "custom" : "pick")}
              />
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                <div className="mt-1 flex items-center gap-3">
                  <span className="text-3xl" aria-hidden>
                    {displayEmoji}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDiscrete(false);
                      setStep("confirm");
                    }}
                    className="counter-modal-choice-card counter-modal-choice-card--primary"
                  >
                    <p className="text-sm font-semibold text-white">Visible</p>
                    <p className="mt-1 text-xs text-muted">
                      Nom et emoji affichés normalement sur l&apos;écran Compteurs.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsDiscrete(true);
                      setStep("confirm");
                    }}
                    className="counter-modal-choice-card"
                  >
                    <p className="text-sm font-semibold text-white">Discret 🔒</p>
                    <p className="mt-1 text-xs text-muted">
                      Libellé neutre — idéal pour les sujets sensibles.
                    </p>
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {step === "confirm" && (selected || isCustom) ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <CounterSheetHeader
                title="C'est parti"
                subtitle={
                  isDiscrete
                    ? "Ton compteur démarre en mode discret."
                    : `Tu arrêtes « ${displayName} » maintenant.`
                }
                onBack={() => setStep("visibility")}
              />
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                {isDiscrete ? (
                  <input
                    value={discreteLabel}
                    onChange={(e) => setDiscreteLabel(e.target.value)}
                    placeholder="Nom privé (optionnel)"
                    className={`${glassInputClass} mt-1 placeholder:text-neutral-500`}
                  />
                ) : null}
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-center text-xs text-muted">Aperçu</p>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <span className="text-2xl">{isDiscrete ? "🔒" : displayEmoji}</span>
                    <span className="font-semibold text-white">
                      {isDiscrete ? discreteLabel.trim() || "Compteur privé" : displayName}
                    </span>
                  </div>
                </div>
                {err ? <InlineAlert message={err} /> : null}
              </div>
              <div className="shrink-0 space-y-2 px-4 pb-8 pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void submit()}
                  className="glass-primary w-full rounded-2xl py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  {loading ? "Création…" : "Démarrer le compteur"}
                </button>
                <button
                  type="button"
                  onClick={() => setStep("visibility")}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-medium text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Retour
                </button>
              </div>
            </div>
          ) : null}
        </AppSheetBody>
      )}
    </div>,
    document.body,
  );
}
