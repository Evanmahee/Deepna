import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { withPersistentCookieOptions } from "@/lib/supabase/cookie-options";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const origin = url.origin;
  const code = url.searchParams.get("code");
  let next = url.searchParams.get("next") ?? "/";
  if (!next.startsWith("/")) {
    next = "/";
  }

  const oauthError = url.searchParams.get("error");
  const oauthDesc = url.searchParams.get("error_description");
  if (oauthError) {
    const msg = oauthDesc
      ? decodeURIComponent(oauthDesc.replace(/\+/g, " "))
      : oauthError;
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(msg)}`,
    );
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const isDev = process.env.NODE_ENV === "development";

  const base =
    isDev || !forwardedHost
      ? origin
      : `${forwardedProto ?? "https"}://${forwardedHost}`;

  const pendingCookies: {
    name: string;
    value: string;
    options: Parameters<typeof withPersistentCookieOptions>[0];
  }[] = [];
  const pendingHeaders: Record<string, string> = {};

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
          pendingCookies.length = 0;
          cookiesToSet.forEach(({ name, value, options }) => {
            pendingCookies.push({ name, value, options });
          });
          Object.assign(pendingHeaders, headers);
        },
      },
    },
  );

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(error.message)}`,
    );
  }

  let destination = `${base}${next}`;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: prof } = await supabase
      .from("profiles")
      .select("onboarding_done")
      .eq("id", user.id)
      .maybeSingle();
    if (!prof?.onboarding_done) {
      destination = `${base}/onboarding`;
    }
  }

  const response = NextResponse.redirect(destination);
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, withPersistentCookieOptions(options));
  });
  Object.entries(pendingHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}
