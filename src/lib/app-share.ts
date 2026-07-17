export function appOrigin(): string {
  if (typeof window !== "undefined") return window.location.origin;
  return "https://deepna.app";
}

export async function shareDeepnaApp(): Promise<"shared" | "copied" | "failed"> {
  const url = appOrigin();
  const payload = {
    title: "Deepna",
    text: "Rejoins-moi sur Deepna pour suivre tes habitudes et ta progression.",
    url,
  };

  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share(payload);
      return "shared";
    }
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return "copied";
    }
    return "failed";
  } catch {
    return "failed";
  }
}

export function openAppStoreReview(): boolean {
  const url = process.env.NEXT_PUBLIC_APP_STORE_URL?.trim();
  if (!url) return false;
  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}
