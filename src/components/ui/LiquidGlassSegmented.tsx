"use client";

import type { CSSProperties, ReactNode } from "react";
import { GlassFilter } from "@/components/ui/liquid-radio";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

export type LiquidGlassSegment = {
  value: string;
  label: ReactNode;
};

type LiquidGlassSegmentedProps = {
  value: string;
  onValueChange: (value: string) => void;
  items: LiquidGlassSegment[];
  className?: string;
  "aria-label"?: string;
};

export function LiquidGlassSegmented({
  value,
  onValueChange,
  items,
  className,
  "aria-label": ariaLabel,
}: LiquidGlassSegmentedProps) {
  const activeIndex = Math.max(0, items.findIndex((item) => item.value === value));
  const tabCount = Math.max(1, items.length);
  const tabWidthPct = 100 / tabCount;

  const indicatorStyle: CSSProperties = {
    width: `${tabWidthPct}%`,
    transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
  };

  const groupStyle: CSSProperties = {
    gridTemplateColumns: `repeat(${tabCount}, minmax(0, 1fr))`,
  };

  return (
    <div className={cn("liquid-glass-segmented", className)}>
      <span
        className="liquid-glass-segmented__indicator"
        style={indicatorStyle}
        aria-hidden
      />
      <div
        className="liquid-glass-segmented__glass"
        style={{ filter: 'url("#radio-glass")' }}
        aria-hidden
      />
      <RadioGroup
        value={value}
        onValueChange={onValueChange}
        aria-label={ariaLabel}
        className="liquid-glass-segmented__group"
        style={groupStyle}
      >
        {items.map((item) => {
          const active = value === item.value;
          const inputId = `liquid-segment-${item.value}`;
          return (
            <label
              key={item.value}
              htmlFor={inputId}
              className={cn(
                "liquid-glass-segmented__item",
                active && "liquid-glass-segmented__item--active",
              )}
            >
              {item.label}
              <RadioGroupItem value={item.value} id={inputId} className="sr-only" />
            </label>
          );
        })}
      </RadioGroup>
      <GlassFilter />
    </div>
  );
}
