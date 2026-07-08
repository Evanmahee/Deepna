"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Settings } from "lucide-react";
import { NAV_TAB_ICONS } from "@/lib/nav-items";
import { IdentityClient } from "@/components/identity/IdentityClient";
import { GoalColumn } from "@/components/goals/GoalColumn";
import { ProfileAccountSheet } from "@/components/profile/ProfileAccountSheet";
import { ProfileSettingsSheet } from "@/components/profile/ProfileSettingsSheet";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { PROFILE_OPEN_SETTINGS_PARAM } from "@/lib/profile-settings-nav";
import type { IdentityCheckinRow } from "@/types/identity";
import type { GoalRow } from "@/types/goals";

type ProfilePageClientProps = {
  greeting: string | null;
  displayName: string;
  avatarUrl: string | null;
  email: string;
  emailVerified: boolean;
  streak: number;
  habitsCount: number;
  countersCount: number;
  initialStatement: string | null;
  checkins: IdentityCheckinRow[];
  goalsShort: GoalRow[];
  goalsMid: GoalRow[];
  goalsLong: GoalRow[];
};

export function ProfilePageClient({
  greeting,
  displayName,
  avatarUrl,
  email,
  emailVerified,
  streak,
  habitsCount,
  countersCount,
  initialStatement,
  checkins,
  goalsShort,
  goalsMid,
  goalsLong,
}: ProfilePageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [accountOpen, setAccountOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [goalsOpen, setGoalsOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get(PROFILE_OPEN_SETTINGS_PARAM) === "1") {
      setSettingsOpen(true);
      router.replace("/profile", { scroll: false });
    }
  }, [router, searchParams]);

  const name = displayName.trim() || "Profil";
  const goalsTotal = goalsShort.length + goalsMid.length + goalsLong.length;
  const ProfileIcon = NAV_TAB_ICONS.profile;

  return (
    <div className="profile-page pb-28">
      <header className="app-page-header">
        <div className="app-page-header__inner mx-auto max-w-lg px-4">
          <div className="flex items-center justify-between gap-3 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="app-page-header__icon" aria-hidden>
                <ProfileIcon className="h-[19px] w-[19px]" strokeWidth={2.35} />
              </span>
              <div className="min-w-0">
                <h1 className="app-page-header__title">Profil</h1>
                {greeting ? <p className="app-page-header__subtitle">{greeting}</p> : null}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="app-page-header__btn app-page-header__btn--glass"
              aria-label="Réglages"
            >
              <Settings className="h-[17px] w-[17px]" strokeWidth={2.2} />
            </button>
          </div>
        </div>
        <div className="app-page-header__rule" aria-hidden />
      </header>

      <div className="profile-page-body space-y-3 px-3 pb-4 pt-2">
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="profile-user-card w-full text-left"
        >
          <UserAvatar
            avatarUrl={avatarUrl}
            name={name}
            size={56}
            highlight
            className="profile-user-avatar"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-semibold text-white">{name}</p>
            <p className="truncate text-sm text-neutral-500">{email}</p>
          </div>
        </button>

        <div className="profile-stats-row">
          <div className="profile-stat-card">
            <p className="profile-stat-value">{streak}</p>
            <p className="profile-stat-label">
              Série <span aria-hidden>🔥</span>
            </p>
          </div>
          <div className="profile-stat-card">
            <p className="profile-stat-value">{habitsCount}</p>
            <p className="profile-stat-label">Habitudes</p>
          </div>
          <div className="profile-stat-card">
            <p className="profile-stat-value">{countersCount}</p>
            <p className="profile-stat-label">Compteurs</p>
          </div>
        </div>

        <IdentityClient
          embedded
          variant="profile"
          initialStatement={initialStatement}
          checkins={checkins}
        />

        <section className="profile-goals-section">
          <button
            type="button"
            onClick={() => setGoalsOpen((v) => !v)}
            className="profile-menu-row w-full"
            aria-expanded={goalsOpen}
          >
            <span>Objectifs{goalsTotal > 0 ? ` (${goalsTotal})` : ""}</span>
            <ChevronRight
              className={[
                "h-5 w-5 shrink-0 text-neutral-500 transition-transform",
                goalsOpen ? "rotate-90" : "",
              ].join(" ")}
              strokeWidth={2}
            />
          </button>
          {goalsOpen ? (
            <div className="profile-goals-grid">
              <GoalColumn term="short" goals={goalsShort} />
              <GoalColumn term="mid" goals={goalsMid} />
              <GoalColumn term="long" goals={goalsLong} />
            </div>
          ) : null}
        </section>
      </div>

      <ProfileAccountSheet
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        initialDisplayName={displayName}
        initialAvatarUrl={avatarUrl}
        email={email}
        emailVerified={emailVerified}
      />

      <ProfileSettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
