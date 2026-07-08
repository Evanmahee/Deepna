"use client";

import { Search, Settings } from "lucide-react";
import { NAV_TAB_ICONS, type NavTabIconKey } from "@/lib/nav-items";
import { SheetBackButton } from "@/components/ui/SheetBackButton";
import { HeaderActions } from "@/components/nav/HeaderActions";
import { HeaderOrganizeButton } from "@/components/nav/HeaderOrganizeButton";

export type PageHeaderAction = "add" | "search" | "settings";

type PageHeaderProps = {
  title: string;
  subtitle?: string | null;
  /** @deprecated Préférer `subtitle` */
  greeting?: string | null;
  icon?: NavTabIconKey;
  action?: PageHeaderAction | null;
  onAction?: () => void;
  /** Ouvre TodayAddMenu / CreateGoalModal (page Stats, etc.) */
  useAddMenu?: boolean;
  showOrganize?: boolean;
  centerTitle?: boolean;
  closeHref?: string;
};

const PRIMARY_BTN =
  "app-page-header__btn app-page-header__btn--primary text-2xl font-light leading-none";
const GLASS_BTN = "app-page-header__btn app-page-header__btn--glass";

function PageHeaderTitleBlock({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle: string | null;
  icon?: NavTabIconKey;
}) {
  const Icon = icon ? NAV_TAB_ICONS[icon] : null;

  return (
    <div className="flex min-w-0 items-center gap-3">
      {Icon ? (
        <span className="app-page-header__icon" aria-hidden>
          <Icon className="h-[19px] w-[19px]" strokeWidth={2.35} />
        </span>
      ) : null}
      <div className="min-w-0">
        <h1 className="app-page-header__title">{title}</h1>
        {subtitle ? <p className="app-page-header__subtitle">{subtitle}</p> : null}
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  greeting,
  icon,
  action,
  onAction,
  useAddMenu = false,
  showOrganize = false,
  centerTitle = false,
  closeHref,
}: PageHeaderProps) {
  const sub = subtitle ?? greeting ?? null;

  if (centerTitle) {
    return (
      <header className="app-page-header">
        <div className="app-page-header__inner mx-auto max-w-lg px-4">
          <div className="relative flex h-[38px] items-center justify-between py-4">
            <div className="relative z-10 shrink-0">
              {closeHref ? (
                <SheetBackButton href={closeHref} label="Retour" />
              ) : showOrganize ? (
                <HeaderOrganizeButton />
              ) : (
                <span className="inline-block h-[38px] w-[38px]" aria-hidden />
              )}
            </div>
            <h1 className="pointer-events-none absolute inset-x-0 text-center text-xl font-semibold leading-[38px] text-white">
              {title}
            </h1>
            <div className="relative z-10 shrink-0">
              {action === "add" && useAddMenu ? (
                <HeaderActions showSearch={false} addButtonClassName={PRIMARY_BTN} />
              ) : (
                <span className="inline-block h-[38px] w-[38px]" aria-hidden />
              )}
            </div>
          </div>
        </div>
        <div className="app-page-header__rule" aria-hidden />
      </header>
    );
  }

  return (
    <header className="app-page-header">
      <div className="app-page-header__inner mx-auto max-w-lg px-4">
        <div className="flex items-center justify-between gap-3 py-4">
          <PageHeaderTitleBlock title={title} subtitle={sub} icon={icon} />
          <div className="shrink-0">
            {action === "add" && useAddMenu ? (
              <HeaderActions showSearch={false} addButtonClassName={PRIMARY_BTN} />
            ) : action === "add" ? (
              <button
                type="button"
                onClick={onAction}
                className={PRIMARY_BTN}
                aria-label="Ajouter"
              >
                +
              </button>
            ) : action === "search" ? (
              <button
                type="button"
                onClick={onAction}
                className={GLASS_BTN}
                aria-label="Rechercher"
              >
                <Search className="h-[17px] w-[17px]" strokeWidth={2.2} />
              </button>
            ) : action === "settings" ? (
              <button
                type="button"
                onClick={onAction}
                className={GLASS_BTN}
                aria-label="Réglages"
              >
                <Settings className="h-[17px] w-[17px]" strokeWidth={2.2} />
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <div className="app-page-header__rule" aria-hidden />
    </header>
  );
}
