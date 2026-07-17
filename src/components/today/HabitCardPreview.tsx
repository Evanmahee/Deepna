"use client";

import { Check, ChevronRight, Plus } from "lucide-react";
import { useResolvedColorScheme } from "@/components/ThemeProvider";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import type { ResolvedColorScheme } from "@/lib/color-scheme-prefs";
import { habitColorForeground, resolveVividHabitColor } from "@/lib/habit-colors";
import { habitCardGradientStyle } from "@/lib/habit-color-utils";

type HabitCardPreviewProps = {
  emoji: string;
  name?: string;
  subtitle?: string;
  color: string;
  className?: string;
  completed?: boolean;
  showRing?: boolean;
};

export function habitCardSurfaceStyle(
  color: string | null | undefined,
  scheme: ResolvedColorScheme = "dark",
) {
  const bg = resolveVividHabitColor(color);
  const fg = habitColorForeground(bg);
  const gradient = habitCardGradientStyle(bg, scheme);

  return {
    style: {
      ...gradient,
      color: fg,
    } as const,
    isLight: fg === "#000000",
    fg,
    bg,
  };
}

export function HabitCardPreview({
  emoji,
  name = "Nom de l'habitude",
  subtitle,
  color,
  className = "",
  completed = false,
  showRing = false,
}: HabitCardPreviewProps) {
  const colorScheme = useResolvedColorScheme();
  const { style, isLight, fg } = habitCardSurfaceStyle(color, colorScheme);

  const checkBorderIdle = isLight ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.55)";
  const checkBorderDone = isLight ? "rgba(0,0,0,0.9)" : "rgba(255,255,255,0.9)";
  const checkBgDone = isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.18)";

  if (showRing) {
    const ringColor = isLight ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.35)";
    return (
      <div
        className={`flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-neutral-900/80 px-3 py-3 ${className}`}
      >
        <span className="shrink-0" aria-hidden>
          <HabitEmojiDisplay emoji={emoji || "⭐"} size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{name}</p>
          {subtitle ? (
            <p className="truncate text-xs text-neutral-500">{subtitle}</p>
          ) : null}
        </div>
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center" aria-hidden>
          <svg viewBox="0 0 48 48" className="h-11 w-11 -rotate-90">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke={ringColor}
              strokeWidth="3"
            />
          </svg>
          <span className="absolute text-[10px] font-semibold text-neutral-500">0%</span>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-neutral-600" strokeWidth={2} />
      </div>
    );
  }

  return (
    <div
      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 shadow-sm transition-opacity ${completed ? "opacity-75" : ""} ${className}`}
      style={style}
    >
      <span className="shrink-0" aria-hidden>
        <HabitEmojiDisplay emoji={emoji || "⭐"} size={20} />
      </span>
      <p className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</p>
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
        style={{
          color: fg,
          borderColor: completed ? checkBorderDone : checkBorderIdle,
          backgroundColor: completed ? checkBgDone : "transparent",
        }}
        aria-hidden
      >
        {completed ? (
          <Check className="h-4 w-4" strokeWidth={3} />
        ) : (
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        )}
      </span>
    </div>
  );
}
