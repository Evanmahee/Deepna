"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import { GlassFilter } from "@/components/ui/liquid-radio";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import type { TemplateCategory } from "@/lib/habit-templates";

export type HabitTemplateLiquidTab = {
  id: TemplateCategory;
  label: ReactNode;
};

type HabitTemplateLiquidTabsProps = {
  value: TemplateCategory;
  onValueChange: (value: TemplateCategory) => void;
  items: HabitTemplateLiquidTab[];
  "aria-label"?: string;
};

const ACTIVE_LABEL: Record<TemplateCategory, string> = {
  bonnes: "group-data-[state=bonnes]:text-foreground",
  sante: "group-data-[state=sante]:text-foreground",
  mauvaises: "group-data-[state=mauvaises]:text-foreground",
  afaire: "group-data-[state=afaire]:text-foreground",
};

function tabIndexFor(
  items: HabitTemplateLiquidTab[],
  id: TemplateCategory,
): number {
  return Math.max(0, items.findIndex((item) => item.id === id));
}

function restartIndicatorMorph(
  indicator: HTMLSpanElement | null,
  from: number,
  to: number,
) {
  if (!indicator) return;

  indicator.style.setProperty("--hts-tab-from", String(from));
  indicator.style.setProperty("--hts-tab-index", String(to));
  indicator.classList.remove("habit-template-liquid-tabs__indicator--morph");
  void indicator.offsetWidth;
  indicator.classList.add("habit-template-liquid-tabs__indicator--morph");
}

export function HabitTemplateLiquidTabs({
  value,
  onValueChange,
  items,
  "aria-label": ariaLabel,
}: HabitTemplateLiquidTabsProps) {
  const tabCount = Math.max(1, items.length);
  const activeIndex = tabIndexFor(items, value);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const prevIndexRef = useRef(activeIndex);

  const gridCols =
    tabCount === 2
      ? "grid-cols-[1fr_1fr]"
      : tabCount === 3
        ? "grid-cols-[1fr_1fr_1fr]"
        : "grid-cols-[1fr_1fr_1fr_1fr]";

  function handleValueChange(next: string) {
    const nextCategory = next as TemplateCategory;
    if (nextCategory === value) return;

    const from = prevIndexRef.current;
    const to = tabIndexFor(items, nextCategory);
    restartIndicatorMorph(indicatorRef.current, from, to);
    prevIndexRef.current = to;
    onValueChange(nextCategory);
  }

  function handleIndicatorAnimationEnd(
    event: React.AnimationEvent<HTMLSpanElement>,
  ) {
    if (event.animationName !== "hts-tab-indicator-morph") return;
    event.currentTarget.classList.remove("habit-template-liquid-tabs__indicator--morph");
  }

  return (
    <div
      className="habit-template-liquid-tabs-track relative h-9 w-full overflow-hidden rounded-lg p-0.5"
      style={{ "--hts-tab-count": tabCount } as React.CSSProperties}
    >
      <span
        ref={indicatorRef}
        className="habit-template-liquid-tabs__indicator"
        style={
          {
            "--hts-tab-index": activeIndex,
            "--hts-tab-from": activeIndex,
          } as React.CSSProperties
        }
        onAnimationEnd={handleIndicatorAnimationEnd}
        aria-hidden
      />
      <div
        className="habit-template-liquid-tabs__glass pointer-events-none absolute inset-0.5 overflow-hidden rounded-md"
        style={{ filter: 'url("#radio-glass")' }}
        aria-hidden
      />
      <RadioGroup
        value={value}
        onValueChange={handleValueChange}
        aria-label={ariaLabel}
        data-state={value}
        className={cn(
          "habit-template-liquid-radio group relative z-10 inline-grid h-full w-full items-center gap-0 text-sm font-medium",
          gridCols,
        )}
      >
        {items.map((item) => (
          <label
            key={item.id}
            htmlFor={`habit-template-tab-${item.id}`}
            className={cn(
              "relative z-10 inline-flex h-full min-w-8 cursor-pointer select-none items-center justify-center gap-1 whitespace-nowrap px-3 transition-colors text-muted/70",
              ACTIVE_LABEL[item.id],
            )}
          >
            {item.label}
            <RadioGroupItem
              id={`habit-template-tab-${item.id}`}
              value={item.id}
              className="sr-only"
            />
          </label>
        ))}
      </RadioGroup>
      <GlassFilter />
    </div>
  );
}
