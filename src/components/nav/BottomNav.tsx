"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { isNativeApp } from "@/lib/capacitor";
import { hardNavigate } from "@/lib/auth-session";
import { NAV_ITEMS } from "@/lib/nav-items";
import { useNavLiquidMotion } from "@/lib/use-nav-liquid-motion";
import { useNavMinimize } from "@/lib/use-nav-minimize";
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button";
import { LiquidGlassSurface } from "@/components/ui/LiquidGlassSurface";

const items = NAV_ITEMS;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/profile") {
    return (
      pathname === "/profile" ||
      pathname === "/identity" ||
      pathname === "/goals" ||
      pathname.startsWith("/profile/")
    );
  }
  if (href === "/settings") {
    return pathname === "/settings" || pathname.startsWith("/settings/");
  }
  if (href === "/partage") {
    return (
      pathname === "/partage" ||
      pathname.startsWith("/partage/") ||
      pathname === "/share"
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navTransform(motion: {
  tx: number;
  ty: number;
  scaleX: number;
  scaleY: number;
  skew: number;
}): string {
  return [
    `translate3d(${motion.tx}px, ${motion.ty}px, 0)`,
    `scale(${motion.scaleX}, ${motion.scaleY})`,
    `skewX(${motion.skew}deg)`,
  ].join(" ");
}

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [nativeApp, setNativeApp] = useState(false);
  const { state, expand } = useNavMinimize();
  const barRef = useRef<HTMLDivElement>(null);
  const { motion, scrub, springing, barTouchHandlers } = useNavLiquidMotion(
    barRef,
    items.length,
  );
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });

  const activeIndex = items.findIndex(({ href }) => isActive(pathname, href));
  const prevActiveIndexRef = useRef(activeIndex);
  const hidden = pathname.startsWith("/login");
  const scrubIndex = scrub?.index ?? null;

  const [navAnim, setNavAnim] = useState<"collapse" | "expand" | null>(null);
  const prevNavState = useRef(state);

  useLayoutEffect(() => {
    setNativeApp(isNativeApp());
  }, []);

  useEffect(() => {
    if (
      prevActiveIndexRef.current !== activeIndex &&
      activeIndex >= 0 &&
      prevActiveIndexRef.current >= 0
    ) {
      triggerMotionHaptic("selection", { key: "nav-tab", debounceMs: 120 });
    }
    prevActiveIndexRef.current = activeIndex;
  }, [activeIndex]);

  useLayoutEffect(() => {
    if (prevNavState.current === state) return;
    setNavAnim(state === "compact" ? "collapse" : "expand");
    prevNavState.current = state;
  }, [state]);

  const navTransformStyle = useMemo(
    () =>
      state === "expanded"
        ? navTransform(motion)
        : "translate3d(0px, 0px, 0px) scale(1, 1) skewX(0deg)",
    [motion, state],
  );

  const barDeformStyle = useMemo(() => {
    if (state !== "expanded") return undefined;

    const dragging =
      !springing &&
      (Math.abs(motion.tx) > 0.5 ||
        Math.abs(motion.ty) > 0.5 ||
        Math.abs(motion.skew) > 0.1);
    if (!dragging) return undefined;

    const rx = 28 + Math.min(Math.abs(motion.skew) * 1.6, 16);
    const ry = 24 - Math.min(Math.abs(motion.ty) * 0.22, 7);
    return { borderRadius: `${rx}px / ${ry}px` } as const;
  }, [motion, springing, state]);

  const measureIndicator = useCallback(() => {
    const bar = barRef.current;
    if (!bar || activeIndex < 0) return;

    const activeEl = bar.querySelector<HTMLElement>(`[data-nav-index="${activeIndex}"]`);
    if (!activeEl) return;

    const barRect = bar.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    setIndicator({
      x: itemRect.left - barRect.left,
      width: itemRect.width,
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    if (hidden || state !== "expanded") return;

    measureIndicator();
    const bar = barRef.current;
    if (!bar) return;

    const observer = new ResizeObserver(measureIndicator);
    observer.observe(bar);
    window.addEventListener("resize", measureIndicator);

    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.propertyName === "width" || event.propertyName === "height") {
        measureIndicator();
      }
    };
    bar.addEventListener("transitionend", onTransitionEnd);

    const t = window.setTimeout(measureIndicator, 460);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureIndicator);
      bar.removeEventListener("transitionend", onTransitionEnd);
      window.clearTimeout(t);
    };
  }, [activeIndex, pathname, state, hidden, measureIndicator]);

  const handleBarTouchEnd = useCallback(() => {
    const scrubIndexOnRelease = barTouchHandlers.onTouchEnd();
    if (scrubIndexOnRelease != null) {
      const target = items[scrubIndexOnRelease];
      if (target && !isActive(pathname, target.href)) {
        if (nativeApp) {
          window.location.href = target.href;
        } else {
          router.push(target.href);
        }
      }
    }
  }, [barTouchHandlers, pathname, router, nativeApp]);

  const indicatorX = scrub?.x ?? indicator.x;
  const indicatorWidth = scrub?.width ?? indicator.width;
  const indicatorDragging = scrub != null;

  if (hidden) {
    return null;
  }

  return (
    <nav
      aria-label="Navigation principale"
      data-state={state}
      className="bottom-nav pointer-events-none fixed inset-x-0 z-[500] px-3"
      onClick={state === "compact" ? expand : undefined}
    >
      <div className="bottom-nav-track">
        <div
          className="glass-nav-shell pointer-events-auto"
          data-nav-anim={navAnim ?? undefined}
        >
          <div className="glass-nav-surface" aria-hidden style={barDeformStyle} />
          <span className="glass-nav-inner-rim" aria-hidden />

          <div className="glass-nav-items" aria-hidden={state === "compact"}>
            <div className="glass-nav-anchor">
              <div
                ref={barRef}
                className="glass-nav"
                data-spring={springing ? "true" : "false"}
                style={{ transform: navTransformStyle }}
                onTouchStart={state === "expanded" ? barTouchHandlers.onTouchStart : undefined}
                onTouchMove={state === "expanded" ? barTouchHandlers.onTouchMove : undefined}
                onTouchEnd={state === "expanded" ? handleBarTouchEnd : undefined}
                onTouchCancel={state === "expanded" ? handleBarTouchEnd : undefined}
              >
                {indicatorDragging ? (
                  <span
                    className="glass-nav-indicator glass-nav-indicator--dragging"
                    aria-hidden
                    style={{
                      width: indicatorWidth,
                      transform: `translateX(${indicatorX}px)`,
                    }}
                  />
                ) : null}

                {items.map(({ href, label, Icon }, index) => {
                  const active =
                    scrubIndex != null
                      ? scrubIndex === index
                      : isActive(pathname, href);
                  const className = `glass-nav-item motion-nav-press ${active ? "glass-nav-item--active" : ""}`;
                  const content = (
                    <>
                      <span className="glass-nav-icon-wrap">
                        <Icon
                          className="glass-nav-icon"
                          strokeWidth={active ? 2.25 : 1.75}
                          aria-hidden
                        />
                      </span>
                      <span className="glass-nav-label">{label}</span>
                    </>
                  );

                  if (nativeApp) {
                    return (
                      <a
                        key={href}
                        href={href}
                        data-hard-nav
                        data-href={href}
                        data-nav-index={index}
                        data-nav-item
                        tabIndex={state === "expanded" ? 0 : -1}
                        className={className}
                        aria-current={isActive(pathname, href) ? "page" : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          if (!isActive(pathname, href)) {
                            hardNavigate(href);
                          }
                        }}
                      >
                        {content}
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={href}
                      href={href}
                      data-nav-index={index}
                      data-nav-item
                      tabIndex={state === "expanded" ? 0 : -1}
                      className={className}
                      aria-current={isActive(pathname, href) ? "page" : undefined}
                    >
                      {content}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="glass-nav-compact-trigger"
            aria-hidden={state === "expanded"}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="glass-nav-compact-glass glass-lens" aria-hidden>
              <LiquidGlassSurface
                radius={27}
                superellipse={2}
                tint="#b0b8c6"
                intensity={0.38}
              />
            </div>
            <LiquidMetalButton
              viewMode="icon"
              size={48}
              icon={Menu}
              surface="sun"
              speed={0.45}
              ariaLabel="Ouvrir la navigation"
              tabIndex={state === "compact" ? 0 : -1}
              className="glass-nav-compact-metal liquid-metal-sun-tint"
              onClick={() => expand()}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}
