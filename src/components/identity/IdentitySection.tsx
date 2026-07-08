"use client";

import { CheckinButton } from "@/components/identity/CheckinButton";
import type { IdentityPeriod } from "@/types/identity";

type IdentitySectionProps = {
  period: IdentityPeriod;
  title: string;
  reps: number;
  mantra: string;
  isActive?: boolean;
  currentCount: number;
  variant?: "default" | "profile";
  nested?: boolean;
};

export function IdentitySection({
  period,
  title,
  reps,
  mantra,
  isActive = false,
  currentCount,
  variant = "default",
  nested = false,
}: IdentitySectionProps) {
  const done = currentCount >= reps;
  const isProfile = variant === "profile";

  return (
    <section
      className={[
        isProfile
          ? nested
            ? "profile-checkin-card profile-checkin-card--nested"
            : "profile-checkin-card"
          : "glass rounded-xl p-4 shadow-sm transition-all",
        done && !isProfile ? "opacity-90" : "",
        isActive && !isProfile ? "ring-2 ring-primary/60 bg-primary/10" : "",
        isActive && isProfile && !nested ? "profile-checkin-card--active" : "",
        isActive && isProfile && nested ? "profile-checkin-card--active-nested" : "",
      ].join(" ")}
    >
      <div
        className={[
          "flex items-start justify-between gap-3",
          isProfile && nested ? "mb-2.5" : "mb-3",
        ].join(" ")}
      >
        <div>
          <div className="flex items-center gap-2">
            <h3
              className={
                isProfile && nested
                  ? "text-base font-semibold text-white"
                  : "text-lg font-semibold text-white"
              }
            >
              {title}
            </h3>
            {isActive ? (
              <span
                className={
                  isProfile
                    ? "profile-now-badge"
                    : "rounded-full bg-primary/30 px-2 py-0.5 text-[10px] font-medium uppercase text-primary"
                }
              >
                Maintenant
              </span>
            ) : null}
          </div>
          <p
            className={
              isProfile
                ? "text-sm text-neutral-500"
                : "text-sm text-neutral-400"
            }
          >
            Progression :{" "}
            {isProfile ? (
              <>
                {currentCount}/{reps}
              </>
            ) : (
              <span className="font-mono font-semibold text-white">
                {currentCount}/{reps}
              </span>
            )}
          </p>
        </div>
        {done ? (
          <span className="text-2xl text-emerald-400" aria-label="Terminé">
            ✓
          </span>
        ) : null}
      </div>
      <CheckinButton
        period={period}
        mantra={mantra}
        disabled={done}
        currentCount={currentCount}
        targetReps={reps}
      />
    </section>
  );
}
