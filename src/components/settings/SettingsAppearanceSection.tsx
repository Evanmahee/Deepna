"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppearanceModeSheet } from "@/components/settings/AppearanceModeSheet";
import {
  SettingsCard,
  SettingsChevron,
  SettingsIcon,
  SettingsPickerValue,
  SettingsRow,
  SettingsSection,
  SettingsValue,
} from "@/components/settings/SettingsIos";
import { SortHabitsModal } from "@/components/today/SortHabitsModal";
import {
  COLOR_SCHEME_PREF_EVENT,
  colorSchemePreferenceLabel,
  readColorSchemePreference,
  resolveColorScheme,
  resolvedColorSchemeLabel,
  type ColorSchemePreference,
  type ResolvedColorScheme,
} from "@/lib/color-scheme-prefs";
import {
  HABIT_SORT_PREFS_EVENT,
  habitSortModeLabel,
  readHabitSortPrefs,
} from "@/lib/habit-sort-prefs";

type SettingsAppearanceSectionProps = {
  onSoon?: (message: string) => void;
  onOpenSort?: () => void;
};

export function SettingsAppearanceSection({
  onSoon,
  onOpenSort,
}: SettingsAppearanceSectionProps) {
  const router = useRouter();
  const [sortPrefs, setSortPrefs] = useState(readHabitSortPrefs);
  const [sortModalOpen, setSortModalOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [colorPref, setColorPref] = useState<ColorSchemePreference>(() =>
    readColorSchemePreference(),
  );
  const [resolvedScheme, setResolvedScheme] = useState<ResolvedColorScheme>(() =>
    resolveColorScheme(readColorSchemePreference()),
  );

  useEffect(() => {
    const refreshSort = () => setSortPrefs(readHabitSortPrefs());
    const refreshTheme = () => {
      const pref = readColorSchemePreference();
      setColorPref(pref);
      setResolvedScheme(resolveColorScheme(pref));
    };
    window.addEventListener(HABIT_SORT_PREFS_EVENT, refreshSort);
    window.addEventListener(COLOR_SCHEME_PREF_EVENT, refreshTheme);
    return () => {
      window.removeEventListener(HABIT_SORT_PREFS_EVENT, refreshSort);
      window.removeEventListener(COLOR_SCHEME_PREF_EVENT, refreshTheme);
    };
  }, []);

  function soon(label: string) {
    onSoon?.(`${label} — bientôt disponible.`);
  }

  function openSort() {
    if (onOpenSort) {
      onOpenSort();
      return;
    }
    router.push("/settings?sort=1");
  }

  return (
    <>
      <SettingsSection title="Apparence">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="◐" tone="blue" />}
            label="Apparence"
            trailing={
              <>
                <SettingsPickerValue
                  value={colorSchemePreferenceLabel(colorPref)}
                />
                <SettingsChevron />
              </>
            }
            onClick={() => setAppearanceOpen(true)}
          />
          <SettingsRow
            icon={
              <SettingsIcon
                emoji={resolvedScheme === "light" ? "☀️" : "🌙"}
                tone={resolvedScheme === "light" ? "yellow" : "indigo"}
              />
            }
            label="Thème"
            trailing={
              <>
                <SettingsValue>
                  {resolvedColorSchemeLabel(resolvedScheme)}
                </SettingsValue>
                <span
                  className={[
                    "h-5 w-5 rounded-full shadow-sm",
                    resolvedScheme === "light"
                      ? "bg-[#FFD60A] shadow-[0_0_8px_rgba(255,214,10,0.45)]"
                      : "bg-primary shadow-[0_0_8px_rgba(77,159,255,0.45)]",
                  ].join(" ")}
                  aria-hidden
                />
              </>
            }
            onClick={() => setAppearanceOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="❓" tone="red" />}
            label="Icône de l'app"
            trailing={<SettingsChevron />}
            onClick={() => soon("Icône de l'app")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="↕️" tone="green" />}
            label="Trier"
            trailing={
              <>
                <SettingsValue>{habitSortModeLabel(sortPrefs.mode)}</SettingsValue>
                <SettingsChevron />
              </>
            }
            onClick={openSort}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="⋯" tone="purple" />}
            label="Plus"
            trailing={<SettingsChevron />}
            onClick={() => soon("Plus")}
          />
        </SettingsCard>
      </SettingsSection>

      <AppearanceModeSheet
        open={appearanceOpen}
        value={colorPref}
        onClose={() => setAppearanceOpen(false)}
        onChange={setColorPref}
      />

      <SortHabitsModal open={sortModalOpen} onClose={() => setSortModalOpen(false)} />
    </>
  );
}
