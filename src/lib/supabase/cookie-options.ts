/** Aligné sur @supabase/ssr DEFAULT_COOKIE_OPTIONS (~400 jours). */
export const SESSION_COOKIE_MAX_AGE = 400 * 24 * 60 * 60;

type CookieWriteOptions = {
  path?: string;
  sameSite?: true | false | "lax" | "strict" | "none";
  maxAge?: number;
  domain?: string;
  secure?: boolean;
  httpOnly?: boolean;
  expires?: Date;
  priority?: "low" | "medium" | "high";
  partitioned?: boolean;
};

/**
 * Force Max-Age / path / sameSite pour que WKWebView iOS ne traite pas
 * les cookies auth comme des cookies de session (perdus à la fermeture).
 */
export function withPersistentCookieOptions<T extends CookieWriteOptions>(
  options?: T,
): T & {
  path: string;
  sameSite: "lax" | "strict" | "none" | boolean;
  maxAge: number;
} {
  return {
    ...(options as T),
    path: options?.path ?? "/",
    sameSite: options?.sameSite ?? "lax",
    maxAge: options?.maxAge ?? SESSION_COOKIE_MAX_AGE,
  };
}
