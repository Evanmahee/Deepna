export const SETTINGS_FROM_PROFILE = "profile";
export const PROFILE_OPEN_SETTINGS_PARAM = "settings";
export const PROFILE_OPEN_ACCOUNT_PARAM = "account";

export function isSettingsFromProfile(
  from: string | null | undefined,
): boolean {
  return from === SETTINGS_FROM_PROFILE;
}

export function settingsHref(options?: {
  sort?: boolean;
  teams?: boolean;
  fromProfile?: boolean;
}) {
  const params = new URLSearchParams();
  if (options?.fromProfile) {
    params.set("from", SETTINGS_FROM_PROFILE);
  }
  if (options?.sort) {
    params.set("sort", "1");
  }
  if (options?.teams) {
    params.set("teams", "1");
  }
  const query = params.toString();
  return query ? `/settings?${query}` : "/settings";
}

export function profileHrefWithSettingsMenu() {
  return `/profile?${PROFILE_OPEN_SETTINGS_PARAM}=1`;
}

export function profileHrefWithAccount() {
  return `/profile?${PROFILE_OPEN_ACCOUNT_PARAM}=1`;
}

export function settingsBackTarget(from: string | null | undefined): string {
  return "/profile";
}

export function settingsBackLabel(from: string | null | undefined): string {
  return isSettingsFromProfile(from) ? "Retour au profil" : "Retour au profil";
}

export function settingsSubpageBackHref(
  from: string | null | undefined,
  parentPath = "/settings",
): string {
  if (!isSettingsFromProfile(from)) {
    return parentPath;
  }
  const [pathname, search = ""] = parentPath.split("?");
  const params = new URLSearchParams(search);
  params.set("from", SETTINGS_FROM_PROFILE);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function settingsSubpageBackLabel(from: string | null | undefined): string {
  return "Retour aux réglages";
}

export function settingsExperienceHref(
  segment: "appearance" | "notifications" | "day-start" | "display",
  fromProfile?: boolean,
): string {
  const path = `/settings/experience/${segment}`;
  return fromProfile ? `${path}?from=profile` : path;
}
