"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isNativeApp } from "@/lib/capacitor";
import { refreshAndSyncServerSession, syncServerSession } from "@/lib/auth-session";
import { syncNativeWidgets } from "@/lib/widget-native-token";

/** Rafraîchir / resync avant l’expiration typique du JWT (souvent 5–60 min). */
const KEEPALIVE_MS = 3 * 60 * 1000;

export function SupabaseAuthSync() {
  const router = useRouter();

  useEffect(() => {
    const native = isNativeApp();
    const supabase = createClient();
    let disposed = false;

    const keepAlive = () => {
      if (disposed) return;
      // Différer hors du lock auth-js (évite deadlock iOS / Capacitor).
      window.setTimeout(() => {
        void refreshAndSyncServerSession();
      }, 0);
    };

    void (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session && !disposed) {
        await refreshAndSyncServerSession();
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") {
        if (session) {
          window.setTimeout(() => {
            void syncServerSession().then((ok) => {
              if (ok && event === "SIGNED_IN" && !native) {
                router.refresh();
              }
            });
          }, 0);
        }
        return;
      }

      if (event === "SIGNED_OUT") {
        window.setTimeout(() => {
          if (native) {
            window.location.href = "/login";
          } else {
            router.refresh();
          }
        }, 0);
      }
    });

    // App au premier plan (iOS suspend les timers en arrière-plan).
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        keepAlive();
        if (native) syncNativeWidgets(250);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", keepAlive);
    window.addEventListener("pageshow", keepAlive);

    const intervalId = window.setInterval(keepAlive, KEEPALIVE_MS);

    return () => {
      disposed = true;
      subscription.unsubscribe();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", keepAlive);
      window.removeEventListener("pageshow", keepAlive);
      window.clearInterval(intervalId);
    };
  }, [router]);

  return null;
}
