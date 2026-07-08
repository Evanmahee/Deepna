/** Email confirmé côté Supabase Auth (inscription ou OAuth). */
export function isEmailVerified(emailConfirmedAt: string | null | undefined): boolean {
  return Boolean(emailConfirmedAt);
}

export function authCallbackUrl(next = "/"): string {
  if (typeof window === "undefined") {
    return "/auth/callback";
  }
  const nextPath = next.startsWith("/") ? next : "/";
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
}
