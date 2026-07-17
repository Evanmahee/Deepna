import { HabitEmojiDisplay, HabitIconFallback } from "@/components/ui/HabitEmojiDisplay";

type HabitUserIconProps = {
  emoji?: string | null;
  size?: number;
  className?: string;
};

/** Icône d'habitude — Material Symbols (mapping depuis emoji en base). */
export function HabitUserIcon({
  emoji,
  size = 22,
  className = "",
}: HabitUserIconProps) {
  const value = emoji?.trim();
  if (!value) {
    return <HabitIconFallback size={size} className={className} />;
  }

  return <HabitEmojiDisplay emoji={value} size={size} className={className} />;
}
