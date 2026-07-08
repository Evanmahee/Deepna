export const SETTINGS_FROM_PROFILE = "profile";
export const PROFILE_OPEN_SETTINGS_PARAM = "settings";

export function isSettingsFromProfile(
  from: string | null | undefined,
): boolean {
  return from === SETTINGS_FROM_PROFILE;
}

export function settingsHref(options?: { sort?: boolean; fromProfile?: boolean }) {
  const params = new URLSearchParams();
  if (options?.fromProfile) {
    params.set("from", SETTINGS_FROM_PROFILE);
  }
  if (options?.sort) {
    params.set("sort", "1");
  }
  const query = params.toString();
  return query ? `/settings?${query}` : "/settings";
}

export function profileHrefWithSettingsMenu() {
  return `/profile?${PROFILE_OPEN_SETTINGS_PARAM}=1`;
}
