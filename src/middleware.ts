import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { withPersistentCookieOptions } from "@/lib/supabase/cookie-options";

const GUEST_PUBLIC = ["/", "/login", "/auth/callback", "/legal", "/premium"];

function isGuestPublic(pathname: string) {
  if (pathname === "/") return true;
  if (/^\/share\/[^/]+$/.test(pathname)) return true;
  return GUEST_PUBLIC.some(
    (p) => p !== "/" && (pathname === p || pathname.startsWith(`${p}/`)),
  );
}

function isApiRoute(pathname: string) {
  return pathname.startsWith("/api/");
}

/** Routes widgets natives : auth Bearer dans le handler, pas de cookie session. */
function isWidgetBearerRoute(pathname: string) {
  return (
    pathname === "/api/widget/snapshot" ||
    pathname.startsWith("/api/widget/actions/")
  );
}

function isOnboardingExempt(pathname: string) {
  return (
    isApiRoute(pathname) ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/legal") ||
    /^\/share\/[^/]+$/.test(pathname)
  );
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname === "/manifest.json" || pathname === "/sw.js") {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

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
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            // Max-Age obligatoire sur iOS : sans lui, WKWebView traite le cookie
            // comme session-only et le perd dès que l’app est tuée / suspendue.
            supabaseResponse.cookies.set(
              name,
              value,
              withPersistentCookieOptions(options),
            );
          });
          Object.entries(headers).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isGuestPublic(pathname) && !isWidgetBearerRoute(pathname)) {
    if (isApiRoute(pathname)) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  if (user && !isOnboardingExempt(pathname)) {
    const { data: prof } = await supabase
      .from("profiles")
      .select("onboarding_done")
      .eq("id", user.id)
      .maybeSingle();
    if (!prof?.onboarding_done) {
      const url = request.nextUrl.clone();
      url.pathname = "/onboarding";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
