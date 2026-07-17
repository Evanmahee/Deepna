"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BottomNav } from "@/components/nav/BottomNav";
import { PageMotionShell } from "@/components/ui/PageMotionShell";

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [showNav, setShowNav] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function resolveNav() {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (cancelled) {
          return;
        }

        const user = session?.user ?? null;
        const guestHome = pathname === "/" && !user;
        const hide =
          guestHome ||
          pathname.startsWith("/login") ||
          pathname.startsWith("/onboarding") ||
          pathname.startsWith("/legal") ||
          pathname.startsWith("/settings") ||
          pathname.startsWith("/support") ||
          /^\/share\/[^/]+$/.test(pathname);
        setShowNav(!hide && Boolean(user));
      } catch {
        if (!cancelled) {
          setShowNav(false);
        }
      }
    }

    void resolveNav();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const hideChrome =
    pathname.startsWith("/login") ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/legal") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/support") ||
    /^\/share\/[^/]+$/.test(pathname) ||
    (pathname === "/" && !showNav);

  return (
    <>
      <div
        className={`flex min-h-full min-w-0 flex-1 flex-col overflow-x-hidden ${
          showNav ? "pb-24" : hideChrome ? "pb-6" : "pb-16"
        }`}
      >
        <PageMotionShell>{children}</PageMotionShell>
      </div>
      {showNav && !pathname.startsWith("/login") ? <BottomNav /> : null}
    </>
  );
}
