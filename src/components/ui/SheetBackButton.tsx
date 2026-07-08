"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const backButtonClass =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/8 text-neutral-300 transition-colors hover:bg-white/12 hover:text-white active:scale-95";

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
    return (
      <Link href={href} className={backButtonClass} aria-label={label}>
        {icon}
      </Link>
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
