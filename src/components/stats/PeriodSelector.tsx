"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { StatsPeriod } from "@/lib/stats-period";
import { PERIOD_OPTIONS } from "@/lib/stats-period";
import { triggerMotionHaptic } from "@/lib/motion-haptics";

type PeriodSelectorProps = {
  value: StatsPeriod;
  onChange: (p: StatsPeriod) => void;
};

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });
  const activeIndex = PERIOD_OPTIONS.findIndex((opt) => opt.id === value);

  const measureIndicator = useCallback(() => {
    const container = containerRef.current;
    if (!container || activeIndex < 0) return;

    const activeEl = container.querySelector<HTMLElement>(
      `[data-period-index="${activeIndex}"]`,
    );
    if (!activeEl) return;

    const containerRect = container.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    setIndicator({
      x: itemRect.left - containerRect.left,
      width: itemRect.width,
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    measureIndicator();
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(measureIndicator);
    observer.observe(container);
    window.addEventListener("resize", measureIndicator);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureIndicator);
    };
  }, [measureIndicator, value]);

  return (
    <div
      ref={containerRef}
      className="stats-period-track motion-segmented"
      style={{ "--appearance-segment-cols": PERIOD_OPTIONS.length } as CSSProperties}
      role="tablist"
      aria-label="Période"
    >
      {indicator.width > 0 ? (
        <span
          className="motion-segmented-indicator stats-period-indicator"
          aria-hidden
          style={{
            width: indicator.width,
            transform: `translateX(${indicator.x}px)`,
          }}
        />
      ) : null}
      {PERIOD_OPTIONS.map((opt, index) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-period-index={index}
            onClick={() => {
              if (opt.id === value) return;
              triggerMotionHaptic("selection", { key: "stats-period" });
              onChange(opt.id);
            }}
            className={`stats-period-option motion-press-subtle motion-nav-press ${
              active ? "stats-period-option--active" : ""
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
