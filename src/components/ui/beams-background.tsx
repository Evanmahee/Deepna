"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface BeamsBackgroundProps {
  className?: string;
  children?: React.ReactNode;
  intensity?: "subtle" | "medium" | "strong";
  /** Fond clair blanc/grisé pour les cartes glass. */
  variant?: "light" | "dark";
  /** Dimensionne le canvas sur le conteneur parent plutôt que la fenêtre. */
  fillContainer?: boolean;
}

interface Beam {
  x: number;
  y: number;
  width: number;
  length: number;
  angle: number;
  speed: number;
  opacity: number;
  lightness: number;
  saturation: number;
  highlight: boolean;
  pulse: number;
  pulseSpeed: number;
}

const OPACITY_MAP = {
  subtle: 0.75,
  medium: 0.9,
  strong: 1,
} as const;

function createBeam(
  width: number,
  height: number,
  variant: "light" | "dark",
  compact: boolean
): Beam {
  const angle = -35 + Math.random() * 10;
  const isLight = variant === "light";
  const highlight = isLight && Math.random() > 0.68;

  return {
    x: Math.random() * width * 1.5 - width * 0.25,
    y: Math.random() * height * 1.5 - height * 0.25,
    width: compact ? 24 + Math.random() * 48 : 30 + Math.random() * 60,
    length: height * (compact ? 2.2 : 2.5),
    angle,
    speed: compact ? 0.35 + Math.random() * 0.55 : 0.6 + Math.random() * 1.2,
    opacity: isLight
      ? highlight
        ? 0.34 + Math.random() * 0.16
        : 0.42 + Math.random() * 0.22
      : 0.12 + Math.random() * 0.16,
    lightness: isLight
      ? highlight
        ? 68 + Math.random() * 8
        : 24 + Math.random() * 12
      : 62 + Math.random() * 8,
    saturation: isLight ? 8 + Math.random() * 12 : 12 + Math.random() * 18,
    highlight,
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.02 + Math.random() * 0.03,
  };
}

function resetBeam(
  beam: Beam,
  index: number,
  totalBeams: number,
  width: number,
  height: number,
  variant: "light" | "dark"
): Beam {
  const isLight = variant === "light";
  const column = index % 3;
  const spacing = width / 3;
  const highlight = isLight && index % 5 === 0;

  beam.y = height + 100;
  beam.x = column * spacing + spacing / 2 + (Math.random() - 0.5) * spacing * 0.5;
  beam.width = 56 + Math.random() * 88;
  beam.speed = 0.28 + Math.random() * 0.42;
  beam.highlight = highlight;
  beam.lightness = isLight
    ? highlight
      ? 70 + Math.random() * 6
      : 22 + (index * 12) / totalBeams
    : 58 + (index * 10) / totalBeams;
  beam.saturation = isLight ? 9 + Math.random() * 10 : 10 + Math.random() * 12;
  beam.opacity = isLight
    ? highlight
      ? 0.36 + Math.random() * 0.14
      : 0.44 + Math.random() * 0.16
    : 0.2 + Math.random() * 0.1;
  return beam;
}

function drawBeam(
  ctx: CanvasRenderingContext2D,
  beam: Beam,
  intensity: keyof typeof OPACITY_MAP
) {
  ctx.save();
  ctx.translate(beam.x, beam.y);
  ctx.rotate((beam.angle * Math.PI) / 180);

  const pulsingOpacity =
    beam.opacity * (0.72 + Math.sin(beam.pulse) * 0.28) * OPACITY_MAP[intensity];

  const gradient = ctx.createLinearGradient(0, 0, 0, beam.length);
  const color = (alpha: number) =>
    `hsla(220, ${beam.saturation}%, ${beam.lightness}%, ${alpha})`;

  gradient.addColorStop(0, color(0));
  gradient.addColorStop(0.1, color(pulsingOpacity * 0.5));
  gradient.addColorStop(0.4, color(pulsingOpacity));
  gradient.addColorStop(0.6, color(pulsingOpacity));
  gradient.addColorStop(0.9, color(pulsingOpacity * 0.5));
  gradient.addColorStop(1, color(0));

  ctx.fillStyle = gradient;
  ctx.fillRect(-beam.width / 2, 0, beam.width, beam.length);
  ctx.restore();
}

export function BeamsBackground({
  className,
  children,
  intensity = "subtle",
  variant = "light",
  fillContainer = false,
}: BeamsBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const beamsRef = useRef<Beam[]>([]);
  const animationFrameRef = useRef<number>(0);
  const logicalSizeRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const minimumBeams = fillContainer ? 14 : 20;

    const getSize = () => {
      if (fillContainer && container) {
        const target = container.parentElement ?? container;
        return {
          width: target.clientWidth,
          height: target.clientHeight,
        };
      }

      return {
        width: window.innerWidth,
        height: window.innerHeight,
      };
    };

    const updateCanvasSize = () => {
      const { width, height } = getSize();
      if (width <= 0 || height <= 0) return false;

      logicalSizeRef.current = { width, height };

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      const totalBeams = Math.round(minimumBeams * 1.5);
      beamsRef.current = Array.from({ length: totalBeams }, () =>
        createBeam(width, height, variant, fillContainer)
      );
      return true;
    };

    const startAnimation = () => {
      function animate() {
        if (!canvas || !ctx) return;

        const { width, height } = logicalSizeRef.current;
        if (width <= 0 || height <= 0) {
          animationFrameRef.current = requestAnimationFrame(animate);
          return;
        }

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);
        ctx.filter = fillContainer ? "blur(8px)" : "blur(35px)";

        const totalBeams = beamsRef.current.length;
        beamsRef.current.forEach((beam, index) => {
          beam.y -= beam.speed;
          beam.pulse += beam.pulseSpeed;

          if (beam.y + beam.length < -100) {
            resetBeam(beam, index, totalBeams, width, height, variant);
          }

          drawBeam(ctx, beam, intensity);
        });

        animationFrameRef.current = requestAnimationFrame(animate);
      }

      animate();
    };

    let resizeObserver: ResizeObserver | null = null;

    const init = () => {
      if (!updateCanvasSize()) {
        requestAnimationFrame(init);
        return;
      }
      startAnimation();
    };

    init();

    if (fillContainer && container?.parentElement) {
      resizeObserver = new ResizeObserver(() => {
        updateCanvasSize();
      });
      resizeObserver.observe(container.parentElement);
    } else {
      window.addEventListener("resize", updateCanvasSize);
    }

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateCanvasSize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [fillContainer, intensity, variant]);

  const isLight = variant === "light";

  return (
    <div
      ref={containerRef}
      className={cn(
        "overflow-hidden",
        fillContainer ? "absolute inset-0" : "relative min-h-screen w-full",
        isLight ? "bg-transparent" : "bg-neutral-950",
        className
      )}
      aria-hidden
    >
      <canvas
        ref={canvasRef}
        className="beams-background__canvas absolute inset-0 h-full w-full"
        style={{ filter: fillContainer ? "blur(1px)" : "blur(15px)" }}
      />

      {!fillContainer ? (
        <motion.div
          className={cn(
            "absolute inset-0",
            isLight ? "bg-white/5" : "bg-neutral-950/5"
          )}
          animate={{
            opacity: isLight ? [0.03, 0.1, 0.03] : [0.05, 0.15, 0.05],
          }}
          transition={{
            duration: 10,
            ease: "easeInOut",
            repeat: Number.POSITIVE_INFINITY,
          }}
          style={{
            backdropFilter: "blur(50px)",
          }}
        />
      ) : null}

      {children ? <div className="relative z-10">{children}</div> : null}
    </div>
  );
}
