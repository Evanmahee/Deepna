"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SettingsBackLink, SheetBackButton } from "@/components/ui/SheetBackButton";
import {
  isSettingsFromProfile,
  settingsBackLabel,
  settingsBackTarget,
  settingsHref,
} from "@/lib/profile-settings-nav";

function SettingsPageHeaderInner() {
  const searchParams = useSearchParams();
  const isSort = searchParams.get("sort") === "1";
  const isTeams = searchParams.get("teams") === "1";
  const isSubpage = isSort || isTeams;
  const fromProfile = isSettingsFromProfile(searchParams.get("from"));

  const backTarget = isSubpage
    ? settingsHref({ fromProfile })
    : settingsBackTarget(searchParams.get("from"));

  const backLabel = isSubpage
    ? "Retour aux réglages"
    : settingsBackLabel(searchParams.get("from"));

  const pageTitle = isSort
    ? "Tri et affichage"
    : isTeams
      ? "Équipes sur Aujourd'hui"
      : "Paramètres";

  return (
    <div className="sticky top-0 z-[100]">
      <header className="glass-bar px-4 py-3">
        <div className="relative flex h-11 items-center justify-between">
          <div className="relative z-[60] shrink-0">
            <SheetBackButton href={backTarget} label={backLabel} />
          </div>
          <h1 className="title-safe-center pointer-events-none absolute inset-x-0 text-center text-xl font-semibold leading-[44px] text-white">
            {pageTitle}
          </h1>
          <span className="inline-block h-11 w-11 shrink-0" aria-hidden />
        </div>
      </header>
      <div className="mx-auto max-w-lg bg-transparent px-3 pb-1 pt-2">
        <SettingsBackLink href={backTarget} label={backLabel} />
      </div>
    </div>
  );
}

export function SettingsPageHeader() {
  return (
    <Suspense
      fallback={
        <div className="sticky top-0 z-[100]">
          <header className="glass-bar px-4 py-3">
            <div className="relative flex h-11 items-center justify-center">
              <h1 className="text-xl font-semibold text-white">Paramètres</h1>
            </div>
          </header>
        </div>
      }
    >
      <SettingsPageHeaderInner />
    </Suspense>
  );
}
