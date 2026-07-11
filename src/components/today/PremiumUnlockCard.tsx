"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { LiquidGlassCanvas } from "@/components/ui/LiquidGlassCanvas";

export function PremiumUnlockCard() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.push("/premium")}
      className="group relative isolate flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-surface px-4 py-4 text-left shadow-sm transition-all duration-200 hover:border-primary/25 hover:bg-[#181d28] active:scale-[0.99]"
    >
      <LiquidGlassCanvas tint={[0.43, 0.37, 0.94]} distortion={1} />
      <span
        className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-xl ring-1 ring-primary/20"
        aria-hidden
      >
        👑
      </span>
      <span className="relative z-10 min-w-0 flex-1">
        <span className="block text-sm font-semibold text-white">
          Débloquer tout avec Deepna Premium
        </span>
        <span className="mt-0.5 block text-xs text-muted">
          Statistiques avancées, pilier illimité et plus encore
        </span>
      </span>
      <ChevronRight
        className="relative z-10 h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
        aria-hidden
      />
    </button>
  );
}
