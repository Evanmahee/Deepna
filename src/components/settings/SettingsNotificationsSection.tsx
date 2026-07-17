"use client";

import { useState } from "react";
import { SettingsNotificationsSoundsClient } from "@/components/settings/SettingsNotificationsSoundsClient";

type SettingsNotificationsSectionProps = {
  onMessage?: (message: string | null) => void;
  onError?: (message: string | null) => void;
};

/** Vue feuille Profil — hub notifications restructuré. */
export function SettingsNotificationsSection({
  onMessage,
  onError,
}: SettingsNotificationsSectionProps) {
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  return (
    <>
      <SettingsNotificationsSoundsClient
        onMessage={(message) => {
          setMsg(message);
          onMessage?.(message);
        }}
        onError={(message) => {
          setErr(message);
          onError?.(message);
        }}
      />
      {msg ? <p className="mt-3 px-3 text-sm text-emerald-400">{msg}</p> : null}
      {err ? <p className="mt-3 px-3 text-sm text-red-400">{err}</p> : null}
    </>
  );
}
