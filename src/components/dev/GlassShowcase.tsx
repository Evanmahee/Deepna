"use client";

import { AppIcon } from "@/components/ui/AppIcon";

/**
 * Vitrine Liquid Glass Ultra — 4 niveaux de profondeur.
 * Route dev : /dev/glass
 */
export function GlassShowcase() {
  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-[var(--notion-bg)] px-5 pb-16 page-safe-top">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-16 top-24 h-56 w-56 rounded-full bg-[#5B5BD6]/14 blur-3xl" />
        <div className="absolute -right-10 top-48 h-72 w-72 rounded-full bg-[#818CF8]/12 blur-3xl" />
        <div className="absolute bottom-32 left-1/3 h-48 w-48 rounded-full bg-[#34D399]/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-md flex-col gap-7">
        <header className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--notion-text-secondary)]">
            Deepna · Liquid Glass Ultra
          </p>
          <h1 className="text-[1.75rem] font-semibold tracking-tight text-[var(--notion-text)]">
            4 niveaux de profondeur
          </h1>
        </header>

        <section className="space-y-2">
          <p className="text-xs text-[var(--notion-text-secondary)]">.glass-subtle</p>
          <div className="glass-subtle glass-interactive p-4">
            <p className="font-medium text-[var(--notion-text)]">Carte dans le flux</p>
            <p className="text-sm text-[var(--notion-text-secondary)]">blur 28px · saturate 200%</p>
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-xs text-[var(--notion-text-secondary)]">.glass-medium</p>
          <div className="glass-medium glass-interactive flex items-center gap-3 rounded-full px-4 py-3">
            <AppIcon name="search" size={20} />
            <span className="text-sm text-[var(--notion-text-secondary)]">Rechercher…</span>
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-xs text-[var(--notion-text-secondary)]">.glass-intense + .glass-lens</p>
          <button
            type="button"
            className="glass-intense glass-interactive glass-lens flex h-14 w-14 items-center justify-center rounded-full text-[var(--notion-accent)]"
          >
            <AppIcon name="add" size={28} weight={500} />
          </button>
        </section>

        <section className="relative space-y-2">
          <p className="text-xs text-[var(--notion-text-secondary)]">.glass-modal</p>
          <div className="glass-subtle space-y-2 p-3 opacity-80">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-xl bg-[var(--notion-bg-alt)]" />
            ))}
          </div>
          <div className="glass-modal glass-interactive glass-lens absolute inset-x-0 top-10 p-5">
            <p className="text-lg font-semibold text-[var(--notion-text)]">Sheet modale</p>
            <p className="mt-1 text-sm text-[var(--notion-text-secondary)]">
              blur 36px · ombre 0 32px 80px · réfraction sur les bords
            </p>
            <button
              type="button"
              className="mt-4 w-full rounded-2xl bg-[var(--notion-accent)] py-3 text-sm font-medium text-white"
            >
              Action primaire
            </button>
          </div>
          <div className="h-44" aria-hidden />
        </section>

        <div className="glass-nav-surface glass-lens relative flex items-center justify-around rounded-[28px] px-3 py-3">
          {(["home", "bar_chart", "person"] as const).map((icon) => (
            <AppIcon key={icon} name={icon} size={22} className="text-[var(--notion-text-secondary)]" />
          ))}
        </div>
      </div>
    </div>
  );
}
