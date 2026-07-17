const LAST_EXPORT_KEY = "deepna:last-data-export-at";

export function readLastExportAt(): string | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(LAST_EXPORT_KEY);
  if (!stored) return null;
  const parsed = new Date(stored);
  if (Number.isNaN(parsed.getTime())) return null;
  return stored;
}

export function writeLastExportAt(iso: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LAST_EXPORT_KEY, iso);
}

export function formatLastExportLabel(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const DATA_EXPORT_CONTENT_ITEMS = [
  "Profil et identité",
  "Habitudes et historique de suivi",
  "Objectifs",
  "Check-ins identité",
] as const;

export async function downloadDataExport(): Promise<void> {
  const res = await fetch("/api/export");
  if (!res.ok) {
    let message = "Export impossible";
    try {
      const json = (await res.json()) as { error?: string };
      if (json.error) message = json.error;
    } catch {
      /* réponse non JSON */
    }
    throw new Error(message);
  }

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition");
  const filenameMatch = disposition?.match(/filename="([^"]+)"/);
  const filename =
    filenameMatch?.[1] ?? `deepna-export-${new Date().toISOString().slice(0, 10)}.json`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);

  writeLastExportAt(new Date().toISOString());
}
