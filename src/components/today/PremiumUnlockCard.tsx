"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { LiquidGlassSurface } from "@/components/ui/LiquidGlassSurface";
import { navigateApp } from "@/lib/app-nav";

type PremiumUnlockCardProps = {
  variant?: "card" | "pill";
};

/** CTA Premium — carte hero ou pill compacte dans le header Today. */
export function PremiumUnlockCard({ variant = "card" }: PremiumUnlockCardProps) {
  const router = useRouter();
  const isPill = variant === "pill";

  return (
    <button
      type="button"
      onClick={() => navigateApp("/premium", router)}
      className={[
        "premium-glass-card group",
        isPill ? "premium-glass-card--pill" : "",
      ].join(" ")}
    >
      {!isPill ? (
        <LiquidGlassSurface radius="auto" superellipse={2.6} intensity={0.85} />
      ) : null}
      <span className="premium-glass-card__icon" aria-hidden>
        <HabitEmojiDisplay emoji="👑" size={isPill ? 16 : 18} filled />
      </span>
      <span className="relative z-10 min-w-0 flex-1 text-left">
        <span className="premium-glass-card__title block truncate">
          {isPill ? "Deepna Premium" : "Débloquer tout avec Deepna Premium"}
        </span>
        {!isPill ? (
          <span className="premium-glass-card__subtitle mt-0.5 block truncate">
            Statistiques avancées, pilier illimité et plus encore
          </span>
        ) : (
          <span className="premium-glass-card__subtitle premium-glass-card__subtitle--pill block truncate">
            Stats avancées & plus
          </span>
        )}
      </span>
      <span className="premium-glass-card__chevron" aria-hidden>
        <ChevronRight
          className={[
            "transition-transform group-hover:translate-x-0.5",
            isPill ? "h-3.5 w-3.5" : "h-4 w-4",
          ].join(" ")}
        />
      </span>
    </button>
  );
}
