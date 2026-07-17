"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { hardNavigate } from "@/lib/auth-session";
import { isSettingsFromProfile } from "@/lib/profile-settings-nav";

type SettingsExperienceRedirectProps = {
  hash: string;
};

export function SettingsExperienceRedirect({ hash }: SettingsExperienceRedirectProps) {
  const searchParams = useSearchParams();
  const fromProfile = isSettingsFromProfile(searchParams.get("from"));

  useEffect(() => {
    const query = fromProfile ? "?from=profile" : "";
    hardNavigate(`/settings/experience/notifications${query}#${hash}`);
  }, [fromProfile, hash]);

  return null;
}
