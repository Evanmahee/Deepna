"use client";

import { useEffect, useRef, useState } from "react";
import { LiquidGlassCanvas } from "@/components/ui/LiquidGlassCanvas";
import {
  releaseLiquidGlass,
  tryAcquireLiquidGlass,
} from "@/lib/liquid-glass-pool";

type VisibleLiquidGlassCanvasProps = {
  tint?: [number, number, number];
  distortion?: number;
  rimOnly?: boolean;
  /** Monte le canvas uniquement quand le parent est visible (IntersectionObserver). */
  observeTargetRef: React.RefObject<HTMLElement | null>;
  /** false = fallback CSS uniquement (hors des 6 premières cartes habit). */
  enabled?: boolean;
};

/**
 * Canvas liquid glass monté seulement si visible à l'écran et si un slot
 * WebGL est disponible — le fallback CSS du parent prend le relais sinon.
 */
export function VisibleLiquidGlassCanvas({
  tint,
  distortion,
  rimOnly,
  observeTargetRef,
  enabled = true,
}: VisibleLiquidGlassCanvasProps) {
  const [inView, setInView] = useState(false);
  const [hasSlot, setHasSlot] = useState(false);
  const slotHeld = useRef(false);

  useEffect(() => {
    const target = observeTargetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { rootMargin: "72px 0px", threshold: 0.08 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [observeTargetRef]);

  const shouldRender = enabled && inView;

  useEffect(() => {
    if (!shouldRender) {
      if (slotHeld.current) {
        releaseLiquidGlass();
        slotHeld.current = false;
      }
      setHasSlot(false);
      return;
    }

    if (tryAcquireLiquidGlass()) {
      slotHeld.current = true;
      setHasSlot(true);
      return () => {
        if (slotHeld.current) {
          releaseLiquidGlass();
          slotHeld.current = false;
        }
        setHasSlot(false);
      };
    }

    setHasSlot(false);
  }, [shouldRender]);

  if (!shouldRender || !hasSlot) return null;

  return <LiquidGlassCanvas tint={tint} distortion={distortion} rimOnly={rimOnly} />;
}
