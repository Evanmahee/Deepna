import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { withPersistentCookieOptions } from "@/lib/supabase/cookie-options";

type SyncBody = {
  access_token?: string;
  refresh_token?: string;
};

/**
 * Synchronise la session navigateur → cookies HTTP serveur.
 * Sur iOS (WKWebView), les cookies seuls peuvent se corrompre / expirer ;
 * le client envoie donc explicitement access + refresh tokens.
 */
export async function POST(request: NextRequest) {
  let response = NextResponse.json({ ok: true });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        encode: "tokens-only",
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          response = NextResponse.json({ ok: true });
          cookiesToSet.forEach(({ name, value, options }) => {
            // Persistance longue : iOS traite les cookies sans Max-Age
            // comme des cookies de session (perdus à la fermeture de l’app).
            response.cookies.set(
              name,
              value,
              withPersistentCookieOptions(options),
            );
          });
          Object.entries(headers).forEach(([key, value]) => {
            response.headers.set(key, value);
          });
        },
      },
    },
  );

  let body: SyncBody | null = null;
  try {
    body = (await request.json()) as SyncBody;
  } catch {
    body = null;
  }

  if (body?.access_token && body?.refresh_token) {
    const { data, error } = await supabase.auth.setSession({
      access_token: body.access_token,
      refresh_token: body.refresh_token,
    });
    if (error || !data.session) {
      return NextResponse.json(
        { ok: false, error: error?.message ?? "Session invalide" },
        { status: 401 },
      );
    }
    return response;
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  return response;
}
