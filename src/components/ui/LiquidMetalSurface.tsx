"use client";

import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { useEffect, useRef } from "react";
import { ensureLiquidMetalStyles, LIQUID_METAL_UNIFORMS } from "@/lib/liquid-metal-styles";

type LiquidMetalSurfaceProps = {
  className?: string;
  speed?: number;
};

export function LiquidMetalSurface({ className, speed = 0.45 }: LiquidMetalSurfaceProps) {
  const shaderRef = useRef<HTMLDivElement>(null);
  const shaderMount = useRef<ShaderMount | null>(null);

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
        speed,
      );
    } catch (error) {
      console.error("[LiquidMetalSurface] Failed to mount shader:", error);
    }

    return () => {
      shaderMount.current?.dispose();
      shaderMount.current = null;
    };
  }, [speed]);

  return (
    <div
      className={["liquid-metal-surface", className].filter(Boolean).join(" ")}
      aria-hidden
    >
      <div className="liquid-metal-surface__frame">
        <div ref={shaderRef} className="liquid-metal-surface__shader shader-container-exploded" />
        <div className="liquid-metal-surface__inner" />
      </div>
    </div>
  );
}
