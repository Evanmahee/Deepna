"use client";

import { SettingsAppearanceSection } from "@/components/settings/SettingsAppearanceSection";
import { SettingsDayStartClient } from "@/components/settings/SettingsDayStartClient";
import { SettingsPastelsDisplayClient } from "@/components/settings/SettingsPastelsDisplayClient";

type ProfileSettingsExperienceViewProps = {
  onOpenSort?: () => void;
};

/** Contenu de la case « Apparence » dans la feuille Profil — sous-ensemble Expérience. */
export function ProfileSettingsExperienceView({
  onOpenSort,
}: ProfileSettingsExperienceViewProps) {
  return (
    <>
      <SettingsAppearanceSection variant="experience" onOpenSort={onOpenSort} />
      <SettingsDayStartClient />
      <SettingsPastelsDisplayClient showSortLink={false} />
    </>
  );
}
