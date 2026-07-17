"use client";

import { useEffect, useRef } from "react";

/**
 * <LiquidGlassSurface> — surface "liquid glass" WebGL pour éléments hero
 * (nav pilule, carte Premium). Overlay purement décoratif rendu au-dessus
 * du fond glass CSS de l'élément parent :
 *
 * - SDF de rectangle arrondi à coins superellipse ;
 * - réfraction : les UV proches des bords échantillonnent un environnement
 *   procédural avec une légère aberration chromatique ;
 * - reflet spéculaire fresnel sur le rim, éclairé par le haut ;
 * - blob spéculaire avec parallax lié au scroll ;
 * - grain animé subtil.
 *
 * Fallback obligatoire : si WebGL est indisponible, que le device est trop
 * lent (frames > 24 ms) ou que prefers-reduced-motion est actif, le canvas
 * s'efface / se fige et le style CSS du parent reste seul visible.
 */

type LiquidGlassSurfaceProps = {
  /** Rayon des coins en px, ou "auto" pour lire le border-radius calculé du parent. */
  radius?: number | "auto";
  /** Exposant superellipse (2 = arrondi circulaire, ~2.6 = squircle iOS). */
  superellipse?: number;
  /** Teinte hex des reflets / aberration (par défaut : indigo Deepna). */
  tint?: string;
  /** Force globale 0–1. */
  intensity?: number;
  className?: string;
};

const MAX_DPR = 1.5;
const SLOW_FRAME_MS = 24;
const PROBE_FRAMES = 48;

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;

uniform vec2 uRes;
uniform float uTime;
uniform float uRadius;
uniform float uExp;
uniform float uScroll;
uniform float uLight;
uniform vec3 uTint;
uniform float uIntensity;

float sdSquircleBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  /* epsilon : pow(0, x) est indéfini sur certains drivers */
  vec2 qm = max(q, vec2(0.0)) + 0.0002;
  float corner = pow(pow(qm.x, uExp) + pow(qm.y, uExp), 1.0 / uExp);
  return corner + min(max(q.x, q.y), 0.0) - r;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 env(vec2 uv) {
  vec3 hi = uLight > 0.5 ? vec3(1.0, 1.0, 1.0) : vec3(0.30, 0.33, 0.44);
  vec3 lo = uLight > 0.5
    ? mix(vec3(0.90, 0.91, 0.99), uTint, 0.22)
    : mix(vec3(0.05, 0.06, 0.11), uTint, 0.30);
  float t = clamp(uv.y * 0.9 + uv.x * 0.22 - 0.06, 0.0, 1.0);
  return mix(hi, lo, t);
}

