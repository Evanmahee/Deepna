"use client";

import type { CSSProperties, ReactNode } from "react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";

type TodayGroupCardProps = {
  emoji: string;
  title: string;
  subtitle: string;
  trailing?: ReactNode;
  badge?: ReactNode;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
};

/** Carte équipe motivation — style glass unifié (maquette Today). */
export function TodayGroupCard({
  emoji,
  title,
  subtitle,
  trailing,
  badge,
  onClick,
  className = "",
  style,
}: TodayGroupCardProps) {
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`today-group-card w-full text-left ${className}`}
      style={style}
    >
      <span className="today-group-card__icon" aria-hidden>
        <HabitEmojiDisplay emoji={emoji} size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="today-group-card__title truncate">{title}</p>
        <p className="today-group-card__subtitle truncate">{subtitle}</p>
      </div>
      {badge}
      {trailing}
    </Tag>
  );
}
