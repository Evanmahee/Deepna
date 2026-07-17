"use client";

import { useState } from "react";
import {
  SettingsCard,
  SettingsFootnote,
  SettingsIcon,
  SettingsIosSwitch,
  SettingsRow,
  SettingsSection,
  SettingsTimePill,
} from "@/components/settings/SettingsIos";
import {
  DAY_START_KEY,
  FUTURE_DATES_KEY,
  readSettingsLocalBool,
  readSettingsLocalString,
} from "@/lib/settings-experience-prefs";

export function SettingsDayStartClient() {
  const [dayStart, setDayStart] = useState(() =>
    readSettingsLocalString(DAY_START_KEY, "04:00"),
  );
  const [futureDates, setFutureDates] = useState(() =>
    readSettingsLocalBool(FUTURE_DATES_KEY, false),
  );

  return (
    <>
      <SettingsSection title="Début de journée">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🕐" tone="blue" />}
            label="La journée commence à"
            trailing={
              <SettingsTimePill
                value={dayStart}
                onChange={(v) => {
                  setDayStart(v);
                  window.localStorage.setItem(DAY_START_KEY, v);
                }}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📆" tone="teal" />}
            label="Activer les dates futures"
            trailing={
              <SettingsIosSwitch
                label="Dates futures"
                checked={futureDates}
                onChange={(v) => {
                  setFutureDates(v);
                  window.localStorage.setItem(FUTURE_DATES_KEY, v ? "1" : "0");
                }}
              />
            }
          />
        </SettingsCard>
        <SettingsFootnote>
          Définit à partir de quelle heure une nouvelle journée commence sur Aujourd&apos;hui.
        </SettingsFootnote>
        <SettingsFootnote>
          Permet d&apos;enregistrer des habitudes pour des dates futures.
        </SettingsFootnote>
      </SettingsSection>
    </>
  );
}
