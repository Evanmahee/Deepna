"use client";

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
  );
}
