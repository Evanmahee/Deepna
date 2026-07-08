"use client";

import { useEffect, useState } from "react";
import { ensurePushSubscription } from "@/lib/push-client";
import {
  SettingsCard,
  SettingsChevron,
  SettingsFootnote,
  SettingsIcon,
  SettingsIosSwitch,
  SettingsPickerValue,
  SettingsRow,
  SettingsSection,
  SettingsTimePill,
  SettingsValue,
} from "@/components/settings/SettingsIos";
import { PageLoadingState } from "@/components/ui/PageLoadingState";
import {
  ALL_NOTIFICATION_DAYS,
  NOTIFICATION_DAYS,
  type NotificationDayId,
} from "@/lib/notification-days";
import { PASTEL_COLORS_KEY, writePastelColorsEnabled } from "@/lib/pastel-colors-prefs";

const DAY_START_KEY = "deepna-day-start";
const FUTURE_DATES_KEY = "deepna-future-dates";
const SOUNDS_KEY = "deepna-sounds";

type NotifData = {
  enabled: boolean;
  scheduled_time: string;
  days: NotificationDayId[];
};

type SettingsNotificationsSectionProps = {
  onMessage?: (message: string | null) => void;
  onError?: (message: string | null) => void;
  onSoon?: (message: string) => void;
};

function readLocalString(key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return window.localStorage.getItem(key) ?? fallback;
}

function readLocalBool(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  const stored = window.localStorage.getItem(key);
  if (stored == null) return fallback;
  return stored === "1";
}

