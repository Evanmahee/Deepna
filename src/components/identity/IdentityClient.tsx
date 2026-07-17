"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { MantraDisplay } from "@/components/identity/MantraDisplay";
import { IdentitySection } from "@/components/identity/IdentitySection";
import { ProfileCheckinPreview } from "@/components/identity/ProfileCheckinPreview";
import {
  IDENTITY_REPS,
  activeIdentityPeriod,
  parseRepCount,
  totalRepsToday,
} from "@/lib/identity-reps";
import type { IdentityCheckinRow, IdentityPeriod } from "@/types/identity";

const PERIODS: { period: IdentityPeriod; title: string }[] = [
  { period: "morning", title: "Matin" },
  { period: "afternoon", title: "Après-midi" },
  { period: "evening", title: "Soir" },
];

type Props = {
  initialStatement: string | null;
  checkins: IdentityCheckinRow[];
  embedded?: boolean;
  variant?: "default" | "profile";
};

function byPeriod(rows: IdentityCheckinRow[]) {
  const m: Partial<Record<IdentityPeriod, IdentityCheckinRow>> = {};
  for (const r of rows) {
    m[r.period] = r;
  }
  return m;
}

export function IdentityClient({
  initialStatement,
  checkins,
  embedded = false,
  variant = "default",
}: Props) {
  const router = useRouter();
  const [mantra, setMantra] = useState(initialStatement ?? "");
  const [mantraError, setMantraError] = useState<string | null>(null);
  const [checkinsOpen, setCheckinsOpen] = useState(false);
  const map = byPeriod(checkins);
  const active = activeIdentityPeriod();

  const counts: Partial<Record<IdentityPeriod, number>> = {};
  for (const { period } of PERIODS) {
    counts[period] = parseRepCount(map[period]?.reflection);
  }
  const dayTotal = totalRepsToday(counts);

  async function saveMantra(next: string) {
    const previous = mantra;
    setMantra(next);
    setMantraError(null);
    try {
      const res = await fetch("/api/identity/statement", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identity_statement: next.trim() || null,
        }),
        credentials: "same-origin",
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(j.error ?? "Sauvegarde impossible");
      }
      router.refresh();
    } catch (e) {
      setMantra(previous);
      setMantraError(
        e instanceof Error ? e.message : "Impossible de sauvegarder le mantra",
      );
    }
  }

  const isProfile = variant === "profile";
  const activePeriod = PERIODS.find(({ period }) => period === active);

  return (
    <div
      className={[
        "flex w-full flex-col",
        isProfile ? "gap-3" : "gap-6",
        embedded && !isProfile ? "px-3 py-4" : "",
        !embedded ? "mx-auto max-w-lg gap-8 px-4 py-6 pb-28" : "",
      ].join(" ")}
    >
      {isProfile ? (
        <>
          <MantraDisplay
            value={mantra}
            onChange={(v) => void saveMantra(v)}
            variant={variant}
          />
          {mantraError ? (
            <p className="mt-2 text-xs text-red-400" role="alert">
              {mantraError}
            </p>
          ) : null}
        </>
      ) : (
        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Mon mantra
          </h2>
          <MantraDisplay
            value={mantra}
            onChange={(v) => void saveMantra(v)}
            variant={variant}
          />
          {mantraError ? (
            <p className="mt-2 text-xs text-red-400" role="alert">
              {mantraError}
            </p>
          ) : null}
        </section>
      )}

      <section
        className={[
          isProfile ? "profile-checkins-panel" : "",
          isProfile && !checkinsOpen ? "profile-checkins-panel--collapsed" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {isProfile ? (
          <>
            <button
              type="button"
              onClick={() => setCheckinsOpen((v) => !v)}
              className="profile-checkins-panel-header"
              aria-expanded={checkinsOpen}
            >
              <span className="profile-checkins-panel-title">
                <ShieldCheck
                  className="profile-checkins-panel-title__icon"
                  strokeWidth={2.1}
                  aria-hidden
                />
                Check-ins identité
              </span>
              <span className="profile-checkins-panel-meta">
                {dayTotal}/18 aujourd&apos;hui
              </span>
            </button>
            <div className="profile-checkins-panel-body">
              {!checkinsOpen && activePeriod ? (
                <ProfileCheckinPreview
                  title={activePeriod.title}
                  reps={IDENTITY_REPS[activePeriod.period]}
                  currentCount={counts[activePeriod.period] ?? 0}
                  isActive
                />
              ) : null}
              {checkinsOpen
                ? PERIODS.map(({ period, title }) => (
                    <IdentitySection
                      key={period}
                      period={period}
                      title={title}
                      reps={IDENTITY_REPS[period]}
                      mantra={mantra}
                      isActive={period === active}
                      currentCount={counts[period] ?? 0}
                      variant={variant}
                      nested
                    />
                  ))
                : null}
            </div>
          </>
        ) : (
          <>
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Check-ins identité
              </h2>
              <span className="text-xs text-neutral-500">
                {dayTotal}/18 aujourd&apos;hui
              </span>
            </div>
            <div className="flex flex-col gap-4">
              {PERIODS.map(({ period, title }) => (
                <IdentitySection
                  key={period}
                  period={period}
                  title={title}
                  reps={IDENTITY_REPS[period]}
                  mantra={mantra}
                  isActive={period === active}
                  currentCount={counts[period] ?? 0}
                  variant={variant}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
