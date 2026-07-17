"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, Plus, Search, X } from "lucide-react";
import { HeaderOrganizeButton } from "@/components/nav/HeaderOrganizeButton";
import { TodayAddMenu } from "@/components/today/TodayAddMenu";

const DURATION_MS = 320;

type TodayPageHeaderProps = {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onSearchOpenChange?: (open: boolean) => void;
  subtitle?: string | null;
  onOpenCheckin?: () => void;
};

export function TodayPageHeader({
  searchQuery,
  onSearchQueryChange,
  onSearchOpenChange,
  subtitle,
  onOpenCheckin,
}: TodayPageHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const openSearch = useCallback(() => {
    setSearchOpen(true);
    onSearchOpenChange?.(true);
  }, [onSearchOpenChange]);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    onSearchOpenChange?.(false);
    window.setTimeout(() => onSearchQueryChange(""), DURATION_MS);
  }, [onSearchOpenChange, onSearchQueryChange]);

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

  useEffect(() => {
    function onShortcut(e: KeyboardEvent) {
      if (searchOpen) return;
      const mod = e.metaKey || e.ctrlKey;
      if (!mod || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      openSearch();
    }
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [searchOpen, openSearch]);

  return (
    <header className="today-screen-header">
      <div
        className={[
          "today-screen-header__surface transition-all ease-out",
          searchOpen ? "pointer-events-none opacity-0" : "opacity-100",
        ].join(" ")}
        style={{ transitionDuration: `${DURATION_MS}ms` }}
      >
        <div className="today-screen-header__card">
          <div className="today-screen-header__hero">
            <HeaderOrganizeButton className="today-screen-header__organize today-screen-header__hero-organize" />
            <div className="today-screen-header__hero-text">
              <h1 className="today-screen-header__title">Aujourd&apos;hui</h1>
              {subtitle ? <p className="today-screen-header__meta">{subtitle}</p> : null}
            </div>
            <div className="today-screen-header__hero-actions">
              {onOpenCheckin ? (
                <button
                  type="button"
                  onClick={onOpenCheckin}
                  className="today-screen-header__btn"
                  aria-label="Check-in horaire"
                >
                  <Clock strokeWidth={2} />
                </button>
              ) : null}
              <button
                type="button"
                onClick={openSearch}
                className="today-screen-header__btn"
                aria-label="Rechercher"
              >
                <Search strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="today-screen-header__btn today-screen-header__btn--plus-sun"
                aria-label="Ajouter"
              >
                <Plus strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        className={[
          "today-screen-header__search-overlay transition-all ease-out",
          searchOpen ? "today-screen-header__search-overlay--open" : "",
        ].join(" ")}
        style={{ transitionDuration: `${DURATION_MS}ms` }}
        aria-hidden={!searchOpen}
      >
        <label className="today-screen-header__search-overlay-field">
          <Search className="today-screen-header__search-icon" strokeWidth={2.2} />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Rechercher une habitude…"
            tabIndex={searchOpen ? 0 : -1}
          />
        </label>
        <button
          type="button"
          onClick={closeSearch}
          tabIndex={searchOpen ? 0 : -1}
          className="today-screen-header__btn"
          aria-label="Fermer la recherche"
        >
          <X strokeWidth={2} />
        </button>
      </div>

      <TodayAddMenu open={addOpen} onClose={() => setAddOpen(false)} />
    </header>
  );
}
