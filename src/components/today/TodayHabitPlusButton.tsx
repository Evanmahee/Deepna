"use client";

import { Check, ChevronDown, Plus } from "lucide-react";

type TodayHabitPlusButtonProps = {
  onClick: (e: React.MouseEvent) => void;
  disabled?: boolean;
  ariaLabel: string;
  ariaPressed?: boolean;
  variant?: "plus" | "check" | "chevron";
  completed?: boolean;
  expanded?: boolean;
};

/** Bouton d'action Today — cercle glass (plus, check ou chevron). */
export function TodayHabitPlusButton({
  onClick,
  disabled = false,
  ariaLabel,
  ariaPressed,
  variant = "plus",
  completed = false,
  expanded = false,
}: TodayHabitPlusButtonProps) {
  const isCheck = variant === "check" && completed;
  const isChevron = variant === "chevron";

  return (
    <button
      type="button"
      data-no-long-press
      data-habit-action={isChevron ? undefined : true}
      data-group-chevron={isChevron ? true : undefined}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      aria-expanded={isChevron ? expanded : undefined}
      className={`today-action-btn motion-press relative z-10 transition-all duration-200 disabled:opacity-50 ${
        isCheck ? "today-action-btn--check" : ""
      }`}
    >
      {isCheck ? (
        <Check className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.5} aria-hidden />
      ) : isChevron ? (
        <ChevronDown
          className={`h-[1.125rem] w-[1.125rem] transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          strokeWidth={2.5}
          aria-hidden
        />
      ) : (
        <Plus className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.5} aria-hidden />
      )}
    </button>
  );
}
