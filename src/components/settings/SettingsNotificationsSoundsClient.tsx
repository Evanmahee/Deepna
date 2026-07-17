"use client";

import { useEffect, useState } from "react";
import { ensurePushSubscription } from "@/lib/push-client";
import { NotificationPermissionCard } from "@/components/settings/NotificationPermissionCard";
import {
  SettingsCard,
  SettingsChevron,
  SettingsFootnote,
  SettingsIcon,
  SettingsIosSwitch,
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
import {
  canSendTestPush,
  isPushEnvironmentSupported,
  readNotificationPermissionState,
  type NotificationPermissionState,
} from "@/lib/notification-permission";
import {
  DAY_START_KEY,
  FUTURE_DATES_KEY,
  readSettingsLocalBool,
  readSettingsLocalString,
  SOUNDS_KEY,
} from "@/lib/settings-experience-prefs";
import { PASTEL_COLORS_KEY, writePastelColorsEnabled } from "@/lib/pastel-colors-prefs";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { isHapticsToggleAvailable, readHapticsUserPreference, writeHapticsUserPreference } from "@/lib/haptics";
import { isNativeApp } from "@/lib/capacitor";

type NotifData = {
  enabled: boolean;
  scheduled_time: string;
  days: NotificationDayId[];
};

const DAY_LABELS: Record<NotificationDayId, string> = {
  mon: "Lun",
  tue: "Mar",
  wed: "Mer",
  thu: "Jeu",
  fri: "Ven",
  sat: "Sam",
  sun: "Dim",
};

const CALENDAR_REQUEST_MAILTO =
  "mailto:contact@deepna.app?subject=Demande%20int%C3%A9gration%20calendrier%20Deepna";

type SettingsNotificationsSoundsClientProps = {
  onMessage?: (message: string | null) => void;
  onError?: (message: string | null) => void;
};

function ComingSoonValue() {
  return <SettingsValue>Bientôt disponible</SettingsValue>;
}

export function SettingsNotificationsSoundsClient({
  onMessage,
  onError,
}: SettingsNotificationsSoundsClientProps) {
  const [loading, setLoading] = useState(true);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("09:00");
  const [notifDays, setNotifDays] = useState<NotificationDayId[]>([
    ...ALL_NOTIFICATION_DAYS,
  ]);
  const [notifSaving, setNotifSaving] = useState(false);
  const [testSending, setTestSending] = useState(false);
  const [permissionState, setPermissionState] = useState<NotificationPermissionState>(
    () => readNotificationPermissionState(),
  );

  const [soundsEnabled, setSoundsEnabled] = useState(() =>
    readSettingsLocalBool(SOUNDS_KEY, true),
  );
  const [hapticsEnabled, setHapticsEnabled] = useState(() => readHapticsUserPreference());
  const hapticsAvailable = isHapticsToggleAvailable();

  const [dayStart, setDayStart] = useState(() =>
    readSettingsLocalString(DAY_START_KEY, "04:00"),
  );
  const [futureDates, setFutureDates] = useState(() =>
    readSettingsLocalBool(FUTURE_DATES_KEY, false),
  );
  const [pastelColors, setPastelColors] = useState(() =>
    readSettingsLocalBool(PASTEL_COLORS_KEY, true),
  );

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
      setPermissionState(readNotificationPermissionState());
      if (!ok) {
        onError?.("Autorise les notifications dans ton navigateur pour activer les rappels.");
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

  async function sendTestNotification() {
    if (!canSendTestPush(permissionState)) return;
    setTestSending(true);
    onError?.(null);
    try {
      const res = await fetch("/api/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Deepna",
          body: "Ceci est un rappel test — tout fonctionne.",
        }),
      });
      const json = (await res.json()) as { sent?: number; error?: string };
      if (!res.ok) throw new Error(json.error ?? "Envoi impossible");
      if (!json.sent) {
        throw new Error(
          "Aucun appareil abonné — active d’abord les rappels push sur cet appareil.",
        );
      }
      onMessage?.("Notification test envoyée.");
    } catch (e) {
      onError?.(e instanceof Error ? e.message : "Erreur");
    } finally {
      setTestSending(false);
    }
  }

  if (loading) {
    return (
      <div className="px-1 py-4">
        <PageLoadingState variant="list" label="Chargement…" />
      </div>
    );
  }

  const showTestButton = canSendTestPush(permissionState) && notifEnabled;

  return (
    <>
      <SettingsSection title="Rappels" id="settings-section-rappels">
        <div className="px-3 pb-3">
          <NotificationPermissionCard state={permissionState} />
        </div>
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="📣" tone="cyan" />}
            label="Activer les rappels"
            subtitle="Rappels push quotidiens"
            trailing={
              <SettingsIosSwitch
                label="Activer les rappels"
                checked={notifEnabled}
                disabled={notifSaving || !isPushEnvironmentSupported()}
                onChange={(v) => void toggleNotifications(v)}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🕐" tone="blue" />}
            label="Heure"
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
            subtitle={activeDaysLabel}
          />
        </SettingsCard>
        <div className="mt-2 flex flex-wrap gap-2 px-3">
          {NOTIFICATION_DAYS.map((d) => (
            <button
              key={d.id}
              type="button"
              disabled={!notifEnabled || notifSaving}
              onClick={() => toggleNotifDay(d.id)}
              className={`notif-day-chip ${
                notifDays.includes(d.id) ? "notif-day-chip--active" : ""
              }`}
              aria-pressed={notifDays.includes(d.id)}
              aria-label={DAY_LABELS[d.id]}
            >
              {DAY_LABELS[d.id]}
            </button>
          ))}
        </div>
        {showTestButton ? (
          <div className="px-3 pt-3">
            <button
              type="button"
              disabled={testSending}
              onClick={() => void sendTestNotification()}
              className="notif-test-btn"
            >
              {testSending ? "Envoi…" : "Envoyer une notification test"}
            </button>
          </div>
        ) : null}
        {!isPushEnvironmentSupported() ? (
          <SettingsFootnote>
            Les rappels push nécessitent un navigateur compatible et une configuration serveur
            active.
          </SettingsFootnote>
        ) : null}
      </SettingsSection>

      <SettingsSection title="Sons et haptique" id="settings-section-sons">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🔊" tone="cyan" />}
            label="Sons de l'application"
            subtitle="Effets sonores dans Deepna"
            trailing={
              <SettingsIosSwitch
                label="Sons de l'application"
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
            label="Son de validation"
            subtitle="Quand une habitude est terminée"
            trailing={<ComingSoonValue />}
            disabled
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🔔" tone="orange" />}
            label="Son de notification"
            subtitle="Alertes et rappels"
            trailing={<ComingSoonValue />}
            disabled
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📳" tone="indigo" />}
            label="Retour haptique"
            subtitle={
              hapticsAvailable
                ? isNativeApp()
                  ? "Vibrations natives Capacitor"
                  : "Vibrations sur appareils compatibles"
                : "Non disponible sur cet appareil"
            }
            trailing={
              hapticsAvailable ? (
                <SettingsIosSwitch
                  label="Retour haptique"
                  checked={hapticsEnabled}
                  onChange={(v) => {
                    setHapticsEnabled(v);
                    writeHapticsUserPreference(v);
                    if (v) triggerMotionHaptic("light");
                  }}
                />
              ) : (
                <ComingSoonValue />
              )
            }
            disabled={!hapticsAvailable}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Journée et calendrier" id="settings-section-journee">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🌅" tone="blue" />}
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
            subtitle="Habitudes sur des jours à venir"
            trailing={
              <SettingsIosSwitch
                label="Activer les dates futures"
                checked={futureDates}
                onChange={(v) => {
                  setFutureDates(v);
                  window.localStorage.setItem(FUTURE_DATES_KEY, v ? "1" : "0");
                }}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🗓️" tone="gray" />}
            label="Demander cette intégration"
            subtitle="Synchronisation calendrier — pas encore disponible"
            trailing={<SettingsChevron />}
            href={CALENDAR_REQUEST_MAILTO}
          />
        </SettingsCard>
        <SettingsFootnote>
          L&apos;intégration calendrier n&apos;est pas encore disponible — envoie-nous ta demande
          par email.
        </SettingsFootnote>
      </SettingsSection>

      <SettingsSection title="Préférences générales" id="settings-section-preferences">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🎨" tone="pink" />}
            label="Pastilles couleur"
            subtitle="Teintes pastel sur Aujourd'hui"
            trailing={
              <SettingsIosSwitch
                label="Pastilles couleur"
                checked={pastelColors}
                onChange={(v) => {
                  setPastelColors(v);
                  writePastelColorsEnabled(v);
                }}
              />
            }
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🌐" tone="blue" />}
            label="Langue"
            subtitle="Bientôt disponible"
            trailing={<SettingsValue>Français</SettingsValue>}
            disabled
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📅" tone="purple" />}
            label="La semaine commence le"
            subtitle="Bientôt disponible"
            trailing={<SettingsValue>Lundi</SettingsValue>}
            disabled
          />
        </SettingsCard>
      </SettingsSection>
    </>
  );
}
