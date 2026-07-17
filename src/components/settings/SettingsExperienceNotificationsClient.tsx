"use client";

import { useEffect, useState } from "react";
import { SettingsNotificationsSoundsClient } from "@/components/settings/SettingsNotificationsSoundsClient";

export function SettingsExperienceNotificationsClient() {
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    requestAnimationFrame(() => {
      document.getElementById(hash)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, []);

  return (
    <div className="settings-ios-page pb-28 pt-2">
      <SettingsNotificationsSoundsClient onMessage={setMsg} onError={setErr} />
      {msg ? <p className="px-3 pt-3 text-sm text-emerald-400">{msg}</p> : null}
      {err ? <p className="px-3 pt-1 text-sm text-red-400">{err}</p> : null}
    </div>
  );
}
