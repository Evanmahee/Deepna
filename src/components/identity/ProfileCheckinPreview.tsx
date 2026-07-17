"use client";

import { Moon } from "lucide-react";

type ProfileCheckinPreviewProps = {
  title: string;
  reps: number;
  currentCount: number;
  isActive: boolean;
};

export function ProfileCheckinPreview({
  title,
  reps,
  currentCount,
  isActive,
}: ProfileCheckinPreviewProps) {
  return (
    <div className="profile-checkin-preview">
      <div className="profile-checkin-preview__scene" aria-hidden />

      <div className="profile-checkin-preview__content">
        <span className="profile-checkin-preview__moon-btn">
          <Moon className="profile-checkin-preview__moon-icon" strokeWidth={2.1} />
        </span>

        <div className="profile-checkin-preview__copy">
          <div className="profile-checkin-preview-top">
            <span className="profile-checkin-preview-title">{title}</span>
            {isActive ? (
              <span className="profile-now-badge">Maintenant</span>
            ) : null}
          </div>
          <p className="profile-checkin-preview-progress">
            Progression : {currentCount}/{reps}
          </p>
        </div>
      </div>
    </div>
  );
}
