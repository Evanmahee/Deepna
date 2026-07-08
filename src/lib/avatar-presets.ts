export type AvatarPresetSection = {
  title: string;
  emojis: string[];
};

/** Emojis proposés comme avatar (visages, animaux, nature, symboles). */
export const AVATAR_PRESET_SECTIONS: AvatarPresetSection[] = [
  {
    title: "Visages",
    emojis: [
      "😀", "😃", "😄", "😁", "😊", "🥰", "😎", "🤩", "🥳", "😇",
      "🤗", "🤠", "🥸", "😺", "🐶", "🐱", "🐻", "🐼", "🦊", "🐸",
    ],
  },
  {
    title: "Animaux",
    emojis: [
      "🦁", "🐯", "🐨", "🐰", "🐹", "🐭", "🐮", "🐷", "🐵", "🦄",
      "🐝", "🦋", "🐢", "🐙", "🦉", "🐧", "🦩", "🐳", "🦈", "🐉",
    ],
  },
  {
    title: "Nature",
    emojis: [
      "🌸", "🌺", "🌻", "🌹", "🌷", "🍀", "🌿", "🌳", "🌴", "🌵",
      "🌊", "🔥", "⚡", "🌈", "☀️", "🌙", "⭐", "✨", "💫", "🪐",
    ],
  },
  {
    title: "Sport & énergie",
    emojis: [
      "💪", "🏃", "🚴", "🏊", "🧘", "⚽", "🏀", "🎾", "🏆", "🥇",
      "🎯", "🔥", "⚡", "🚀", "🛹", "⛷️", "🏄", "🥊", "🤸", "🧗",
    ],
  },
  {
    title: "Créatif",
    emojis: [
      "🎨", "🎭", "🎬", "🎵", "🎸", "🎹", "🎤", "📷", "✏️", "🖌️",
      "💡", "🔮", "🎲", "🧩", "📚", "✍️", "🎧", "🎮", "🕹️", "🪄",
    ],
  },
  {
    title: "Symboles",
    emojis: [
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "💎", "👑",
      "🔱", "⚜️", "☯️", "♾️", "🔆", "🛡️", "🗝️", "🧿", "☮️", "✌️",
    ],
  },
];

const ALLOWED = new Set(
  AVATAR_PRESET_SECTIONS.flatMap((s) => s.emojis),
);

export const EMOJI_AVATAR_PREFIX = "emoji:";

export function formatEmojiAvatar(emoji: string): string {
  return `${EMOJI_AVATAR_PREFIX}${emoji}`;
}

export function parseEmojiAvatar(avatarUrl: string | null | undefined): string | null {
  if (!avatarUrl?.startsWith(EMOJI_AVATAR_PREFIX)) return null;
  const emoji = avatarUrl.slice(EMOJI_AVATAR_PREFIX.length);
  return emoji || null;
}

export function isPhotoAvatar(avatarUrl: string | null | undefined): boolean {
  return Boolean(
    avatarUrl &&
      !avatarUrl.startsWith(EMOJI_AVATAR_PREFIX) &&
      (avatarUrl.startsWith("http://") || avatarUrl.startsWith("https://")),
  );
}

export function isAllowedAvatarEmoji(emoji: string): boolean {
  return ALLOWED.has(emoji);
}

export function avatarInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}
