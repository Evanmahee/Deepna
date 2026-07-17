export type NotificationPermissionState =
  | "granted"
  | "denied"
  | "default"
  | "unsupported";

export function isPushEnvironmentSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) return false;
  return "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
}

export function readNotificationPermissionState(): NotificationPermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  const perm = Notification.permission;
  if (perm === "granted" || perm === "denied" || perm === "default") {
    return perm;
  }
  return "unsupported";
}

export function notificationPermissionTitle(state: NotificationPermissionState): string {
  switch (state) {
    case "granted":
      return "Autorisées";
    case "denied":
      return "Refusées";
    case "default":
      return "Non demandées";
    default:
      return "Non prises en charge";
  }
}

export function notificationPermissionHint(state: NotificationPermissionState): string {
  switch (state) {
    case "granted":
      return "Les rappels push peuvent t’être envoyés sur cet appareil.";
    case "denied":
      return "Ouvre les réglages du navigateur ou de l’appareil pour autoriser les notifications Deepna.";
    case "default":
      return "Active les rappels ci-dessous pour autoriser les notifications au moment opportun.";
    default:
      return "Les notifications push ne sont pas disponibles sur ce navigateur ou cet appareil.";
  }
}

export function canSendTestPush(state: NotificationPermissionState): boolean {
  return state === "granted" && isPushEnvironmentSupported();
}
