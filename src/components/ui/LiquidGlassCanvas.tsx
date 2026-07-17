"use client";

import { useEffect, useRef } from "react";

type LiquidGlassCanvasProps = {
  /** Teinte RGB 0-1 utilisée pour le bruit de fond et le reflet. */
  tint?: [number, number, number];
  /** Intensité de la distorsion de bord (0-1). */
  distortion?: number;
  /** Centre transparent — reflets uniquement sur le rim. */
  rimOnly?: boolean;
  className?: string;
};

const VERTEX_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SRC = `
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uTint;
uniform float uDistortion;
uniform float uRimOnly;

float roundedBoxSDF(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 backdrop(vec2 uv, float t) {
  vec3 a = vec3(0.97, 0.97, 0.96);
  vec3 indigo = vec3(0.31, 0.27, 0.90);
  vec3 coral = vec3(1.0, 0.62, 0.30);
  vec3 teal = vec3(0.20, 0.83, 0.60);
  float n1 = sin((uv.x * 3.0 + t * 0.05) + uv.y * 2.0) * 0.5 + 0.5;
  float n2 = sin((uv.y * 4.0 - t * 0.04) + uv.x * 1.5) * 0.5 + 0.5;
  vec3 col = mix(a, indigo, n1 * 0.14);
  col = mix(col, coral, n2 * 0.08);
  col = mix(col, teal, (1.0 - n1) * 0.07);
  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 p = (uv - 0.5) * uResolution.xy;
  vec2 halfSize = uResolution.xy * 0.5;
  float radius = min(halfSize.x, halfSize.y) * 0.42;
  float dist = roundedBoxSDF(p, halfSize - 2.0, radius);

  // Alpha : opaque à l'intérieur (dist < 0), transparent à l'extérieur.
  // L'ancien smoothstep(0, -40, dist) rendait l'intérieur semi-transparent
  // et créait une bande/couture visible au centre une fois le canvas étiré.
  float alpha = smoothstep(0.5, -0.5, dist);

  vec2 d = vec2(
    roundedBoxSDF(p + vec2(1.0, 0.0), halfSize - 2.0, radius) - dist,
    roundedBoxSDF(p + vec2(0.0, 1.0), halfSize - 2.0, radius) - dist
  );
  float dLen = length(d);
  vec2 grad = dLen > 1e-4 ? d / dLen : vec2(0.0);

  // Distorsion uniquement sur le bord (dist proche de 0), pas dans le plat intérieur
  // où length(d) ≈ 0 et normalize(0) produisait des artefacts.
  float rimBand = smoothstep(-52.0, -3.0, dist) * (1.0 - smoothstep(-3.0, 0.0, dist));
  float bend = rimBand * uDistortion;
  vec2 distortedUv = uv - grad * bend * 0.06;

  float ab = bend * 0.006;
  vec3 col;
  col.r = backdrop(distortedUv + vec2(ab, 0.0), uTime).r;
  col.g = backdrop(distortedUv, uTime).g;
  col.b = backdrop(distortedUv - vec2(ab, 0.0), uTime).b;

  float rim = smoothstep(-10.0, 0.0, dist) * (1.0 - smoothstep(-1.5, 0.0, dist));

  col = mix(col, uTint, 0.1);
  float fillMix = mix(1.0, rim, uRimOnly);
  col = mix(col, vec3(1.0), 0.55 * fillMix);

  vec2 lightDir = normalize(vec2(-0.6, 0.75));
  float fresnel = pow(clamp(dot(grad, lightDir) * 0.5 + 0.5, 0.0, 1.0), 2.2);
  col += fresnel * rim * 0.9;
  col += fresnel * 0.05;

  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime * 0.6) * 43758.5453);
  col += (grain - 0.5) * 0.015;

  float interiorAlpha = smoothstep(0.5, -0.5, dist);
  alpha = mix(interiorAlpha, rim * 0.82, uRimOnly);

  gl_FragColor = vec4(col, alpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Surface de verre liquide en WebGL : distord un fond procédural (SDF de
 * rectangle arrondi), avec aberration chromatique et reflet fresnel sur les
 * bords. Se désactive silencieusement (transparent, aucun rendu) si WebGL
 * est indisponible ou si l'utilisateur préfère un mouvement réduit — le
 * fallback CSS existant (backdrop-filter) prend alors le relais visuellement.
 */
export function LiquidGlassCanvas({
  tint = [0.31, 0.27, 0.9],
  distortion = 1,
  rimOnly = false,
  className,
}: LiquidGlassCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    const canvas: HTMLCanvasElement = canvasEl;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uTint = gl.getUniformLocation(program, "uTint");
    const uDistortion = gl.getUniformLocation(program, "uDistortion");
    const uRimOnly = gl.getUniformLocation(program, "uRimOnly");

    let rafId = 0;
    const start = performance.now();
    let disposed = false;

    function resize(): boolean {
      if (!canvas || !gl) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW < 1 || cssH < 1) return false;
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      return true;
    }

    function frame(now: number) {
      if (disposed || !gl) return;
      if (!resize()) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      gl.useProgram(program);
      gl.enableVertexAttribArray(aPos);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform3f(uTint, tint[0], tint[1], tint[2]);
      gl.uniform1f(uDistortion, distortion);
      gl.uniform1f(uRimOnly, rimOnly ? 1 : 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    const ro = new ResizeObserver(() => {
      resize();
    });
    ro.observe(canvas);

    return () => {
      disposed = true;
      ro.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [tint, distortion, rimOnly]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className ?? "lg-surface-canvas"}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        borderRadius: "inherit",
        pointerEvents: "none",
        zIndex: 1,
      }}
    />
  );
}
