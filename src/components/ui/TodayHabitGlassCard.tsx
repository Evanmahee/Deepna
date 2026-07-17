"use client";

import { forwardRef, useMemo, useRef } from "react";
import { VisibleLiquidGlassCanvas } from "@/components/ui/VisibleLiquidGlassCanvas";
import { useResolvedColorScheme } from "@/components/ThemeProvider";
import { resolveVividHabitColor } from "@/lib/habit-colors";
import {
  buildTodayHabitGlassCardStyle,
  isTodayHabitWebGlEnabled,
  resolveTodayLiquidGlassTint,
  TODAY_HABIT_GLASS_CARD_CLASS,
  TODAY_LIQUID_DISTORTION,
  type TodayLiquidGlassKind,
} from "@/lib/today-surface-styles";

type TodayHabitGlassCardProps = {
  accentColor: string;
  liquidKind?: TodayLiquidGlassKind;
  /** Index dans la liste d'habitudes — WebGL limité aux 6 premières. */
  webGlPriority?: number;
  as?: "div" | "li";
  className?: string;
  shellProps?: Omit<React.HTMLAttributes<HTMLElement>, "className" | "style">;
  overlay?: React.ReactNode;
  children: React.ReactNode;
  trailing?: React.ReactNode;
};

/** Enveloppe liquid glass — même DOM que HabitRow. */
export const TodayHabitGlassCard = forwardRef<
  HTMLDivElement | HTMLLIElement,
  TodayHabitGlassCardProps
>(function TodayHabitGlassCard(
  {
    accentColor,
    liquidKind = "habit",
    webGlPriority,
    as: Tag = "div",
    className = "",
    shellProps,
    overlay,
    children,
    trailing,
  },
  ref,
) {
  const colorScheme = useResolvedColorScheme();
  const shellRef = useRef<HTMLDivElement | HTMLLIElement>(null);
  const resolvedAccent = useMemo(
    () => resolveVividHabitColor(accentColor),
    [accentColor],
  );
  const surfaceStyle = useMemo(
    () => buildTodayHabitGlassCardStyle(resolvedAccent, colorScheme),
    [resolvedAccent, colorScheme],
  );
  const mergedClassName = `${TODAY_HABIT_GLASS_CARD_CLASS} ${className}`.trim();
  const liquidTint = useMemo(
    () => resolveTodayLiquidGlassTint(liquidKind, resolvedAccent),
    [liquidKind, resolvedAccent],
  );
  const webGlEnabled = isTodayHabitWebGlEnabled(webGlPriority);

  const setRef = (node: HTMLDivElement | HTMLLIElement | null) => {
    shellRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const glassLayers = (
    <>
      <VisibleLiquidGlassCanvas
        observeTargetRef={shellRef}
        tint={liquidTint}
        distortion={TODAY_LIQUID_DISTORTION[liquidKind]}
        rimOnly={colorScheme === "light"}
        enabled={webGlEnabled}
      />
      <span className="habit-glass-card__liquid-lens" aria-hidden />
      <span className="habit-glass-card__press-sheen" aria-hidden />
      {overlay}
      {children}
      {trailing ? (
        <div className="relative z-10 flex shrink-0 items-center gap-2">{trailing}</div>
      ) : null}
    </>
  );

  if (Tag === "li") {
    return (
      <li
        ref={setRef}
        className={mergedClassName}
        style={surfaceStyle}
        {...shellProps}
      >
        {glassLayers}
      </li>
    );
  }

  return (
    <div
      ref={setRef}
      className={mergedClassName}
      style={surfaceStyle}
      {...shellProps}
    >
      {glassLayers}
    </div>
  );
});
