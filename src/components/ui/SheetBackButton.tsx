"use client";

import { ArrowLeft } from "lucide-react";
import { hardNavigate } from "@/lib/auth-session";

const backButtonClass =
  "relative z-[60] flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/8 text-neutral-300 transition-colors hover:bg-white/12 hover:text-white active:scale-95 touch-manipulation";

type SheetBackButtonProps = {
  href?: string;
  onClick?: () => void;
  label?: string;
};

export function SheetBackButton({
  href,
  onClick,
  label = "Retour",
}: SheetBackButtonProps) {
  const icon = <ArrowLeft className="h-5 w-5" strokeWidth={2} />;

  if (href) {
    const backHref = href;

    function goBack() {
      hardNavigate(backHref);
    }

    return (
      <button
        type="button"
        className={backButtonClass}
        aria-label={label}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          goBack();
        }}
        onTouchEnd={(event) => {
          event.preventDefault();
          event.stopPropagation();
          goBack();
        }}
      >
        {icon}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={backButtonClass}
      aria-label={label}
    >
      {icon}
    </button>
  );
}

export function SettingsBackLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <button
      type="button"
      className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600"
      onClick={() => hardNavigate(href)}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden />
      {label}
    </button>
  );
}