export function SettingsNotificationsSection({
  onMessage,
  onError,
  onSoon,
}: SettingsNotificationsSectionProps) {
  const [loading, setLoading] = useState(true);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("09:00");
  const [notifDays, setNotifDays] = useState<NotificationDayId[]>([
    ...ALL_NOTIFICATION_DAYS,
  ]);
  const [notifSaving, setNotifSaving] = useState(false);
  const [dayStart, setDayStart] = useState(() => readLocalString(DAY_START_KEY, "04:00"));
  const [futureDates, setFutureDates] = useState(() => readLocalBool(FUTURE_DATES_KEY, false));
  const [pastelColors, setPastelColors] = useState(() => readLocalBool(PASTEL_COLORS_KEY, true));
  const [soundsEnabled, setSoundsEnabled] = useState(() => readLocalBool(SOUNDS_KEY, true));

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/notifications/daily");
        const notif = (await res.json()) as NotifData & { error?: string };
        if (res.ok) {
          setNotifEnabled(notif.enabled);
          setReminderTime(notif.scheduled_time ?? "09:00");
          setNotifDays(notif.days ?? [...ALL_NOTIFICATION_DAYS]);
        }
      } catch (e) {
        onError?.(e instanceof Error ? e.message : "Erreur");
      } finally {
        setLoading(false);
      }
    })();
  }, [onError]);

  const activeDaysLabel =
    notifDays.length === ALL_NOTIFICATION_DAYS.length
      ? "Tous les jours"
      : `${notifDays.length} jour${notifDays.length > 1 ? "s" : ""}`;

  function soon(label: string) {
    onSoon?.(`${label} — bientôt disponible.`);
  }

  async function saveNotifSettings(next: {
    enabled?: boolean;
    scheduled_time?: string;
    days?: NotificationDayId[];
  }) {
    setNotifSaving(true);
    onError?.(null);
    try {
      const res = await fetch("/api/notifications/daily", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const j = (await res.json()) as {
        error?: string;
        enabled?: boolean;
        scheduled_time?: string;
        days?: NotificationDayId[];
      };
      if (!res.ok) throw new Error(j.error ?? "Erreur notifications");
      if (typeof j.enabled === "boolean") setNotifEnabled(j.enabled);
      if (j.scheduled_time) setReminderTime(j.scheduled_time);
      if (j.days) setNotifDays(j.days);
    } catch (e) {
      onError?.(e instanceof Error ? e.message : "Erreur");
      throw e;
    } finally {
      setNotifSaving(false);
    }
  }

  async function toggleNotifications(enabled: boolean) {
    if (enabled) {
      const ok = await ensurePushSubscription();
      if (!ok) {
        onError?.("Autorise les notifications dans ton navigateur.");
        return;
      }
    }
    try {
      await saveNotifSettings({
        enabled,
        scheduled_time: reminderTime,
        days: notifDays,
      });
      onMessage?.(enabled ? "Rappels activés." : "Rappels désactivés.");
    } catch {
      setNotifEnabled(!enabled);
    }
  }

  function toggleNotifDay(id: NotificationDayId) {
    const next = notifDays.includes(id)
      ? notifDays.filter((d) => d !== id)
      : [...notifDays, id];
    setNotifDays(next);
    if (notifEnabled) {
      void saveNotifSettings({
        enabled: true,
        scheduled_time: reminderTime,
        days: next,
      });
    }
  }

  if (loading) {
    return (
      <div className="px-1 py-4">
        <PageLoadingState variant="list" label="Chargement…" />
      </div>
    );
  }

  return (
    <>
      <SettingsSection title="Général">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🔔" tone="yellow" />}
            label="Pastilles"
            trailing={
              <SettingsIosSwitch
                label="Pastilles"
                checked={pastelColors}
                onChange={(v) => {
                  setPastelColors(v);
                  writePastelColorsEnabled(v);
                }}
              />
            }
          />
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
            icon={<SettingsIcon emoji="🌐" tone="green" />}
            label="Langue"
            trailing={
              <>
                <SettingsValue>Français</SettingsValue>
                <SettingsChevron />
              </>
            }
            disabled
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📅" tone="indigo" />}
            label="La semaine commence le"
            trailing={<SettingsPickerValue value="Lundi" />}
            disabled
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🗓️" tone="gray" />}
            label="Intégration du calendrier"
            trailing={
              <>
                <SettingsValue>Aucune</SettingsValue>
                <SettingsChevron />
              </>
            }
            onClick={() => soon("Intégration du calendrier")}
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
          Activer l&apos;enregistrement des habitudes pour les dates futures
        </SettingsFootnote>
      </SettingsSection>

      <SettingsSection title="Sons">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🔊" tone="cyan" />}
            label="Sons"
            trailing={
              <SettingsIosSwitch
                label="Sons"
                checked={soundsEnabled}
                onChange={(v) => {
                  setSoundsEnabled(v);
                  window.localStorage.setItem(SOUNDS_KEY, v ? "1" : "0");
                }}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="✅" tone="green" />}
            label="Terminé"
            trailing={<SettingsPickerValue value="Par défaut" />}
            disabled
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🔔" tone="orange" />}
            label="Notifications"
            trailing={<SettingsPickerValue value="Par défaut" />}
            disabled
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Rappels">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="📣" tone="cyan" />}
            label="Rappels push"
            trailing={
              <SettingsIosSwitch
                label="Rappels push"
                checked={notifEnabled}
                disabled={notifSaving}
                onChange={(v) => void toggleNotifications(v)}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🕐" tone="blue" />}
            label="Heure du rappel"
            trailing={
              <SettingsTimePill
                value={reminderTime}
                disabled={!notifEnabled || notifSaving}
                onChange={(v) => {
                  setReminderTime(v);
                  if (notifEnabled) {
                    void saveNotifSettings({
                      enabled: true,
                      scheduled_time: v,
                      days: notifDays,
                    });
                  }
                }}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📅" tone="purple" />}
            label="Jours actifs"
            trailing={<SettingsValue>{activeDaysLabel}</SettingsValue>}
          />
        </SettingsCard>
        <div className="mt-2 flex flex-wrap gap-2 px-3">
          {NOTIFICATION_DAYS.map((d) => (
            <button
              key={d.id}
              type="button"
              disabled={!notifEnabled || notifSaving}
              onClick={() => toggleNotifDay(d.id)}
              className={`h-9 w-9 rounded-full text-xs font-medium disabled:opacity-40 ${
                notifDays.includes(d.id)
                  ? "bg-primary text-white"
                  : "bg-white/10 text-neutral-400"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </SettingsSection>
    </>
  );
}
