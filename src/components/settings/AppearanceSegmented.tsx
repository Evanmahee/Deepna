"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { triggerMotionHaptic } from "@/lib/motion-haptics";

type AppearanceSegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type AppearanceSegmentedProps<T extends string> = {
  value: T;
  options: AppearanceSegmentedOption<T>[];
  onChange: (value: T) => void;
  "aria-label": string;
};

export function AppearanceSegmented<T extends string>({
  value,
  options,
  onChange,
  "aria-label": ariaLabel,
}: AppearanceSegmentedProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });
  const activeIndex = options.findIndex((option) => option.value === value);

  const measureIndicator = useCallback(() => {
    const container = containerRef.current;
    if (!container || activeIndex < 0) return;

    const activeEl = container.querySelector<HTMLElement>(
      `[data-segment-index="${activeIndex}"]`,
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
  }, [measureIndicator, value, options.length]);

  return (
    <div
      ref={containerRef}
      className="appearance-segmented motion-segmented"
      style={{ "--appearance-segment-cols": options.length } as CSSProperties}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {indicator.width > 0 ? (
        <span
          className="motion-segmented-indicator"
          aria-hidden
          style={{
            width: indicator.width,
            transform: `translateX(${indicator.x}px)`,
          }}
        />
      ) : null}
      {options.map((option, index) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-segment-index={index}
            className={[
              "appearance-segmented__item",
              active ? "appearance-segmented__item--active" : "",
            ].join(" ")}
            onClick={() => {
              if (option.value === value) return;
              triggerMotionHaptic("selection", { key: "segmented-control" });
              onChange(option.value);
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
