"use client";

import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { Plus, type LucideIcon } from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ensureLiquidMetalStyles, LIQUID_METAL_UNIFORMS } from "@/lib/liquid-metal-styles";

interface LiquidMetalButtonProps {
  label?: string;
  onClick?: () => void;
  viewMode?: "text" | "icon";
  size?: number;
  icon?: LucideIcon;
  ariaLabel?: string;
  className?: string;
  tabIndex?: number;
  /** Vitesse du shader au repos (ex. 0.45 comme la carte stats). */
  speed?: number;
  /** Métal noir par défaut ; `sun` = gris ardoise du badge soleil avec shader visible. */
  surface?: "metal" | "glass" | "sun";
}

function useDimensions(viewMode: "text" | "icon", size: number) {
  return useMemo(() => {
    if (viewMode === "icon") {
      const inner = Math.max(size - 4, size * 0.91);
      return {
        width: size,
        height: size,
        innerWidth: inner,
        innerHeight: inner,
        shaderWidth: size,
        shaderHeight: size,
        iconSize: Math.round(size * 0.348),
      };
    }

    const width = Math.max(size * 3.09, 120);
    return {
      width,
      height: size,
      innerWidth: width - 4,
      innerHeight: size - 4,
      shaderWidth: width,
      shaderHeight: size,
      iconSize: Math.round(size * 0.348),
    };
  }, [size, viewMode]);
}

const TRANSITION =
  "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease";

