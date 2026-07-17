import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { withPersistentCookieOptions } from "@/lib/supabase/cookie-options";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // Aligné sur le client navigateur (payload cookies plus petit → iOS).
        encode: "tokens-only",
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, withPersistentCookieOptions(options));
            });
          } catch {
            // Appel depuis un Server Component sans possibilité d’écrire les cookies :
            // le middleware rafraîchit la session.
          }
        },
      },
    },
  );
}
