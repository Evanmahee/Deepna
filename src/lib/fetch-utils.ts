export function isBenignFetchError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error.name === "AbortError") return true;
  return error.message === "Failed to fetch";
}

export function fetchErrorMessage(error: unknown, fallback: string): string {
  if (isBenignFetchError(error)) {
    return "Connexion interrompue. Réessaie dans un instant.";
  }
  return error instanceof Error ? error.message : fallback;
}
