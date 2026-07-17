import { isNativeApp } from "@/lib/capacitor";

export const SUPPORT_EMAIL = "contact@deepna.app";
export const FEEDBACK_MIN_LEN = 10;
export const FEEDBACK_MAX_LEN = 2000;

export const FEEDBACK_CATEGORIES = [
  { id: "idea", label: "Idée" },
  { id: "problem", label: "Problème" },
  { id: "question", label: "Question" },
  { id: "other", label: "Autre" },
] as const;

export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number]["id"];

export type FeedbackTechnicalContext = {
  version: string;
  platform: string;
  route: string;
};

export function feedbackCategoryLabel(category: FeedbackCategory): string {
  return FEEDBACK_CATEGORIES.find((item) => item.id === category)?.label ?? "Autre";
}

export function readAppVersion(): string {
  return process.env.NEXT_PUBLIC_APP_VERSION?.trim() || "0.1.0";
}

export function readFeedbackPlatform(): string {
  if (typeof window === "undefined") return "unknown";
  if (isNativeApp()) {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/i.test(ua)) return "ios-native";
    if (/Android/i.test(ua)) return "android-native";
    return "native";
  }
  return "web";
}

export function readFeedbackRoute(): string {
  if (typeof window === "undefined") return "/";
  return `${window.location.pathname}${window.location.search}`;
}

export function collectTechnicalContext(): FeedbackTechnicalContext {
  return {
    version: readAppVersion(),
    platform: readFeedbackPlatform(),
    route: readFeedbackRoute(),
  };
}

type BuildFeedbackMessageOptions = {
  category: FeedbackCategory;
  message: string;
  includeContext?: boolean;
  screenshotName?: string | null;
};

export function buildFeedbackMessage({
  category,
  message,
  includeContext = false,
  screenshotName,
}: BuildFeedbackMessageOptions): string {
  const parts: string[] = [`[Catégorie: ${feedbackCategoryLabel(category)}]`, "", message.trim()];

  if (screenshotName) {
    parts.push("", `[Capture d'écran: ${screenshotName}]`);
    parts.push(
      "(La capture n'est pas transmise automatiquement — tu peux l'envoyer à contact@deepna.app en référence à ce message.)",
    );
  }

  if (includeContext) {
    const ctx = collectTechnicalContext();
    parts.push(
      "",
      "---",
      "Contexte technique (anonyme) :",
      `Version: ${ctx.version}`,
      `Plateforme: ${ctx.platform}`,
      `Page: ${ctx.route}`,
    );
  }

  return parts.join("\n");
}

export function supportBackHref(from: string | null | undefined): string {
  if (from === "settings") return "/settings";
  return "/profile";
}

export function supportBackLabel(from: string | null | undefined): string {
  if (from === "settings") return "Retour aux réglages";
  return "Retour au profil";
}

export function parseFeedbackCategoryParam(
  value: string | null | undefined,
): FeedbackCategory | undefined {
  if (!value) return undefined;
  const normalized = value.toLowerCase();
  if (normalized === "idea" || normalized === "idee") return "idea";
  if (normalized === "problem" || normalized === "probleme" || normalized === "bug") {
    return "problem";
  }
  if (normalized === "question") return "question";
  if (normalized === "other" || normalized === "autre") return "other";
  return undefined;
}

const SCREENSHOT_MAX_BYTES = 5 * 1024 * 1024;
const SCREENSHOT_ACCEPT = "image/png,image/jpeg,image/webp,image/heic,image/heif";

export function screenshotAcceptTypes(): string {
  return SCREENSHOT_ACCEPT;
}

export function validateScreenshotFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Choisis une image (PNG, JPEG ou WebP).";
  }
  if (file.size > SCREENSHOT_MAX_BYTES) {
    return "Image trop lourde (max 5 Mo).";
  }
  return null;
}
