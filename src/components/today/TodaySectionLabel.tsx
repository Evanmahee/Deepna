"use client";

import { ChevronDown } from "lucide-react";

type TodaySectionLabelProps = {
  title: string;
  timeRange?: string | null;
  open?: boolean;
  onClick?: () => void;
  onLongPressProps?: Record<string, unknown>;
};

export function TodaySectionLabel({
  title,
  timeRange,
  open = true,
  onClick,
  onLongPressProps,
}: TodaySectionLabelProps) {
  return (
    <button
      type="button"
      className={`today-section-label ${open ? "today-section-label--open" : ""}`}
      onClick={onClick}
      {...onLongPressProps}
    >
      <span className="today-section-label__heading min-w-0 flex-1 truncate text-left">
        <span className="today-section-label__title">{title}</span>
        {timeRange ? (
          <span className="today-section-label__time tabular-nums">{timeRange}</span>
        ) : null}
      </span>
      <ChevronDown className="today-section-label__chevron" strokeWidth={2} aria-hidden />
    </button>
  );
}
