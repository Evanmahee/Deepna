"use client";

import Image from "next/image";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import {
  avatarInitials,
  isPhotoAvatar,
  parseEmojiAvatar,
} from "@/lib/avatar-presets";

type UserAvatarProps = {
  avatarUrl: string | null | undefined;
  name: string;
  size?: number;
  className?: string;
  highlight?: boolean;
};

export function UserAvatar({
  avatarUrl,
  name,
  size = 36,
  className = "",
  highlight = false,
}: UserAvatarProps) {
  const ring = highlight ? "ring-2 ring-primary" : "ring-1 ring-white/15";
  const emoji = parseEmojiAvatar(avatarUrl ?? null);

  if (emoji) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-white/10 ${ring} ${className}`}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.52) }}
        role="img"
        aria-label={name}
      >
        <span className="user-avatar__emoji" aria-hidden>
          <HabitEmojiDisplay emoji={emoji} size={Math.round(size * 0.52)} />
        </span>
      </span>
    );
  }

  if (isPhotoAvatar(avatarUrl)) {
    return (
      <span
        className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-white/10 ${ring} ${className}`}
        style={{ width: size, height: size }}
        role="img"
        aria-label={name}
      >
        <Image
          src={avatarUrl!}
          alt=""
          fill
          className="object-cover"
          unoptimized
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
        highlight
          ? "bg-primary text-white shadow-[0_0_24px_rgba(77,159,255,0.45)]"
          : "bg-white/10 text-white/80"
      } ${ring} ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.32)) }}
      aria-hidden
    >
      {avatarInitials(name)}
    </span>
  );
}
