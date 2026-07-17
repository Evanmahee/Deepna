"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Palmtree,
  Palette,
  Settings,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AppearanceModeSheet } from "@/components/settings/AppearanceModeSheet";
import { SettingsNotificationsSection } from "@/components/settings/SettingsNotificationsSection";
import { SettingsVacationSheet } from "@/components/settings/SettingsVacationSheet";
import {
  COLOR_SCHEME_PREF_EVENT,
  colorSchemePreferenceLabel,
  readColorSchemePreference,
  type ColorSchemePreference,
} from "@/lib/color-scheme-prefs";
import { hardNavigate } from "@/lib/auth-session";
import { settingsHref } from "@/lib/profile-settings-nav";
import {
  readVacationModeEnabled,
  VACATION_MODE_EVENT,
} from "@/lib/vacation-mode-prefs";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type ProfileSettingsSheetProps = {
  open: boolean;
  onClose: () => void;
};

type SheetView = "menu" | "notifications";

type MenuItemId = "appearance" | "notifications" | "vacation" | "all";

type MenuItem = {
  id: MenuItemId;
  label: string;
  subtitle: string;
  icon: LucideIcon;
};

const MENU_ITEMS: MenuItem[] = [
  {
    id: "appearance",
    label: "Apparence",
    subtitle: "Thème de l'interface",
    icon: Palette,
  },
  {
    id: "notifications",
    label: "Notifications",
    subtitle: "Rappels push",
    icon: Bell,
  },
  {
    id: "vacation",
    label: "Mode vacances",
    subtitle: "Pause sur Aujourd'hui",
    icon: Palmtree,
  },
  {
    id: "all",
    label: "Tous les réglages",
    subtitle: "Compte, organisation, aide",
    icon: Settings,
  },
];

const SHEET_PANEL_CLASS =
  "profile-quick-settings-sheet flex w-full max-h-[min(88vh,640px)] flex-col rounded-t-[36px] border-t border-white/55 bg-white/[0.44] shadow-[0_-12px_48px_rgba(15,20,25,0.12)] backdrop-blur-[28px] backdrop-saturate-[1.65]";

const ROW_CLASS =
  "profile-quick-settings-row flex min-h-[68px] w-full items-center gap-3 rounded-[18px] border border-white/50 bg-white/30 px-3.5 py-3 text-left backdrop-blur-md transition-[background,border-color,transform] active:scale-[0.99]";

function readNotificationPermission(): NotificationPermission | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

function notificationStatusLabel(
  permission: NotificationPermission | "unsupported",
  enabled: boolean | null,
): string {
  if (enabled === null) return "…";
  if (permission === "denied") return "Permission requise";
  if (permission === "default" && !enabled) return "Permission requise";
  return enabled ? "Actives" : "Désactivées";
}

