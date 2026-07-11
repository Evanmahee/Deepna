"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, Search, X } from "lucide-react";
import { HeaderOrganizeButton } from "@/components/nav/HeaderOrganizeButton";
import { TodayAddMenu } from "@/components/today/TodayAddMenu";
import { LiquidGlassCanvas } from "@/components/ui/LiquidGlassCanvas";

const DURATION_MS = 320;

/** Boutons header Today — tailles explicites (Tailwind) pour garantir le rendu. */
const HEADER_ICON_BTN =
  "today-screen-icon-btn !size-[3.25rem] !min-h-[3.25rem] !min-w-[3.25rem] shrink-0 rounded-full [&_svg]:!size-6";
const HEADER_ICON_BTN_PRIMARY =
  "today-screen-icon-btn today-screen-icon-btn--primary !size-[3.25rem] !min-h-[3.25rem] !min-w-[3.25rem] shrink-0 rounded-full !text-[1.75rem] leading-none";

type TodayPageHeaderProps = {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  subtitle: string;
  onOpenCheckin?: () => void;
};

export function TodayPageHeader({
  searchQuery,
  onSearchQueryChange,
  subtitle,
  onOpenCheckin,
}: TodayPageHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    window.setTimeout(() => onSearchQueryChange(""), DURATION_MS);
  }, [onSearchQueryChange]);

  function openSearch() {
    setSearchOpen(true);
  }

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), DURATION_MS / 2);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeSearch();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen, closeSearch]);

  return (
    <header className="today-screen-header">
      <div className="relative mx-auto w-full max-w-md">
        <div
          className={[
            "today-screen-header__toolbar transition-all ease-out",
            searchOpen ? "pointer-events-none scale-[0.97] opacity-0" : "opacity-100",
          ].join(" ")}
          style={{ transitionDuration: `${DURATION_MS}ms` }}
        >
          <div className="today-screen-header__side today-screen-header__side--start">
            {onOpenCheckin ? (
              <button
                type="button"
                onClick={onOpenCheckin}
                className={HEADER_ICON_BTN}
                aria-label="Check-in horaire"
              >
                <Clock strokeWidth={1.9} />
              </button>
            ) : null}
            <HeaderOrganizeButton className={HEADER_ICON_BTN} />
          </div>

          <h1 className="today-screen-header__title">Aujourd&apos;hui</h1>

          <div className="today-screen-header__side today-screen-header__side--end">
            <button
              type="button"
              onClick={openSearch}
              className={HEADER_ICON_BTN}
              aria-label="Rechercher"
            >
              <Search strokeWidth={1.9} />
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className={`${HEADER_ICON_BTN_PRIMARY} relative isolate overflow-hidden`}
              aria-label="Ajouter"
            >
              <LiquidGlassCanvas tint={[0.43, 0.37, 0.94]} distortion={0.6} />
              <span className="relative z-10">+</span>
            </button>
          </div>
        </div>

        {!searchOpen ? (
          <p className="today-screen-header__meta">{subtitle}</p>
        ) : null}

        <div
          className={[
            "absolute inset-x-0 top-0 flex items-center gap-2 transition-all ease-out",
            searchOpen
              ? "translate-x-0 opacity-100"
              : "pointer-events-none translate-x-6 opacity-0",
          ].join(" ")}
          style={{
            transitionDuration: `${DURATION_MS}ms`,
            transitionDelay: searchOpen ? "100ms" : "0ms",
          }}
          aria-hidden={!searchOpen}
        >
          <label
            className={[
              "glass-dark flex h-11 min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-full px-4 transition-all ease-out",
              searchOpen ? "max-w-full opacity-100" : "max-w-[44px] opacity-0",
            ].join(" ")}
            style={{
              transitionDuration: `${DURATION_MS}ms`,
              transitionDelay: searchOpen ? "120ms" : "0ms",
            }}
          >
            <Search className="h-[18px] w-[18px] shrink-0 text-white" strokeWidth={2.2} />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Rechercher une habitude…"
              tabIndex={searchOpen ? 0 : -1}
              className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={closeSearch}
            tabIndex={searchOpen ? 0 : -1}
            className={HEADER_ICON_BTN}
            aria-label="Fermer la recherche"
          >
            <X strokeWidth={1.9} />
          </button>
        </div>
      </div>

      <TodayAddMenu open={addOpen} onClose={() => setAddOpen(false)} />
    </header>
  );
}
