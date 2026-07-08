"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SheetBackButton } from "@/components/ui/SheetBackButton";
import {
  isSettingsFromProfile,
  profileHrefWithSettingsMenu,
  settingsHref,
} from "@/lib/profile-settings-nav";

function SettingsPageHeaderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSort = searchParams.get("sort") === "1";
  const fromProfile = isSettingsFromProfile(searchParams.get("from"));

  function handleBack() {
    if (isSort) {
      router.push(settingsHref({ fromProfile }));
      return;
    }
    if (fromProfile) {
      router.push(profileHrefWithSettingsMenu());
      return;
    }
    router.push("/profile");
  }

  return (
    <header className="glass-bar px-4 py-3">
      <div className="relative flex h-9 items-center justify-between">
        <div className="relative z-10 shrink-0">
          <SheetBackButton
            onClick={handleBack}
            label={
              isSort
                ? "Retour aux paramètres"
                : fromProfile
                  ? "Retour aux réglages"
                  : "Retour au profil"
            }
          />
        </div>
        <h1 className="pointer-events-none absolute inset-x-0 text-center text-xl font-semibold leading-9 text-white">
          {isSort ? "Tri des habitudes" : "Paramètres"}
        </h1>
        <span className="inline-block h-9 w-9 shrink-0" aria-hidden />
      </div>
    </header>
  );
}

export function SettingsPageHeader() {
  return (
    <Suspense
      fallback={
        <header className="glass-bar px-4 py-3">
          <div className="relative flex h-9 items-center justify-center">
            <h1 className="text-xl font-semibold text-white">Paramètres</h1>
          </div>
        </header>
      }
    >
      <SettingsPageHeaderInner />
    </Suspense>
  );
}