export function LiquidMetalButton({
  label = "Get Started",
  onClick,
  viewMode = "text",
  size = 46,
  icon: Icon = Plus,
  ariaLabel,
  className,
  surface = "metal",
  speed = 0.6,
  tabIndex,
}: LiquidMetalButtonProps) {
  const isTinted = surface !== "metal";
  const restSpeedRef = useRef(speed);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  const shaderMount = useRef<ShaderMount | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);
  const dimensions = useDimensions(viewMode, size);

  useEffect(() => {
    ensureLiquidMetalStyles();

    const mount = shaderRef.current;
    if (!mount) return;

    if (shaderMount.current) {
      shaderMount.current.dispose();
      shaderMount.current = null;
    }

    try {
      shaderMount.current = new ShaderMount(
        mount,
        liquidMetalFragmentShader,
        { ...LIQUID_METAL_UNIFORMS },
        undefined,
        restSpeedRef.current,
      );
    } catch (error) {
      console.error("[LiquidMetalButton] Failed to mount shader:", error);
    }

    return () => {
      shaderMount.current?.dispose();
      shaderMount.current = null;
    };
  }, [dimensions.shaderHeight, dimensions.shaderWidth]);

  useEffect(() => {
    restSpeedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    if (isHovered || isPressed) return;
    shaderMount.current?.setSpeed?.(speed);
  }, [speed, isHovered, isPressed]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    shaderMount.current?.setSpeed?.(1);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsPressed(false);
    shaderMount.current?.setSpeed?.(restSpeedRef.current);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    shaderMount.current?.setSpeed?.(2.4);
    window.setTimeout(() => {
      shaderMount.current?.setSpeed?.(isHovered ? 1 : restSpeedRef.current);
    }, 300);

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const ripple = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        id: rippleId.current++,
      };
      setRipples((prev) => [...prev, ripple]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== ripple.id));
      }, 600);
    }

    onClick?.();
  };

  const shadowPressed =
    "0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)";
  const shadowHover =
    "0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 12px 6px 0px rgba(0, 0, 0, 0.05), 0px 8px 5px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.2)";
  const shadowRest =
    "0px 0px 0px 1px rgba(0, 0, 0, 0.3), 0px 36px 14px 0px rgba(0, 0, 0, 0.02), 0px 20px 12px 0px rgba(0, 0, 0, 0.08), 0px 9px 9px 0px rgba(0, 0, 0, 0.12), 0px 2px 5px 0px rgba(0, 0, 0, 0.15)";
  const iconColor = isTinted ? "var(--liquid-btn-icon-color, rgba(20, 24, 32, 0.82))" : "#666666";
  const iconFilter = isTinted
    ? "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.22))"
    : "drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.5))";
  const pressTransform = isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)";

  return (
    <div
      className={[
        "relative inline-block",
        isTinted ? "liquid-metal-button--tinted" : undefined,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div style={{ perspective: "1000px", perspectiveOrigin: "50% 50%" }}>
        <div
          style={{
            position: "relative",
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            transformStyle: "preserve-3d",
            transition: `${TRANSITION}, width 0.4s ease, height 0.4s ease`,
          }}
        >
          {/* Icône / label */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              transformStyle: "preserve-3d",
              transition: `${TRANSITION}, gap 0.4s ease`,
              transform: "translateZ(20px)",
              zIndex: 30,
              pointerEvents: "none",
            }}
          >
            {viewMode === "icon" ? (
              <Icon
                size={dimensions.iconSize}
                strokeWidth={2}
                style={{ color: iconColor, filter: iconFilter, transition: TRANSITION }}
              />
            ) : (
              <span
                style={{
                  fontSize: "14px",
                  color: iconColor,
                  fontWeight: 400,
                  textShadow: isTinted ? "0 1px 2px rgba(0, 0, 0, 0.22)" : "0px 1px 2px rgba(0, 0, 0, 0.5)",
                  transition: TRANSITION,
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </span>
            )}
          </div>

          {isTinted ? (
            /* Soleil / gris : shader + overlay dans le même calque (comme carte stats) */
            <div
              className="liquid-metal-button__tint-shell"
              style={{
                position: "absolute",
                inset: 0,
                transformStyle: "preserve-3d",
                transition: TRANSITION,
                transform: `translateZ(0px) ${pressTransform}`,
                zIndex: 10,
              }}
            >
              <div
                className="liquid-metal-button__tint-outer"
                style={{
                  width: `${dimensions.width}px`,
                  height: `${dimensions.height}px`,
                  borderRadius: "100px",
                }}
              >
                <div
                  ref={shaderRef}
                  className="shader-container-exploded liquid-metal-button__tint-shader"
                  style={{
                    width: `${dimensions.shaderWidth}px`,
                    height: `${dimensions.shaderHeight}px`,
                  }}
                />
                <span className="liquid-metal-button__tint-inner" aria-hidden />
              </div>
            </div>
          ) : (
            <>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  transformStyle: "preserve-3d",
                  transition: TRANSITION,
                  transform: `translateZ(10px) ${pressTransform}`,
                  zIndex: 20,
                }}
              >
                <div
                  style={{
                    width: `${dimensions.innerWidth}px`,
                    height: `${dimensions.innerHeight}px`,
                    margin: "2px",
                    borderRadius: "100px",
                    background: "linear-gradient(180deg, #202020 0%, #000000 100%)",
                    boxShadow: isPressed
                      ? "inset 0px 2px 4px rgba(0, 0, 0, 0.4), inset 0px 1px 2px rgba(0, 0, 0, 0.3)"
                      : "none",
                    transition:
                      "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                />
              </div>

              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  transformStyle: "preserve-3d",
                  transition: TRANSITION,
                  transform: `translateZ(0px) ${pressTransform}`,
                  zIndex: 10,
                }}
              >
                <div
                  style={{
                    width: `${dimensions.width}px`,
                    height: `${dimensions.height}px`,
                    borderRadius: "100px",
                    boxShadow: isPressed ? shadowPressed : isHovered ? shadowHover : shadowRest,
                    transition:
                      "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                    background: "transparent",
                  }}
                >
                  <div
                    ref={shaderRef}
                    className="shader-container-exploded"
                    style={{
                      borderRadius: "100px",
                      overflow: "hidden",
                      position: "relative",
                      width: `${dimensions.shaderWidth}px`,
                      maxWidth: `${dimensions.shaderWidth}px`,
                      height: `${dimensions.shaderHeight}px`,
                      transition: "width 0.4s ease, height 0.4s ease",
                    }}
                  />
                </div>
              </div>
            </>
          )}

          <button
            ref={buttonRef}
            type="button"
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => setIsPressed(true)}
            onMouseUp={() => setIsPressed(false)}
            onTouchStart={() => setIsPressed(true)}
            onTouchEnd={() => setIsPressed(false)}
            onTouchCancel={() => setIsPressed(false)}
            style={{
              position: "absolute",
              inset: 0,
              background: "transparent",
              border: "none",
              cursor: "pointer",
              outline: "none",
              zIndex: 40,
              transformStyle: "preserve-3d",
              transform: "translateZ(25px)",
              transition: `${TRANSITION}, width 0.4s ease, height 0.4s ease`,
              overflow: "hidden",
              borderRadius: "100px",
            }}
            aria-label={ariaLabel ?? label}
            tabIndex={tabIndex}
          >
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                style={{
                  position: "absolute",
                  left: `${ripple.x}px`,
                  top: `${ripple.y}px`,
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)",
                  pointerEvents: "none",
                  animation: "liquid-metal-ripple 0.6s ease-out",
                }}
              />
            ))}
          </button>
        </div>
      </div>
    </div>
  );
}
