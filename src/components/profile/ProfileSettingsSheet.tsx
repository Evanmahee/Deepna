"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronRight, Palette, Settings, X } from "lucide-react";
import { SheetBackButton } from "@/components/ui/SheetBackButton";
import { SettingsAppearanceSection } from "@/components/settings/SettingsAppearanceSection";
import { SettingsNotificationsSection } from "@/components/settings/SettingsNotificationsSection";
import {
  settingsHref,
} from "@/lib/profile-settings-nav";

type ProfileSettingsSheetProps = {
  open: boolean;
  onClose: () => void;
};

type SheetView = "menu" | "appearance" | "notifications";

const MENU_ITEMS = [
  {
    id: "notifications" as const,
    label: "Notifications",
    description: "Rappels push et sons",
    icon: Bell,
  },
  {
    id: "appearance" as const,
    label: "Apparence",
    description: "Thème, tri et affichage",
    icon: Palette,
  },
  {
    id: "all" as const,
    href: settingsHref({ fromProfile: true }),
    label: "Tous les réglages",
    description: "Compte, abonnement, données",
    icon: Settings,
  },
] as const;

const SUBVIEW_TITLES: Record<Exclude<SheetView, "menu">, string> = {
  appearance: "Apparence",
  notifications: "Notifications",
};

export function ProfileSettingsSheet({ open, onClose }: ProfileSettingsSheetProps) {
  const router = useRouter();
  const [view, setView] = useState<SheetView>("menu");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setView("menu");
      setMsg(null);
      setErr(null);
    }
  }, [open]);

  if (!open) return null;

  const isSubView = view !== "menu";

  function closeSheet() {
    setView("menu");
    setMsg(null);
    setErr(null);
    onClose();
  }

  function backToMenu() {
    setView("menu");
    setMsg(null);
    setErr(null);
  }

  function openSortFromSheet() {
    closeSheet();
    router.push(settingsHref({ sort: true, fromProfile: true }));
  }

  return (
    <div className="glass-overlay fixed inset-0 z-[220] flex flex-col justify-end">
      <button
        type="button"
        className="absolute inset-0"
        aria-label="Fermer"
        onClick={closeSheet}
      />
      <div
        className={[
          "glass-sheet-dark relative z-10 flex w-full flex-col rounded-t-[28px] px-4 pb-8 pt-3",
          isSubView ? "max-h-[88vh]" : "",
        ].join(" ")}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-settings-sheet-title"
      >
        <div className="mx-auto mb-4 h-1 w-10 shrink-0 rounded-full bg-white/20" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            {isSubView ? (
              <SheetBackButton onClick={backToMenu} />
            ) : null}
            <h2
              id="profile-settings-sheet-title"
              className="truncate text-lg font-semibold text-white"
            >
              {isSubView ? SUBVIEW_TITLES[view] : "Réglages"}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSheet}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/8 text-neutral-300 hover:bg-white/12 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {view === "menu" ? (
          <div className="flex flex-col gap-2">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;

              if (item.id === "all") {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={closeSheet}
                    className="profile-settings-sheet-row"
                  >
                    <span className="profile-settings-sheet-icon" aria-hidden>
                      <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-medium text-white">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-sm text-neutral-500">
                        {item.description}
                      </span>
                    </span>
                    <ChevronRight
                      className="h-5 w-5 shrink-0 text-neutral-500"
                      strokeWidth={2}
                    />
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className="profile-settings-sheet-row"
                >
                  <span className="profile-settings-sheet-icon" aria-hidden>
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block text-base font-medium text-white">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-sm text-neutral-500">
                      {item.description}
                    </span>
                  </span>
                  <ChevronRight
                    className="h-5 w-5 shrink-0 text-neutral-500"
                    strokeWidth={2}
                  />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="settings-ios-page min-h-0 overflow-y-auto pb-2">
            {view === "appearance" ? (
              <SettingsAppearanceSection
                onSoon={setMsg}
                onOpenSort={openSortFromSheet}
              />
            ) : (
              <SettingsNotificationsSection
                onMessage={setMsg}
                onError={setErr}
                onSoon={setMsg}
              />
            )}
            {msg ? (
              <p className="mt-3 px-3 text-sm text-emerald-400">{msg}</p>
            ) : null}
            {err ? (
              <p className="mt-3 px-3 text-sm text-red-400">{err}</p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
