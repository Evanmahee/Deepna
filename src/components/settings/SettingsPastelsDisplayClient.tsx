"use client";

import { useState } from "react";
import {
  SettingsCard,
  SettingsChevron,
  SettingsFootnote,
  SettingsIcon,
  SettingsIosSwitch,
  SettingsRow,
  SettingsSection,
} from "@/components/settings/SettingsIos";
import { PASTEL_COLORS_KEY, writePastelColorsEnabled } from "@/lib/pastel-colors-prefs";
import { readSettingsLocalBool } from "@/lib/settings-experience-prefs";

export function SettingsPastelsDisplayClient({
  showSortLink = true,
}: {
  showSortLink?: boolean;
}) {
  const [pastelColors, setPastelColors] = useState(() =>
    readSettingsLocalBool(PASTEL_COLORS_KEY, true),
  );

  return (
    <>
      <SettingsSection title="Pastilles">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🔔" tone="yellow" />}
            label="Pastilles colorées"
            trailing={
              <SettingsIosSwitch
                label="Pastilles colorées"
                checked={pastelColors}
                onChange={(v) => {
                  setPastelColors(v);
                  writePastelColorsEnabled(v);
                }}
              />
            }
          />
        </SettingsCard>
        <SettingsFootnote>
          Teintes pastel sur les cartes habitudes et sections d&apos;Aujourd&apos;hui.
        </SettingsFootnote>
      </SettingsSection>

      {showSortLink ? (
        <SettingsSection title="Affichage des habitudes">
          <SettingsCard>
            <SettingsRow
              icon={<SettingsIcon emoji="↕️" tone="green" />}
              label="Tri et affichage"
              subtitle="Ordre, visibilité et groupes sur Aujourd'hui"
              trailing={<SettingsChevron />}
              href="/settings?sort=1"
            />
          </SettingsCard>
        </SettingsSection>
      ) : null}
    </>
  );
}
