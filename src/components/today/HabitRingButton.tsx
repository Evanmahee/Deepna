"use client";

import { useCallback, useId, useRef, useState } from "react";
import { Check, Plus } from "lucide-react";
import { getPillarAccentColor } from "@/lib/habit-pillars";

type HabitRingButtonProps = {
  /** Progression 0–100 (mesurable : % cible ; booléen : 0 ou 100). */
  progressPct: number;
  pillar?: string | null;
  habitId?: string;
  accentColor?: string;
  disabled?: boolean;
  checkPop?: boolean;
  completeFlash?: boolean;
  onClick: (e: React.MouseEvent) => void;
  ariaLabel: string;
  ariaPressed?: boolean;
  variant: "plus" | "check";
  completed?: boolean;
};

const RING_RADIUS = 21;
const RING_VIEW = 48;
const RING_CENTER = RING_VIEW / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function HabitRingButton({
  progressPct,
  pillar,
  habitId,
  accentColor: accentColorProp,
  disabled = false,
  checkPop = false,
  completeFlash = false,
  onClick,
  ariaLabel,
  ariaPressed,
  variant,
  completed = false,
}: HabitRingButtonProps) {
  const baseId = useId();
  const rippleIdRef = useRef(0);
  const [ripples, setRipples] = useState<number[]>([]);
  const accentColor = getPillarAccentColor(pillar, habitId, accentColorProp);
  const accentStyle = { "--habit-accent": accentColor } as React.CSSProperties;

  const pct = Math.min(100, Math.max(0, progressPct));
  const dashOffset = RING_CIRCUMFERENCE * (1 - pct / 100);

  const spawnRipple = useCallback(() => {
    rippleIdRef.current += 1;
    const id = rippleIdRef.current;
    setRipples((prev) => [...prev, id]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((rippleId) => rippleId !== id));
    }, 560);
  }, []);

  function handleClick(e: React.MouseEvent) {
    e.stopPropagation();
    spawnRipple();
    onClick(e);
  }

  const isCheck = variant === "check";

  return (
    <button
      type="button"
      data-no-long-press
      disabled={disabled}
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full transition-all duration-200 disabled:opacity-50 active:scale-95 ${
        isCheck && completed
          ? "bg-white text-neutral-900 shadow-md shadow-black/20"
          : "border-2 bg-[color:color-mix(in_srgb,var(--habit-accent)_12%,transparent)] text-white hover:brightness-110"
      } ${checkPop ? "habit-check-pop" : ""} ${completeFlash ? "habit-plus-complete-flash" : ""}`}
      style={{
        ...accentStyle,
        ...(isCheck && completed
          ? {}
          : {
              borderColor: `color-mix(in srgb, ${accentColor} 55%, rgba(255,255,255,0.35))`,
            }),
      }}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
        viewBox={`0 0 ${RING_VIEW} ${RING_VIEW}`}
        aria-hidden
      >
        <circle
          cx={RING_CENTER}
          cy={RING_CENTER}
          r={RING_RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="2.5"
        />
        <circle
          cx={RING_CENTER}
          cy={RING_CENTER}
          r={RING_RADIUS}
          fill="none"
          stroke={accentColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-[380ms] ease-out"
          style={{
            filter: `drop-shadow(0 0 6px ${accentColor})`,
          }}
        />
      </svg>

      {ripples.map((rippleId) => (
        <span
          key={`${baseId}-${rippleId}`}
          className="habit-plus-ripple absolute inset-0 rounded-full"
          style={{ backgroundColor: accentColor }}
          aria-hidden
        />
      ))}
      {isCheck ? (
        completed ? (
          <Check className="relative z-[1] h-6 w-6" strokeWidth={3} aria-hidden />
        ) : null
      ) : (
        <Plus className="relative z-[1] h-6 w-6" strokeWidth={2.5} aria-hidden />
      )}
    </button>
  );
}
