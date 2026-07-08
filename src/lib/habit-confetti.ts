import { triggerCelebrationHaptic } from "@/lib/haptics";

type ConfettiParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  life: number;
  maxLife: number;
};

let lastConfettiBurstAt = 0;

export function burstHabitConfetti(options: {
  x: number;
  y: number;
  colors: string[];
  particleCount?: number;
}) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const { x, y, colors, particleCount = 72 } = options;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const drawCtx: CanvasRenderingContext2D = ctx;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:500;width:100%;height:100%";
  document.body.appendChild(canvas);

  const particles: ConfettiParticle[] = Array.from({ length: particleCount }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 7;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.35,
      color: colors[Math.floor(Math.random() * colors.length)]!,
      life: 0,
      maxLife: 55 + Math.random() * 35,
    };
  });

  let frame = 0;
  const maxFrames = 90;

  function tick() {
    frame += 1;
    drawCtx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of particles) {
      p.life += 1;
      p.vy += 0.18;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;

      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      drawCtx.save();
      drawCtx.globalAlpha = alpha;
      drawCtx.translate(p.x, p.y);
      drawCtx.rotate(p.rotation);
      drawCtx.fillStyle = p.color;
      drawCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      drawCtx.restore();
    }

    if (frame < maxFrames) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  }

  requestAnimationFrame(tick);
}

export function celebrateHabitCompletion(options: {
  accentColor: string;
  anchor?: HTMLElement | null;
  particleCount?: number;
}) {
  const now = Date.now();
  if (now - lastConfettiBurstAt < 1200) return;
  lastConfettiBurstAt = now;

  let x = window.innerWidth / 2;
  let y = window.innerHeight * 0.4;

  if (options.anchor) {
    const rect = options.anchor.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height * 0.45;
  }

  triggerCelebrationHaptic();

  burstHabitConfetti({
    x,
    y,
    colors: [
      options.accentColor,
      "#ffffff",
      "#7CB8FF",
      "#6BCB9A",
      "#FFD166",
      "#FF8FAB",
    ],
    particleCount: options.particleCount ?? 80,
  });
}
