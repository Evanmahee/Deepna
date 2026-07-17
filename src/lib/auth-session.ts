import { createClient } from "@/lib/supabase/client";

let syncInFlight: Promise<boolean> | null = null;

/**
 * Pousse access_token + refresh_token du client vers les cookies serveur.
 * Indispensable sur Capacitor iOS où les cookies WebView sont instables.
 */
export async function syncServerSession(): Promise<boolean> {
  if (syncInFlight) {
    return syncInFlight;
  }

  syncInFlight = (async () => {
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token || !session?.refresh_token) {
        return false;
      }

      const res = await fetch("/api/auth/sync", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        }),
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      syncInFlight = null;
    }
  })();

  return syncInFlight;
}

/**
 * Rafraîchit le JWT si proche de l’expiration, puis synchronise les cookies.
 */
export async function refreshAndSyncServerSession(): Promise<boolean> {
  try {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return false;

    const expiresAtMs = (session.expires_at ?? 0) * 1000;
    const refreshSoon = expiresAtMs > 0 && expiresAtMs < Date.now() + 120_000;

    if (refreshSoon || expiresAtMs <= Date.now()) {
      const { data, error } = await supabase.auth.refreshSession();
      if (error || !data.session) {
        // Tente quand même le sync avec la session courante
        return syncServerSession();
      }
    }

    return syncServerSession();
  } catch {
    return false;
  }
}

export async function finalizeClientSession(redirectTo: string): Promise<boolean> {
  const synced = await refreshAndSyncServerSession();
  window.location.href = redirectTo;
  return synced;
}

export function hardNavigate(href: string): void {
  window.location.assign(href);
}

export function navigateBack(fallbackHref: string): void {
  const current = `${window.location.pathname}${window.location.search}`;
  const previous = sessionStorage.getItem("deepna:nav-previous");

  if (previous && previous !== current) {
    hardNavigate(previous);
    return;
  }

  hardNavigate(fallbackHref);
}
