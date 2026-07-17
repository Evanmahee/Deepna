"use client";

import { AppEmojiIcon, AppIcon } from "@/components/ui/AppIcon";
import type { AppIconProps } from "@/components/ui/AppIcon";

type HabitEmojiDisplayProps = Omit<AppIconProps, "name"> & {
  emoji?: string | null;
  fallback?: string;
};

/** Affiche un emoji stocké en base via Material Symbols — rendu uniquement. */
export function HabitEmojiDisplay({
  emoji,
  fallback = "⭐",
  size = 22,
  className = "",
  style,
  ...props
}: HabitEmojiDisplayProps) {
  const value = emoji?.trim() || fallback;

  return (
    <AppEmojiIcon
      emoji={value}
      size={size}
      className={className}
      style={style}
      opticalSize={24}
      {...props}
    />
  );
}

/** Fallback étoile Material quand aucune icône n'est définie. */
export function HabitIconFallback({
  size = 22,
  className = "",
  ...props
}: Omit<AppIconProps, "name">) {
  return (
    <AppIcon name="star" size={size} filled className={className} {...props} />
  );
}
