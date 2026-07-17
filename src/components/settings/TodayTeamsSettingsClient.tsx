"use client";

import { useEffect, useState } from "react";
import {
  SettingsCard,
  SettingsFootnote,
  SettingsIcon,
  SettingsIosSwitch,
  SettingsRow,
  SettingsSection,
} from "@/components/settings/SettingsIos";
import {
  patchTodayTeamsPrefs,
  readTodayTeamsPrefs,
  TEAMS_PREF_EVENT,
  type TodayTeamsPrefs,
} from "@/lib/today-teams-prefs";

function TeamsSectionPreview({ prefs }: { prefs: TodayTeamsPrefs }) {
  const expanded = prefs.showSection && prefs.defaultExpanded;

  return (
    <div
      className={[
        "today-teams-settings__preview",
        prefs.showSection ? "" : "today-teams-settings__preview--hidden",
      ].join(" ")}
      aria-hidden
    >
      <p className="today-teams-settings__preview-label">Aperçu</p>
      <p className="today-teams-settings__preview-section">
        <span>{expanded ? "▾" : "▸"}</span>
        <span>⚡ Équipes</span>
      </p>
      {prefs.showSection && expanded && prefs.showCollectiveMotivation ? (
        <div className="today-teams-settings__preview-ranks">
          <div className="today-teams-settings__preview-rank">
            <div className="today-teams-settings__preview-rank-bar">
              <span
                className="today-teams-settings__preview-rank-fill"
                style={{ width: "72%" }}
              />
            </div>
            <span className="today-teams-settings__preview-rank-pct">72%</span>
          </div>
          <div className="today-teams-settings__preview-rank">
            <div className="today-teams-settings__preview-rank-bar">
              <span
                className="today-teams-settings__preview-rank-fill"
                style={{ width: "45%" }}
              />
            </div>
            <span className="today-teams-settings__preview-rank-pct">45%</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function todayTeamsPrefsSummary(prefs: TodayTeamsPrefs): string {
  if (!prefs.showSection) return "Masquée";
  if (prefs.defaultExpanded) return "Dépliées";
  return "Repliées";
}

export function TodayTeamsSettingsClient() {
  const [prefs, setPrefs] = useState<TodayTeamsPrefs>(() => readTodayTeamsPrefs());

  useEffect(() => {
    const refresh = () => setPrefs(readTodayTeamsPrefs());
    window.addEventListener(TEAMS_PREF_EVENT, refresh);
    return () => window.removeEventListener(TEAMS_PREF_EVENT, refresh);
  }, []);

  function update(patch: Partial<TodayTeamsPrefs>) {
    setPrefs(patchTodayTeamsPrefs(patch));
  }

  return (
    <div className="settings-ios-page pb-28">
      <TeamsSectionPreview prefs={prefs} />

      <SettingsSection title="Affichage sur Aujourd'hui">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="⚡" tone="indigo" />}
            label="Afficher la section Équipes"
            subtitle="Affiche ou masque le bloc Équipes en haut de l'écran du jour."
            trailing={
              <SettingsIosSwitch
                label="Afficher la section Équipes"
                checked={prefs.showSection}
                onChange={(v) => update({ showSection: v })}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="▾" tone="blue" />}
            label="Ouvrir les équipes par défaut"
            subtitle="Déplie la section et chaque carte équipe à l'ouverture de la page."
            disabled={!prefs.showSection}
            trailing={
              <SettingsIosSwitch
                label="Ouvrir les équipes par défaut"
                checked={prefs.defaultExpanded}
                disabled={!prefs.showSection}
                onChange={(v) => update({ defaultExpanded: v })}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📊" tone="purple" />}
            label="Afficher la motivation collective"
            subtitle="Montre le classement du jour avec la progression de chaque membre."
            disabled={!prefs.showSection}
            trailing={
              <SettingsIosSwitch
                label="Afficher la motivation collective"
                checked={prefs.showCollectiveMotivation}
                disabled={!prefs.showSection}
                onChange={(v) => update({ showCollectiveMotivation: v })}
              />
            }
          />
        </SettingsCard>
        <SettingsFootnote>
          Ces réglages ne modifient pas tes équipes ni leurs partages. Elles
          restent accessibles depuis Partage.
        </SettingsFootnote>
      </SettingsSection>
    </div>
  );
}