void main() {
  vec2 halfRes = uRes * 0.5;
  vec2 p = gl_FragCoord.xy - halfRes;
  float r = min(uRadius, min(halfRes.x, halfRes.y));
  float d = sdSquircleBox(p, halfRes, r);

  float aa = 1.25;
  float inside = 1.0 - smoothstep(-aa, aa, d);
  if (inside <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  /* Facteur de bord : 0 au centre, 1 sur le rim */
  float edgeW = max(10.0, r * 1.15);
  float edge = smoothstep(-edgeW, 0.0, d);

  /* Normale 2D depuis le gradient du SDF */
  vec2 eps = vec2(1.0, 0.0);
  vec2 n = vec2(
    sdSquircleBox(p + eps.xy, halfRes, r) - sdSquircleBox(p - eps.xy, halfRes, r),
    sdSquircleBox(p + eps.yx, halfRes, r) - sdSquircleBox(p - eps.yx, halfRes, r)
  );
  n = normalize(n + vec2(0.0001));

  vec2 uv = gl_FragCoord.xy / uRes;
  uv.y = 1.0 - uv.y;

  /* Réfraction de bord + aberration chromatique (n exprimé en espace UV, y bas) */
  vec2 nUv = vec2(n.x, -n.y);
  float bend = edge * edge * 0.085 * uIntensity;
  vec3 refr;
  refr.r = env(uv - nUv * bend * 0.92).r;
  refr.g = env(uv - nUv * bend).g;
  refr.b = env(uv - nUv * bend * 1.10).b;

  /* Fresnel rim — capte la lumière venant du haut */
  float rim = pow(edge, 3.0);
  float topLight = clamp(n.y * 0.5 + 0.5, 0.0, 1.0);
  float rimAmt = rim * (0.30 + 0.70 * topLight);

  /* Reflet spéculaire — parallax au scroll */
  vec2 specPos = vec2(0.24 + uScroll * 0.16, 0.20 + uScroll * 0.14);
  vec2 sp = (uv - specPos) * vec2(uRes.x / uRes.y, 1.0) * 1.9;
  float spec = exp(-dot(sp, sp) * 2.6) * 0.42;

  /* Grain animé subtil */
  float grain = (hash(gl_FragCoord.xy + fract(uTime * 0.61) * 311.0) - 0.5) * 0.055;

  vec3 white = vec3(1.0);
  vec3 col = refr * 0.34 + white * rimAmt + white * spec + vec3(grain);
  float alpha = clamp(rimAmt * 0.62 + spec * 0.72 + edge * 0.10 + 0.035, 0.0, 0.9);
  alpha *= uIntensity * inside;
  if (uLight < 0.5) alpha *= 0.82;

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function hexToVec3(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [
    parseInt(v.slice(0, 2), 16) / 255,
    parseInt(v.slice(2, 4), 16) / 255,
    parseInt(v.slice(4, 6), 16) / 255,
  ];
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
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

export function LiquidGlassSurface({
  radius = "auto",
  superellipse = 2.0,
  tint = "#4F46E5",
  intensity = 1,
  className = "",
}: LiquidGlassSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      });
    } catch {
      gl = null;
    }
    if (!gl) {
      canvas.style.display = "none";
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      canvas.style.display = "none";
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(program, "uRes"),
      time: gl.getUniformLocation(program, "uTime"),
      radius: gl.getUniformLocation(program, "uRadius"),
      exp: gl.getUniformLocation(program, "uExp"),
      scroll: gl.getUniformLocation(program, "uScroll"),
      light: gl.getUniformLocation(program, "uLight"),
      tint: gl.getUniformLocation(program, "uTint"),
      intensity: gl.getUniformLocation(program, "uIntensity"),
    };

    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    let cssRadius = typeof radius === "number" ? radius : 22;
    let raf = 0;
    let running = false;
    let visible = true;
    let scrollDirty = true;
    let scrollValue = 0;
    let frameCount = 0;
    let slowFrames = 0;
    let degraded = reducedMotion;
    let lastFrameAt = 0;

    const [tr, tg, tb] = hexToVec3(tint);
    gl.uniform3f(u.tint, tr, tg, tb);
    gl.uniform1f(u.exp, Math.max(1.2, superellipse));
    gl.uniform1f(u.intensity, Math.min(1, Math.max(0, intensity)));

    function readTheme() {
      if (!gl) return;
      const light =
        document.documentElement.getAttribute("data-theme") !== "dark";
      gl.uniform1f(u.light, light ? 1 : 0);
    }
    readTheme();

    function readRadius() {
      if (radius !== "auto" || !parent) return;
      const styleRadius = parseFloat(getComputedStyle(parent).borderTopLeftRadius);
      if (Number.isFinite(styleRadius)) {
        cssRadius = Math.min(
          styleRadius,
          Math.min(parent.clientWidth, parent.clientHeight) / 2,
        );
      }
    }

    function resize() {
      if (!gl || !parent || !canvas) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      readRadius();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.radius, cssRadius * dpr);
    }

    function updateScroll() {
      if (!gl || !parent) return;
      const rect = parent.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centered = (rect.top + rect.height / 2) / vh - 0.5;
      scrollValue = Math.max(-1, Math.min(1, centered * -0.9));
      gl.uniform1f(u.scroll, scrollValue);
    }

    function draw(timeMs: number) {
      if (!gl) return;
      gl.uniform1f(u.time, timeMs / 1000);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function renderStatic() {
      resize();
      updateScroll();
      draw(0);
    }

    function loop(now: number) {
      if (!running) return;
      raf = requestAnimationFrame(loop);

      /* Sonde perf : si le main thread rame, on fige en frame statique */
      if (lastFrameAt > 0 && frameCount < PROBE_FRAMES) {
        frameCount += 1;
        if (now - lastFrameAt > SLOW_FRAME_MS * 2) slowFrames += 1;
        if (frameCount === PROBE_FRAMES && slowFrames > PROBE_FRAMES / 3) {
          degraded = true;
          stopLoop();
          renderStatic();
          return;
        }
      }
      lastFrameAt = now;

      if (scrollDirty) {
        updateScroll();
        scrollDirty = false;
      }
      draw(now);
    }

    function startLoop() {
      if (running || degraded || !visible) return;
      running = true;
      lastFrameAt = 0;
      raf = requestAnimationFrame(loop);
    }

    function stopLoop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    resize();
    updateScroll();
    draw(0);
    startLoop();

    const ro = new ResizeObserver(() => {
      resize();
      if (!running) renderStatic();
    });
    ro.observe(parent);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) startLoop();
        else stopLoop();
      },
      { threshold: 0 },
    );
    io.observe(parent);

    const onScroll = () => {
      scrollDirty = true;
      if (degraded && !reducedMotion && visible) {
        /* Mode dégradé : on garde le parallax mais sans boucle continue */
        updateScroll();
        draw(0);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const themeObserver = new MutationObserver(() => {
      readTheme();
      if (!running) renderStatic();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [radius, superellipse, tint, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`lg-surface-canvas ${className}`}
    />
  );
}
