"use client";

import { Check, Plus } from "lucide-react";

type TodayHabitPlusButtonProps = {
  onClick: (e: React.MouseEvent) => void;
  disabled?: boolean;
  ariaLabel: string;
  ariaPressed?: boolean;
  variant?: "plus" | "check";
  completed?: boolean;
};

/** Bouton d'action Today — cercle sombre + icône blanche (maquette). */
export function TodayHabitPlusButton({
  onClick,
  disabled = false,
  ariaLabel,
  ariaPressed,
  variant = "plus",
  completed = false,
}: TodayHabitPlusButtonProps) {
  const isCheck = variant === "check" && completed;

  return (
    <button
      type="button"
      data-no-long-press
      data-habit-action
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      className={`today-action-btn relative z-10 transition-all duration-200 disabled:opacity-50 active:scale-[0.97] ${
        isCheck ? "today-action-btn--check" : "text-white"
      }`}
    >
      {isCheck ? (
        <Check className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.5} aria-hidden />
      ) : (
        <Plus className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.5} aria-hidden />
      )}
    </button>
  );
}
