"use client";

import { useEffect, useRef } from "react";
import {
  ShaderFitOptions,
  ShaderMount,
  getShaderColorFromString,
  meshGradientFragmentShader,
} from "@paper-design/shaders";
import { FluidParticlesBackground } from "@/components/ui/fluid-particles-background";
import { ensureLiquidMetalStyles } from "@/lib/liquid-metal-styles";

const MESH_SPEED = 0.52;

const PROFILE_MESH_UNIFORMS = {
  u_colors: ["#ffffff", "#7a8494", "#e2e6ed", "#8fa0b8"].map(getShaderColorFromString),
  u_colorsCount: 4,
  u_distortion: 2.05,
  u_swirl: 0.58,
  u_grainMixer: 0,
  u_grainOverlay: 0,
  u_fit: ShaderFitOptions.cover,
  u_scale: 1.28,
  u_rotation: 0.22,
  u_offsetX: -0.12,
  u_offsetY: 0.18,
  u_originX: 0.32,
  u_originY: 0.68,
  u_worldWidth: 0,
  u_worldHeight: 0,
};

export function ProfileFluidBackground() {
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
        PROFILE_MESH_UNIFORMS,
        undefined,
        MESH_SPEED,
        0,
        1,
      );
    } catch (error) {
      console.error("[ProfileFluidBackground] Shader mount failed:", error);
    }

    return () => {
      meshMount.current?.dispose();
      meshMount.current = null;
    };
  }, []);

  return (
    <div
      className="profile-fluid-background pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden
     data-motion-phase="enter">
      <img
        src="/backgrounds/profile-fluid-wallpaper.png"
        alt=""
        className="profile-fluid-background__wallpaper absolute inset-0 h-full w-full object-cover"
      />
      <div
        ref={meshRef}
        className="profile-fluid-background__mesh shader-container-exploded absolute inset-0"
      />
      <div className="profile-fluid-background__chaos pointer-events-none absolute inset-0" />
      <FluidParticlesBackground
        particleCount={1500}
        noiseIntensity={0.0034}
        particleSize={{ min: 0.3, max: 2.1 }}
        softParticles
        speed={1.15}
        timeScale={0.00009}
        particleOpacity={0.2}
        overlayMode
        className="profile-fluid-background__particles absolute inset-0"
      />
    </div>
  );
}
