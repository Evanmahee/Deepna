"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { DataExportSheet } from "@/components/settings/DataExportSheet";
import { DeleteAccountSheet } from "@/components/settings/DeleteAccountSheet";
import {
  SettingsCard,
  SettingsChevron,
  SettingsIcon,
  SettingsRow,
  SettingsSection,
} from "@/components/settings/SettingsIos";
import {
  formatLastExportLabel,
  readLastExportAt,
} from "@/lib/data-export";
import {
  PRIVACY_DATA_SECTIONS,
  PRIVACY_LEGAL_NOTE,
} from "@/lib/privacy-data-copy";
import {
  isSettingsFromProfile,
} from "@/lib/profile-settings-nav";

export function SettingsPrivacyClient() {
  const searchParams = useSearchParams();
  const fromProfile = isSettingsFromProfile(searchParams.get("from"));

  const widgetsHref = fromProfile ? "/settings/widgets?from=profile" : "/settings/widgets";

  const [exportOpen, setExportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [lastExportSubtitle, setLastExportSubtitle] = useState(() => {
    const label = formatLastExportLabel(readLastExportAt());
    return label ? `Dernier export : ${label}` : undefined;
  });

  return (
    <div className="privacy-settings settings-ios-page pb-28 pt-2">
      <p className="privacy-settings__intro">
        Comprendre ce qui reste sur ton appareil, ce qui est synchronisé, et comment gérer tes
        données. Cette page est informative — les textes juridiques complets restent séparés.
      </p>

      {PRIVACY_DATA_SECTIONS.map((section) => (
        <SettingsSection key={section.id} title={section.title}>
          <SettingsCard>
            <div className="privacy-settings__block">
              {section.intro ? (
                <p className="privacy-settings__block-intro">{section.intro}</p>
              ) : null}
              <ul className="privacy-settings__list">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="privacy-settings__list-item">
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          </SettingsCard>
        </SettingsSection>
      ))}

      <SettingsSection title="Actions">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="📋" tone="teal" />}
            label="Exporter mes données"
            subtitle={lastExportSubtitle ?? "Télécharger une copie JSON"}
            trailing={<SettingsChevron />}
            onClick={() => setExportOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🗑️" tone="red" />}
            label="Supprimer mon compte"
            subtitle="Suppression définitive du compte"
            trailing={<SettingsChevron />}
            onClick={() => setDeleteOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📱" tone="cyan" />}
            label="Configurer les widgets"
            subtitle="Jetons et affichage"
            trailing={<SettingsChevron />}
            href={widgetsHref}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🔒" tone="gray" />}
            label="Politique de confidentialité"
            subtitle="Texte juridique complet"
            trailing={<SettingsChevron />}
            href="/legal/privacy"
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📄" tone="indigo" />}
            label="Conditions d'utilisation"
            subtitle="Texte juridique complet"
            trailing={<SettingsChevron />}
            href="/legal/terms"
          />
        </SettingsCard>
      </SettingsSection>

      <p className="privacy-settings__legal-note">{PRIVACY_LEGAL_NOTE}</p>

      <DataExportSheet
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onSuccess={() => {
          const label = formatLastExportLabel(readLastExportAt());
          if (label) setLastExportSubtitle(`Dernier export : ${label}`);
        }}
      />
      <DeleteAccountSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onExport={() => {
          setDeleteOpen(false);
          setExportOpen(true);
        }}
      />
    </div>
  );
}