export function ProfileSettingsSheet({ open, onClose }: ProfileSettingsSheetProps) {
  useHideBottomNav(open);

  const [view, setView] = useState<SheetView>("menu");
  const [colorPref, setColorPref] = useState<ColorSchemePreference>(() =>
    readColorSchemePreference(),
  );
  const [vacationEnabled, setVacationEnabled] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState<boolean | null>(null);
  const [notifPermission, setNotifPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [vacationOpen, setVacationOpen] = useState(false);

  const refreshVacation = useCallback(() => {
    setVacationEnabled(readVacationModeEnabled());
  }, []);

  const refreshAppearance = useCallback(() => {
    setColorPref(readColorSchemePreference());
  }, []);

  const refreshNotifications = useCallback(async () => {
    setNotifPermission(readNotificationPermission());
    try {
      const res = await fetch("/api/notifications/daily");
      const data = (await res.json()) as { enabled?: boolean };
      if (res.ok && typeof data.enabled === "boolean") {
        setNotifEnabled(data.enabled);
      } else {
        setNotifEnabled(false);
      }
    } catch {
      setNotifEnabled(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    queueMicrotask(() => {
      setColorPref(readColorSchemePreference());
      setVacationEnabled(readVacationModeEnabled());
      setNotifPermission(readNotificationPermission());
      setNotifEnabled(null);
      void refreshNotifications();
    });
  }, [open, refreshNotifications]);

  useEffect(() => {
    if (!open) return;

    const onSchemeChange = () => refreshAppearance();
    const onVacationChange = () => refreshVacation();

    window.addEventListener(COLOR_SCHEME_PREF_EVENT, onSchemeChange);
    window.addEventListener(VACATION_MODE_EVENT, onVacationChange);
    return () => {
      window.removeEventListener(COLOR_SCHEME_PREF_EVENT, onSchemeChange);
      window.removeEventListener(VACATION_MODE_EVENT, onVacationChange);
    };
  }, [open, refreshAppearance, refreshVacation]);

  if (!open) return null;

  function closeSheet() {
    setView("menu");
    setAppearanceOpen(false);
    setVacationOpen(false);
    onClose();
  }

  function openAllSettings() {
    closeSheet();
    hardNavigate(settingsHref({ fromProfile: true }));
  }

  function handleMenuSelect(id: MenuItemId) {
    switch (id) {
      case "appearance":
        setAppearanceOpen(true);
        break;
      case "notifications":
        setView("notifications");
        break;
      case "vacation":
        setVacationOpen(true);
        break;
      case "all":
        openAllSettings();
        break;
      default:
        break;
    }
  }

  function rowValue(item: MenuItem): string | null {
    switch (item.id) {
      case "appearance":
        return colorSchemePreferenceLabel(colorPref);
      case "notifications":
        return notificationStatusLabel(notifPermission, notifEnabled);
      case "vacation":
        return vacationEnabled ? "Actif" : "Désactivé";
      default:
        return null;
    }
  }

  function rowIsActive(item: MenuItem): boolean {
    switch (item.id) {
      case "notifications":
        return notificationStatusLabel(notifPermission, notifEnabled) === "Actives";
      case "vacation":
        return vacationEnabled;
      default:
        return false;
    }
  }

  return (
    <>
      <div className="motion-sheet-host fixed inset-0 z-[220] flex flex-col justify-end" data-motion-phase="enter">
        <button
          type="button"
          className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
          aria-label="Fermer"
          onClick={closeSheet}
        />
        <div
          className={`relative z-10 ${SHEET_PANEL_CLASS}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-settings-sheet-title"
        >
          <div className="flex min-h-0 flex-1 flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2">
          <div className="sheet-drag-handle" aria-hidden />

          {view === "menu" ? (
            <>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2
                  id="profile-settings-sheet-title"
                  className="truncate text-[1.0625rem] font-semibold tracking-[-0.01em] text-[#14151a]"
                >
                  Réglages
                </h2>
                <button
                  type="button"
                  onClick={closeSheet}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/55 bg-white/35 text-[#5c6370] backdrop-blur-md active:scale-95"
                  aria-label="Fermer"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const value = rowValue(item);
                  const active = rowIsActive(item);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleMenuSelect(item.id)}
                      className={ROW_CLASS}
                    >
                      <span
                        className={[
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] border",
                          active
                            ? "border-primary/25 bg-primary/12 text-primary"
                            : "border-white/55 bg-white/42 text-[#5c6370]",
                        ].join(" ")}
                        aria-hidden
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.9375rem] font-medium leading-tight text-[#14151a]">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-[0.8125rem] leading-snug text-[#6b7280]">
                          {item.subtitle}
                        </span>
                      </span>
                      {value ? (
                        <span
                          className={[
                            "shrink-0 text-[0.8125rem] font-medium",
                            active ? "text-primary" : "text-[#6b7280]",
                          ].join(" ")}
                        >
                          {value}
                        </span>
                      ) : null}
                      <ChevronRight
                        className="h-[18px] w-[18px] shrink-0 text-[#9ca3af]"
                        strokeWidth={2}
                        aria-hidden
                      />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="mb-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setView("menu");
                    void refreshNotifications();
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/55 bg-white/35 text-[#5c6370] backdrop-blur-md active:scale-95"
                  aria-label="Retour aux réglages"
                >
                  <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </button>
                <h2
                  id="profile-settings-sheet-title"
                  className="min-w-0 flex-1 truncate text-[1.0625rem] font-semibold tracking-[-0.01em] text-[#14151a]"
                >
                  Notifications
                </h2>
                <button
                  type="button"
                  onClick={closeSheet}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/55 bg-white/35 text-[#5c6370] backdrop-blur-md active:scale-95"
                  aria-label="Fermer"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
                <SettingsNotificationsSection
                  onMessage={() => {
                    void refreshNotifications();
                  }}
                  onError={() => {
                    void refreshNotifications();
                  }}
                />
              </div>
            </>
          )}
          </div>
        </div>
      </div>

      <AppearanceModeSheet
        open={appearanceOpen}
        value={colorPref}
        onClose={() => setAppearanceOpen(false)}
        onChange={setColorPref}
      />

      <SettingsVacationSheet
        open={vacationOpen}
        onClose={() => setVacationOpen(false)}
        onChange={(enabled) => {
          setVacationEnabled(enabled);
        }}
      />
    </>
  );
}
