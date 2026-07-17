"use client";

import { X } from "lucide-react";
import { ProfileAccountClient } from "@/components/profile/ProfileAccountClient";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type ProfileAccountSheetProps = {
  open: boolean;
  onClose: () => void;
  initialDisplayName: string;
  initialAvatarUrl: string | null;
  email: string;
  emailVerified: boolean;
};

export function ProfileAccountSheet({
  open,
  onClose,
  initialDisplayName,
  initialAvatarUrl,
  email,
  emailVerified,
}: ProfileAccountSheetProps) {
  useHideBottomNav(open);

  if (!open) return null;

  return (
    <div className="glass-overlay motion-sheet-host fixed inset-0 z-[220] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="absolute inset-0"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div
        className="account-sheet relative z-10 w-full rounded-t-[28px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-account-sheet-title"
      >
        <div className="account-sheet-header">
          <h2 id="profile-account-sheet-title" className="account-sheet-title">
            Compte
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="account-sheet-close"
            aria-label="Fermer"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </button>
        </div>

        <div className="account-sheet-body">
          <ProfileAccountClient
            initialDisplayName={initialDisplayName}
            initialAvatarUrl={initialAvatarUrl}
            email={email}
            emailVerified={emailVerified}
          />
        </div>
      </div>
    </div>
  );
}
