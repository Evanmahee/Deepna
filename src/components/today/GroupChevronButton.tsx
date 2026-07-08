"use client";

import { ChevronDown } from "lucide-react";

type GroupChevronButtonProps = {
  completed?: number;
  total?: number;
  expanded?: boolean;
};

/** Chevron carte groupe — trait fin, sans cercle (maquette). */
export function GroupChevronButton({ expanded = false }: GroupChevronButtonProps) {
  return (
    <span
      className="today-group-card__chevron shrink-0"
      data-group-chevron
      data-no-long-press
      aria-hidden
    >
      <ChevronDown
        className={`h-4 w-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
        strokeWidth={2}
      />
    </span>
  );
}
