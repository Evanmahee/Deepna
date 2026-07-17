"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, GripVertical, RotateCcw } from "lucide-react";
import {
  habitSortModeDescription,
  habitSortModeSettingsTitle,
  HABIT_SORT_MODE_OPTIONS,
  patchHabitSortPrefs,
  readHabitSortPrefs,
  type HabitSortMode,
  type HabitSortPrefs,
} from "@/lib/habit-sort-prefs";
import {
  fetchHabitOrderPreview,
  HABITS_ORDER_CHANGED_EVENT,
  resetHabitsCustomOrder,
  type HabitOrderPreviewItem,
} from "@/lib/habit-order-preview";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import {
  SettingsCard,
  SettingsFootnote,
  SettingsIcon,
  SettingsIosSwitch,
  SettingsRow,
  SettingsSection,
} from "@/components/settings/SettingsIos";

type HabitSortSettingsClientProps = {
  onReorder?: () => void;
};

const SORT_MODE_PREVIEWS: Record<HabitSortMode, Array<"default" | "accent">> = {
  default: ["accent", "default", "default"],
  progress: ["default", "accent", "accent"],
  completed_last: ["accent", "accent", "default"],
};

function SortModePreview({ bars }: { bars: Array<"default" | "accent"> }) {
  return (
    <span className="habit-sort-mode-card__preview" aria-hidden>
      {bars.map((tone, i) => (
        <span
          key={i}
          className={[
            "habit-sort-mode-card__bar",
            tone === "accent" ? "habit-sort-mode-card__bar--accent" : "",
          ].join(" ")}
        />
      ))}
    </span>
  );
}

