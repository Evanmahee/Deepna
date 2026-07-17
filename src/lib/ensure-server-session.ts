import { createClient } from "@/lib/supabase/client";
import { refreshAndSyncServerSession, syncServerSession } from "@/lib/auth-session";

const AUTH_ERROR = "Non authentifié";

/** Synchronise la session Supabase navigateur → cookies serveur. */
export async function ensureServerSession(): Promise<boolean> {
  try {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return false;
    return refreshAndSyncServerSession();
  } catch {
    return false;
  }
}

export function isAuthApiError(message: string | undefined): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return lower.includes("non authentifié") || lower.includes("non authentifie");
}

export function authRequiredMessage(): string {
  return "Ta session a expiré. Reconnecte-toi pour continuer.";
}

/** Message utilisateur à partir d'une erreur API ou réseau. */
export function toActionErrorMessage(
  error: unknown,
  fallback = "Action impossible. Réessaie.",
): string {
  if (error instanceof Error && error.message) {
    if (isAuthApiError(error.message)) return authRequiredMessage();
    return error.message;
  }
  return fallback;
}

type AuthedFetchInit = RequestInit & {
  /** Ne pas retenter après resynchronisation (évite boucle). */
  _retried?: boolean;
};

/**
 * fetch avec credentials + resynchronisation session avant les mutations.
 * Retente une fois après sync si le serveur répond 401.
 */
export async function authedFetch(
  input: RequestInfo | URL,
  init?: AuthedFetchInit,
): Promise<Response> {
  const method = (init?.method ?? "GET").toUpperCase();
  const isMutation = method !== "GET" && method !== "HEAD";

  if (isMutation) {
    await ensureServerSession();
  }

  const res = await fetch(input, {
    ...init,
    credentials: init?.credentials ?? "include",
  });

  if (res.status !== 401 || init?._retried) {
    return res;
  }

  const synced = await ensureServerSession();
  if (!synced) {
    // Dernière chance : sync brut sans refresh (tokens encore valides)
    const fallback = await syncServerSession();
    if (!fallback) return res;
  }

  return authedFetch(input, { ...init, _retried: true });
}

export function formatApiError(
  res: Response,
  errorMessage?: string,
  fallback = "Erreur",
): string {
  const message = errorMessage ?? fallback;
  if (res.status === 401 || isAuthApiError(message)) {
    return authRequiredMessage();
  }
  return message;
}

export async function parseApiError(
  res: Response,
  fallback: string,
): Promise<string> {
  try {
    const json = (await res.json()) as { error?: string };
    return formatApiError(res, json.error, fallback);
  } catch {
    return formatApiError(res, undefined, fallback);
  }
}

export { AUTH_ERROR };
