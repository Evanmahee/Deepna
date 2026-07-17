"use client";

import { useEffect, useRef } from "react";
import {
  ShaderMount,
  ShaderFitOptions,
  getShaderColorFromString,
  meshGradientFragmentShader,
} from "@paper-design/shaders";
import { ensureLiquidMetalStyles } from "@/lib/liquid-metal-styles";

const SPEED = 1;

const MESH_UNIFORMS = {
  u_colors: ["#b8c0d0", "#98a4b8", "#788498", "#5c687c"].map(getShaderColorFromString),
  u_colorsCount: 4,
  u_distortion: 1.1,
  u_swirl: 0.22,
  u_grainMixer: 0,
  u_grainOverlay: 0,
  u_fit: ShaderFitOptions.contain,
  u_scale: 1,
  u_rotation: 0,
  u_offsetX: 0,
  u_offsetY: 0,
  u_originX: 0.5,
  u_originY: 0.5,
  u_worldWidth: 0,
  u_worldHeight: 0,
};

export function AppSheetShaderBackground() {
  const meshRef = useRef<HTMLDivElement>(null);
  const meshMount = useRef<ShaderMount | null>(null);

  useEffect(() => {
    ensureLiquidMetalStyles();

    const meshEl = meshRef.current;
    if (!meshEl) return;

    try {
      meshMount.current = new ShaderMount(
        meshEl,
        meshGradientFragmentShader,
        MESH_UNIFORMS,
        undefined,
        SPEED * 0.7,
        0,
        1,
      );
    } catch (error) {
      console.error("[AppSheetShaderBackground] Shader mount failed:", error);
    }

    return () => {
      meshMount.current?.dispose();
      meshMount.current = null;
    };
  }, []);

  return (
    <div
      className="app-sheet__shader-bg pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      <div
        ref={meshRef}
        className="app-sheet__shader-mesh shader-container-exploded absolute inset-0"
      />
    </div>
  );
}
