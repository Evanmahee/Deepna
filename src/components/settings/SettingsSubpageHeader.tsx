"use client";

import { SheetBackButton, SettingsBackLink } from "@/components/ui/SheetBackButton";

type SettingsSubpageHeaderProps = {
  title: string;
  backHref: string;
  backLabel?: string;
};

export function SettingsSubpageHeader({
  title,
  backHref,
  backLabel = "Retour aux réglages",
}: SettingsSubpageHeaderProps) {
  return (
    <div className="settings-subpage-sticky sticky top-0 z-[100]">
      <div className="glass-bar">
        <header className="px-4 py-3">
          <div className="relative flex h-11 items-center justify-between">
            <div className="relative z-[60] shrink-0">
              <SheetBackButton href={backHref} label={backLabel} />
            </div>
            <h1 className="title-safe-center pointer-events-none absolute inset-x-0 text-center text-xl font-semibold leading-[44px] text-white">
              {title}
            </h1>
            <span className="inline-block h-11 w-11 shrink-0" aria-hidden />
          </div>
        </header>
        <div className="mx-auto max-w-lg px-3 pb-3 pt-0">
          <SettingsBackLink href={backHref} label={backLabel} />
        </div>
      </div>
    </div>
  );
}
