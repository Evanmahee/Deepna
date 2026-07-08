"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import {
  habitSortModeLabel,
  patchHabitSortPrefs,
  readHabitSortPrefs,
  type HabitSortMode,
  type HabitSortPrefs,
} from "@/lib/habit-sort-prefs";
import {
  SettingsCard,
  SettingsFootnote,
  SettingsIcon,
  SettingsRow,
  SettingsSection,
} from "@/components/settings/SettingsIos";

type HabitSortSettingsClientProps = {
  onReorder?: () => void;
};

function IosSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-state={checked ? "on" : "off"}
      className="ios-switch"
      onClick={() => onChange(!checked)}
    >
      <span className="ios-switch-thumb" />
    </button>
  );
}

const SORT_MODES: Array<{
  mode: HabitSortMode;
  emoji: string;
  tone: "blue" | "green" | "purple" | "orange";
  description: string;
}> = [
  {
    mode: "default",
    emoji: "☰",
    tone: "blue",
    description: "Trier les habitudes selon un ordre défini par l'utilisateur",
  },
  {
    mode: "progress",
    emoji: "≡",
    tone: "purple",
    description: "Trier les habitudes en fonction de l'état d'avancement",
  },
  {
    mode: "completed_last",
    emoji: "⇣",
    tone: "green",
    description:
      "Garder les habitudes non terminées au-dessus des habitudes terminées",
  },
];

export function HabitSortSettingsClient({
  onReorder,
}: HabitSortSettingsClientProps) {
  const [prefs, setPrefs] = useState<HabitSortPrefs>(() => readHabitSortPrefs());

  function update(patch: Partial<HabitSortPrefs>) {
    setPrefs(patchHabitSortPrefs(patch));
  }

  return (
    <div className="settings-ios-page">
      <SettingsSection title="Ordre">
        <SettingsCard>
          {SORT_MODES.map((item) => {
            const active = prefs.mode === item.mode;
            return (
              <SettingsRow
                key={item.mode}
                icon={<SettingsIcon emoji={item.emoji} tone={item.tone} />}
                label={habitSortModeLabel(item.mode)}
                onClick={() => update({ mode: item.mode })}
                trailing={
                  active ? (
                    <Check className="h-5 w-5 text-primary" strokeWidth={2.5} />
                  ) : null
                }
              />
            );
          })}
          {onReorder ? (
            <SettingsRow
              icon={<SettingsIcon emoji="✋" tone="orange" />}
              label="Réorganiser manuellement"
              onClick={onReorder}
            />
          ) : null}
        </SettingsCard>
        {SORT_MODES.map((item) =>
          prefs.mode === item.mode ? (
            <SettingsFootnote key={`fn-${item.mode}`}>{item.description}</SettingsFootnote>
          ) : null,
        )}
      </SettingsSection>

      <SettingsSection title="Affichage">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="✓" tone="green" />}
            label="Masquer les habitudes terminées"
            trailing={
              <IosSwitch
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
              <IosSwitch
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
              <IosSwitch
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
              <IosSwitch
                label="Fermer les groupes terminés"
                checked={prefs.closeCompletedGroups}
                onChange={(v) => update({ closeCompletedGroups: v })}
              />
            }
          />
        </SettingsCard>
        <SettingsFootnote>
          Masquer les habitudes terminées de la liste du jour
        </SettingsFootnote>
        <SettingsFootnote>
          Masquer les habitudes échouées de la liste du jour
        </SettingsFootnote>
        <SettingsFootnote>
          Masquer les habitudes sautées de la liste des jours
        </SettingsFootnote>
        <SettingsFootnote>
          Fermer automatiquement le groupe une fois terminé
        </SettingsFootnote>
      </SettingsSection>
    </div>
  );
}
