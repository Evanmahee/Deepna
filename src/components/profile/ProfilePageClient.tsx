"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Settings, Star } from "lucide-react";
import { NAV_TAB_ICONS } from "@/lib/nav-items";
import { IdentityClient } from "@/components/identity/IdentityClient";
import { GoalColumn } from "@/components/goals/GoalColumn";
import { ProfileAccountSheet } from "@/components/profile/ProfileAccountSheet";
import { ProfileSettingsSheet } from "@/components/profile/ProfileSettingsSheet";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { PROFILE_OPEN_SETTINGS_PARAM, PROFILE_OPEN_ACCOUNT_PARAM } from "@/lib/profile-settings-nav";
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
    function applyProfileHash() {
      const hash = window.location.hash.slice(1);
      if (hash === "goals") {
        setGoalsOpen(true);
        window.requestAnimationFrame(() => {
          document.getElementById("profile-goals")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
        return;
      }
      if (hash === "identity") {
        window.requestAnimationFrame(() => {
          document.getElementById("profile-identity")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      }
    }

    applyProfileHash();
    window.addEventListener("hashchange", applyProfileHash);
    return () => window.removeEventListener("hashchange", applyProfileHash);
  }, []);

  useEffect(() => {
    if (searchParams.get(PROFILE_OPEN_SETTINGS_PARAM) === "1") {
      setSettingsOpen(true);
      router.replace("/profile", { scroll: false });
    }
  }, [router, searchParams]);

  useEffect(() => {
    if (searchParams.get(PROFILE_OPEN_ACCOUNT_PARAM) === "1") {
      setAccountOpen(true);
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
          <div className="app-page-header__pill">
            <div className="flex min-w-0 items-center gap-3">
              <span className="app-page-header__icon" aria-hidden>
                <ProfileIcon className="h-[22px] w-[22px]" strokeWidth={2.2} />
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
      </header>

      <div className="profile-page-body mx-auto max-w-lg space-y-3 px-4 pb-4 pt-2">
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="profile-user-card w-full text-left"
        >
          <UserAvatar
            avatarUrl={avatarUrl}
            name={name}
            size={68}
            highlight
            className="profile-user-avatar"
          />
          <div className="min-w-0 flex-1">
            <p className="profile-user-card__name truncate">{name}</p>
            <p className="profile-user-card__email truncate">{email}</p>
          </div>
        </button>

        <div className="profile-stats-row">
          <div className="profile-stat-card">
            <span className="profile-stat-icon profile-stat-icon--streak" aria-hidden>
              <Star
                className="profile-stat-icon__glyph"
                strokeWidth={2}
                fill="currentColor"
              />
            </span>
            <div className="profile-stat-copy">
              <p className="profile-stat-value">{streak}</p>
              <p className="profile-stat-label">
                Série <span aria-hidden>🔥</span>
              </p>
            </div>
          </div>
          <div className="profile-stat-card">
            <span className="profile-stat-icon profile-stat-icon--habits" aria-hidden>
              <Star
                className="profile-stat-icon__glyph"
                strokeWidth={2}
                fill="currentColor"
              />
            </span>
            <div className="profile-stat-copy">
              <p className="profile-stat-value">{habitsCount}</p>
              <p className="profile-stat-label">Habitudes</p>
            </div>
          </div>
          <div className="profile-stat-card">
            <span className="profile-stat-icon profile-stat-icon--counters" aria-hidden>
              <Star
                className="profile-stat-icon__glyph"
                strokeWidth={2}
                fill="currentColor"
              />
            </span>
            <div className="profile-stat-copy">
              <p className="profile-stat-value">{countersCount}</p>
              <p className="profile-stat-label">Compteurs</p>
            </div>
          </div>
        </div>

        <div id="profile-identity">
          <IdentityClient
            embedded
            variant="profile"
            initialStatement={initialStatement}
            checkins={checkins}
          />
        </div>

        <section id="profile-goals" className="profile-goals-section">
          <button
            type="button"
            onClick={() => setGoalsOpen((v) => !v)}
            className="profile-menu-row w-full"
            aria-expanded={goalsOpen}
          >
            <span className="profile-menu-row__lead">
              <span className="profile-menu-row__icon-wrap" aria-hidden>
                <img
                  src="/backgrounds/profile-objectifs-icon-bubble.png"
                  alt=""
                  className="profile-menu-row__icon-img"
                />
              </span>
              <span className="profile-menu-row__label">
                Objectifs{goalsTotal > 0 ? ` (${goalsTotal})` : ""}
              </span>
            </span>
            <ChevronRight
              className={[
                "profile-menu-row__chevron shrink-0 transition-transform",
                goalsOpen ? "rotate-90" : "",
              ].join(" ")}
              strokeWidth={2}
              aria-hidden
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
