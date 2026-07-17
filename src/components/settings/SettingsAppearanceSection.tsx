"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { hardNavigate } from "@/lib/auth-session";
import { isNativeApp } from "@/lib/capacitor";
import { AppIconHelpSheet } from "@/components/settings/AppIconHelpSheet";
import { AppearanceSegmented } from "@/components/settings/AppearanceSegmented";
import { AppearanceThemePicker } from "@/components/settings/AppearanceThemePicker";
import {
  SettingsCard,
  SettingsChevron,
  SettingsFootnote,
  SettingsIcon,
  SettingsIosSwitch,
  SettingsRow,
  SettingsSection,
  SettingsValue,
} from "@/components/settings/SettingsIos";
import { SortHabitsModal } from "@/components/today/SortHabitsModal";
import {
  APPEARANCE_PREFS_EVENT,
  canToggleReduceMotion,
  glassContrastLabel,
  readGlassContrastPreference,
  readReduceMotionPreference,
  readWallpaperIntensityPreference,
  systemPrefersReducedMotion,
  wallpaperIntensityLabel,
  writeGlassContrastPreference,
  writeReduceMotionPreference,
  writeWallpaperIntensityPreference,
  type GlassContrastPreference,
  type WallpaperIntensityPreference,
} from "@/lib/appearance-prefs";
import {
  COLOR_SCHEME_PREF_EVENT,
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
import {
  isSettingsFromProfile,
  settingsHref,
} from "@/lib/profile-settings-nav";

type SettingsAppearanceSectionProps = {
  onOpenSort?: () => void;
  /** Feuille Profil : sans tri des habitudes. */
  variant?: "full" | "experience";
};

const GLASS_OPTIONS: GlassContrastPreference[] = ["soft", "standard", "enhanced"];
const WALLPAPER_OPTIONS: WallpaperIntensityPreference[] = [
  "discrete",
  "normal",
  "visible",
];

export function SettingsAppearanceSection({
  onOpenSort,
  variant = "full",
}: SettingsAppearanceSectionProps) {
  const searchParams = useSearchParams();
  const fromProfile = isSettingsFromProfile(searchParams.get("from"));
  const [sortPrefs, setSortPrefs] = useState(readHabitSortPrefs);
  const [sortModalOpen, setSortModalOpen] = useState(false);
  const [appIconHelpOpen, setAppIconHelpOpen] = useState(false);
  const [showPwaHomeTip] = useState(() => !isNativeApp());
  const [colorPref, setColorPref] = useState<ColorSchemePreference>(() =>
    readColorSchemePreference(),
  );
  const [resolvedScheme, setResolvedScheme] = useState<ResolvedColorScheme>(() =>
    resolveColorScheme(readColorSchemePreference()),
  );
  const [glassContrast, setGlassContrast] = useState<GlassContrastPreference>(() =>
    readGlassContrastPreference(),
  );
  const [wallpaperIntensity, setWallpaperIntensity] =
    useState<WallpaperIntensityPreference>(() => readWallpaperIntensityPreference());
  const [reduceMotion, setReduceMotion] = useState(() => readReduceMotionPreference());
  const [systemMotionReduced, setSystemMotionReduced] = useState(() =>
    systemPrefersReducedMotion(),
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => setSystemMotionReduced(media.matches);
    media.addEventListener("change", onMotionChange);

    const refreshSort = () => setSortPrefs(readHabitSortPrefs());
    const refreshTheme = () => {
      const pref = readColorSchemePreference();
      setColorPref(pref);
      setResolvedScheme(resolveColorScheme(pref));
    };
    const refreshAppearance = () => {
      setGlassContrast(readGlassContrastPreference());
      setWallpaperIntensity(readWallpaperIntensityPreference());
      setReduceMotion(readReduceMotionPreference());
      setSystemMotionReduced(systemPrefersReducedMotion());
    };

    window.addEventListener(HABIT_SORT_PREFS_EVENT, refreshSort);
    window.addEventListener(COLOR_SCHEME_PREF_EVENT, refreshTheme);
    window.addEventListener(APPEARANCE_PREFS_EVENT, refreshAppearance);
    return () => {
      media.removeEventListener("change", onMotionChange);
      window.removeEventListener(HABIT_SORT_PREFS_EVENT, refreshSort);
      window.removeEventListener(COLOR_SCHEME_PREF_EVENT, refreshTheme);
      window.removeEventListener(APPEARANCE_PREFS_EVENT, refreshAppearance);
    };
  }, []);

  function openSort() {
    if (onOpenSort) {
      onOpenSort();
      return;
    }
    hardNavigate(settingsHref({ sort: true, fromProfile }));
  }

  const motionLocked = systemMotionReduced || !canToggleReduceMotion();
  const motionEffective = motionLocked || reduceMotion;

  return (
    <>
      <SettingsSection title="Mode d'apparence">
        <AppearanceThemePicker value={colorPref} onChange={setColorPref} />
        <SettingsFootnote>
          Thème actif : {resolvedColorSchemeLabel(resolvedScheme)}
          {colorPref === "system" ? " (automatique)" : ""}
        </SettingsFootnote>
      </SettingsSection>

      <SettingsSection title="Effet Liquid Glass">
        <SettingsCard>
          <div className="px-3 py-3">
            <p className="mb-2 text-sm font-medium text-white">Contraste du verre</p>
            <p className="mb-3 text-xs text-neutral-500">
              Flou, reflets et saturation des surfaces glass.
            </p>
            <AppearanceSegmented
              aria-label="Contraste du verre"
              value={glassContrast}
              options={GLASS_OPTIONS.map((value) => ({
                value,
                label: glassContrastLabel(value),
              }))}
              onChange={(next) => {
                setGlassContrast(next);
                writeGlassContrastPreference(next);
              }}
            />
          </div>
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Wallpaper">
        <SettingsCard>
          <div className="px-3 py-3">
            <p className="mb-2 text-sm font-medium text-white">Intensité du wallpaper</p>
            <p className="mb-3 text-xs text-neutral-500">
              Visibilité du fond marbre sur les écrans clairs.
            </p>
            <AppearanceSegmented
              aria-label="Intensité du wallpaper"
              value={wallpaperIntensity}
              options={WALLPAPER_OPTIONS.map((value) => ({
                value,
                label: wallpaperIntensityLabel(value),
              }))}
              onChange={(next) => {
                setWallpaperIntensity(next);
                writeWallpaperIntensityPreference(next);
              }}
            />
          </div>
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Mouvement">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🎞️" tone="purple" />}
            label="Réduire les animations"
            subtitle={
              systemMotionReduced
                ? "Réduit par ton appareil (accessibilité)"
                : "Transitions et effets visuels"
            }
            trailing={
              <SettingsIosSwitch
                label="Réduire les animations"
                checked={motionEffective}
                disabled={motionLocked}
                onChange={(enabled) => {
                  if (motionLocked) return;
                  setReduceMotion(enabled);
                  writeReduceMotionPreference(enabled);
                }}
              />
            }
          />
        </SettingsCard>
        {systemMotionReduced ? (
          <SettingsFootnote>
            prefers-reduced-motion est actif — les animations restent désactivées.
          </SettingsFootnote>
        ) : null}
      </SettingsSection>

      {showPwaHomeTip ? (
        <SettingsSection title="Accès rapide">
          <SettingsCard>
            <SettingsRow
              icon={<SettingsIcon emoji="📲" tone="blue" />}
              label="Ajouter Deepna à l'écran d'accueil"
              subtitle="Raccourci Safari — pas un changement d'icône native"
              trailing={<SettingsChevron />}
              onClick={() => setAppIconHelpOpen(true)}
            />
          </SettingsCard>
        </SettingsSection>
      ) : null}

      {variant === "full" ? (
        <SettingsSection title="Organisation">
          <SettingsCard>
            <SettingsRow
              icon={<SettingsIcon emoji="↕️" tone="green" />}
              label="Tri et affichage"
              subtitle="Ordre, visibilité et groupes sur Aujourd'hui"
              trailing={
                <>
                  <SettingsValue>{habitSortModeLabel(sortPrefs.mode)}</SettingsValue>
                  <SettingsChevron />
                </>
              }
              onClick={openSort}
            />
          </SettingsCard>
        </SettingsSection>
      ) : null}

      <AppIconHelpSheet
        open={appIconHelpOpen}
        onClose={() => setAppIconHelpOpen(false)}
      />

      <SortHabitsModal open={sortModalOpen} onClose={() => setSortModalOpen(false)} />
    </>
  );
}
