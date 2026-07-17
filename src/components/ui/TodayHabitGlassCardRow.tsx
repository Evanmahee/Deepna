"use client";

import { forwardRef } from "react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import {
  TodayHabitGlassCard,
} from "@/components/ui/TodayHabitGlassCard";
import type { TodayLiquidGlassKind } from "@/lib/today-surface-styles";

export type TodayHabitGlassCardRowProps = {
  accentColor: string;
  liquidKind?: TodayLiquidGlassKind;
  webGlPriority?: number;
  emoji: string;
  emojiStyle: React.CSSProperties;
  title: string;
  subtitle: string;
  trailing?: React.ReactNode;
  overlay?: React.ReactNode;
  className?: string;
  as?: "div" | "li";
  shellProps?: Omit<React.HTMLAttributes<HTMLElement>, "className" | "style">;
  bodyAriaLabel?: string;
  onBodyClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  bodyButtonProps?: Omit<
    React.ComponentPropsWithoutRef<"button">,
    "className" | "children" | "onClick" | "type"
  >;
};

/** Ligne carte Today — source unique (HabitRow, équipes, tâches). */
export const TodayHabitGlassCardRow = forwardRef<
  HTMLDivElement | HTMLLIElement,
  TodayHabitGlassCardRowProps
>(function TodayHabitGlassCardRow(
  {
    accentColor,
    liquidKind,
    webGlPriority,
    emoji,
    emojiStyle,
    title,
    subtitle,
    trailing,
    overlay,
    className = "",
    as = "div",
    shellProps,
    bodyAriaLabel,
    onBodyClick,
    bodyButtonProps,
  },
  ref,
) {
  return (
    <TodayHabitGlassCard
      ref={ref}
      as={as}
      accentColor={accentColor}
      liquidKind={liquidKind}
      webGlPriority={webGlPriority}
      className={className}
      shellProps={shellProps}
      overlay={overlay}
      trailing={trailing}
    >
      <button
        type="button"
        className="relative z-10 flex min-w-0 flex-1 items-center gap-4 text-left"
        onClick={onBodyClick}
        aria-label={bodyAriaLabel}
        {...bodyButtonProps}
      >
        <span
          className="today-habit-icon relative z-10 shrink-0"
          style={emojiStyle}
          aria-hidden
        >
          <HabitEmojiDisplay emoji={emoji} size={21} />
        </span>
        <div className="relative z-10 min-w-0 flex-1">
          <p className="today-habit-title truncate text-[0.9375rem] font-semibold leading-tight tracking-tight">
            {title}
          </p>
          <p className="today-habit-subtitle today-habit-subtitle--accent truncate">
            {subtitle}
          </p>
        </div>
      </button>
    </TodayHabitGlassCard>
  );
});
