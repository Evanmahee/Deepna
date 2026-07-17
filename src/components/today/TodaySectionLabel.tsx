"use client";

import { ChevronDown } from "lucide-react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { splitLeadingEmoji } from "@/lib/emoji-display";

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
  const { emoji, label } = splitLeadingEmoji(title);

  return (
    <button
      type="button"
      className={`today-section-label ${open ? "today-section-label--open" : ""}`}
      onClick={onClick}
      {...onLongPressProps}
    >
      <span className="today-section-label__heading min-w-0 flex-1 truncate text-left">
        {emoji ? (
          <HabitEmojiDisplay
            emoji={emoji}
            size={18}
            className="today-section-label__icon shrink-0"
          />
        ) : null}
        <span className="today-section-label__title">{label}</span>
        {timeRange ? (
          <span className="today-section-label__time tabular-nums">{timeRange}</span>
        ) : null}
      </span>
      <ChevronDown className="today-section-label__chevron" strokeWidth={2} aria-hidden />
    </button>
  );
}
