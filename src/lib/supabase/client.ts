import { createBrowserClient } from "@supabase/ssr";
import { SESSION_COOKIE_MAX_AGE } from "@/lib/supabase/cookie-options";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Configuration Supabase manquante (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY).",
    );
  }

  return createBrowserClient(url, key, {
    // Tokens seuls dans les cookies (payload plus petit) → moins de risques
    // de troncature / corruption des chunks dans WKWebView iOS.
    // Le profil user reste en localStorage.
    cookies: {
      encode: "tokens-only",
    },
    cookieOptions: {
      path: "/",
      sameSite: "lax",
      maxAge: SESSION_COOKIE_MAX_AGE,
    },
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}
