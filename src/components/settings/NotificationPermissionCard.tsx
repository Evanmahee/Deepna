"use client";

import {
  notificationPermissionHint,
  notificationPermissionTitle,
  type NotificationPermissionState,
} from "@/lib/notification-permission";

const TONE_CLASS: Record<NotificationPermissionState, string> = {
  granted: "notif-permission-card--granted",
  denied: "notif-permission-card--denied",
  default: "notif-permission-card--default",
  unsupported: "notif-permission-card--unsupported",
};

type NotificationPermissionCardProps = {
  state: NotificationPermissionState;
};

export function NotificationPermissionCard({ state }: NotificationPermissionCardProps) {
  return (
    <div
      className={["notif-permission-card", TONE_CLASS[state]].join(" ")}
      role="status"
      aria-live="polite"
    >
      <p className="notif-permission-card__label">Statut des notifications</p>
      <p className="notif-permission-card__title">{notificationPermissionTitle(state)}</p>
      <p className="notif-permission-card__hint">{notificationPermissionHint(state)}</p>
    </div>
  );
}