export function HabitSortSettingsClient({
  onReorder,
}: HabitSortSettingsClientProps) {
  const router = useRouter();
  const [prefs, setPrefs] = useState<HabitSortPrefs>(() => readHabitSortPrefs());
  const [preview, setPreview] = useState<HabitOrderPreviewItem[]>([]);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [resetErr, setResetErr] = useState<string | null>(null);

  const refreshPreview = useCallback(async () => {
    setPreviewLoading(true);
    try {
      const items = await fetchHabitOrderPreview(8);
      setPreview(items);
    } catch {
      setPreview([]);
    } finally {
      setPreviewLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPreview();
    const onOrderChanged = () => void refreshPreview();
    window.addEventListener(HABITS_ORDER_CHANGED_EVENT, onOrderChanged);
    return () => {
      window.removeEventListener(HABITS_ORDER_CHANGED_EVENT, onOrderChanged);
    };
  }, [refreshPreview]);

  function update(patch: Partial<HabitSortPrefs>) {
    setPrefs(patchHabitSortPrefs(patch));
  }

  async function handleResetOrder() {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        "Réinitialiser l'ordre des habitudes et des groupes par ordre alphabétique ? Votre organisation manuelle sera remplacée.",
      )
    ) {
      return;
    }

    setResetting(true);
    setResetErr(null);
    try {
      await resetHabitsCustomOrder();
      await refreshPreview();
      router.refresh();
    } catch (e) {
      setResetErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="settings-ios-page pb-28">
      <SettingsSection title="Ordre automatique">
        <div className="habit-sort-mode-grid">
          {HABIT_SORT_MODE_OPTIONS.map((mode) => {
            const active = prefs.mode === mode;
            return (
              <button
                key={mode}
                type="button"
                className={[
                  "habit-sort-mode-card",
                  active ? "habit-sort-mode-card--active" : "",
                ].join(" ")}
                aria-pressed={active}
                onClick={() => update({ mode })}
              >
                <span className="habit-sort-mode-card__text">
                  <p className="habit-sort-mode-card__title">
                    {habitSortModeSettingsTitle(mode)}
                  </p>
                  <p className="habit-sort-mode-card__desc">
                    {habitSortModeDescription(mode)}
                  </p>
                </span>
                <SortModePreview bars={SORT_MODE_PREVIEWS[mode]} />
                {active ? (
                  <Check
                    className="habit-sort-mode-card__check h-5 w-5 text-primary"
                    strokeWidth={2.5}
                    aria-hidden
                  />
                ) : null}
              </button>
            );
          })}
        </div>
        <SettingsFootnote>
          Un seul mode actif à la fois. Les changements s&apos;appliquent
          immédiatement sur Aujourd&apos;hui.
        </SettingsFootnote>
      </SettingsSection>

      <SettingsSection title="Visibilité">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="✓" tone="green" />}
            label="Masquer les habitudes terminées"
            trailing={
              <SettingsIosSwitch
                label="Masquer les habitudes terminées"
                checked={prefs.hideCompleted}
                onChange={(v) => update({ hideCompleted: v })}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="✕" tone="red" />}
            label="Masquer les habitudes échouées"
            trailing={
              <SettingsIosSwitch
                label="Masquer les habitudes échouées"
                checked={prefs.hideFailed}
                onChange={(v) => update({ hideFailed: v })}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="⏭" tone="orange" />}
            label="Masquer les habitudes sautées"
            trailing={
              <SettingsIosSwitch
                label="Masquer les habitudes sautées"
                checked={prefs.hideSkipped}
                onChange={(v) => update({ hideSkipped: v })}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="⇵" tone="blue" />}
            label="Fermer les groupes terminés"
            trailing={
              <SettingsIosSwitch
                label="Fermer les groupes terminés"
                checked={prefs.closeCompletedGroups}
                onChange={(v) => update({ closeCompletedGroups: v })}
              />
            }
          />
        </SettingsCard>
        <SettingsFootnote>
          Ces filtres masquent des éléments sur l&apos;écran Aujourd&apos;hui
          sans les supprimer.
        </SettingsFootnote>
      </SettingsSection>

      <SettingsSection title="Organisation manuelle">
        {previewLoading ? (
          <div className="habit-sort-order-preview">
            <p className="habit-sort-order-preview__empty">
              Chargement de l&apos;aperçu…
            </p>
          </div>
        ) : preview.length > 0 ? (
          <div className="habit-sort-order-preview">
            <p className="habit-sort-order-preview__label">Ordre actuel</p>
            <ol className="habit-sort-order-preview__list">
              {preview.map((item, idx) => (
                <li key={item.id} className="habit-sort-order-preview__item">
                  <span className="habit-sort-order-preview__index">
                    {idx + 1}
                  </span>
                  <HabitEmojiDisplay emoji={item.emoji} size={16} />
                  <span className="habit-sort-order-preview__name">
                    {item.name}
                    {item.groupTitle ? (
                      <span className="text-white/35">
                        {" "}
                        · {item.groupTitle}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div className="habit-sort-order-preview">
            <p className="habit-sort-order-preview__empty">
              Aucune habitude active. Créez-en une pour définir un ordre.
            </p>
          </div>
        )}

        {onReorder ? (
          <button
            type="button"
            className="habit-sort-action-card mt-3"
            onClick={onReorder}
          >
            <SettingsIcon emoji="✋" tone="indigo" />
            <span className="habit-sort-action-card__body">
              <p className="habit-sort-action-card__title">
                Réorganiser les habitudes et groupes
              </p>
              <p className="habit-sort-action-card__desc">
                Glisser-déposer pour ajuster l&apos;ordre personnalisé
              </p>
            </span>
            <GripVertical
              className="h-5 w-5 shrink-0 text-white/40"
              strokeWidth={2}
              aria-hidden
            />
          </button>
        ) : null}

        <button
          type="button"
          className="habit-sort-reset-btn mt-3"
          disabled={resetting || preview.length === 0}
          onClick={() => void handleResetOrder()}
        >
          <span className="inline-flex items-center justify-center gap-2">
            <RotateCcw className="h-4 w-4" strokeWidth={2.2} aria-hidden />
            {resetting ? "Réinitialisation…" : "Réinitialiser l'ordre"}
          </span>
        </button>
        {resetErr ? (
          <p className="settings-ios-footnote mt-2 text-[#ff8a82]">
            {resetErr}
          </p>
        ) : null}
        <SettingsFootnote>
          La réinitialisation trie par ordre alphabétique dans chaque groupe.
          Choisissez « Ordre personnalisé » pour l&apos;utiliser sur
          Aujourd&apos;hui.
        </SettingsFootnote>
      </SettingsSection>
    </div>
  );
}
