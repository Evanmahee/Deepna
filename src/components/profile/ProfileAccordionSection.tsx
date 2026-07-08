"use client";

import { ChevronDown } from "lucide-react";

type ProfileAccordionSectionProps = {
  id: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
};

export function ProfileAccordionSection({
  id,
  title,
  open,
  onOpenChange,
  children,
}: ProfileAccordionSectionProps) {
  return (
    <details
      id={id}
      open={open}
      onToggle={(e) => onOpenChange(e.currentTarget.open)}
      className="group glass-sheet-dark glass-sheet-dark--card scroll-mt-2 overflow-hidden rounded-2xl"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 marker:content-none [&::-webkit-details-marker]:hidden">
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <ChevronDown
          className="h-5 w-5 shrink-0 text-neutral-400 transition-transform duration-200 group-open:rotate-180"
          strokeWidth={2.25}
          aria-hidden
        />
      </summary>
      <div className="border-t border-white/10">{children}</div>
    </details>
  );
}
