"use client";

import { useEffect, useRef } from "react";

const W = 960;
const H = 600;

/** Repeatable random numbers, so the lights keep their place on every redraw. */
function createRandom(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Hexagon with soft corners: out-of-focus lights take the shape of the six blades. */
function hexagon(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.3;
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  ctx.closePath();
}

function drawPhoto(ctx: CanvasRenderingContext2D, f: number) {
  // Blur is proportional to the diameter of the opening, so to 1 / f.
  // It is shifted so that f/4 renders the background sharp.
  const blur = (1 / f - 1 / 4) / (1 / 1.48 - 1 / 4);

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#0c1430");
  sky.addColorStop(0.55, "#3d2a55");
  sky.addColorStop(0.72, "#c2624a");
  sky.addColorStop(1, "#140d18");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Skyline
  const random = createRandom(42);
  ctx.save();
  ctx.filter = `blur(${blur * 20}px)`;
  for (let x = -40; x < W + 40; ) {
    const width = 45 + random() * 70;
    const height = 120 + random() * 210;
    ctx.fillStyle = "#17152a";
    ctx.fillRect(x, H * 0.76 - height, width, height + H);
    x += width + 4;
  }
  ctx.restore();

  // City lights: sharp points at f/4, large discs at f/1.48
  const colors = ["255,190,110", "255,120,90", "255,232,190", "130,190,255"];
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 85; i++) {
    const x = random() * W;
    const y = H * 0.3 + random() * H * 0.46;
    const color = colors[Math.floor(random() * colors.length)];
    const radius = 2.6 + blur * (17 + random() * 24);
    ctx.fillStyle = `rgba(${color},${0.95 - blur * 0.68})`;
    hexagon(ctx, x, y, radius);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";

  // Table edge and the subject, a paper lantern. It is always in focus.
  ctx.fillStyle = "#1a1016";
  ctx.fillRect(0, H * 0.86, W, H * 0.14);
  const cx = W * 0.36;
  const glow = ctx.createRadialGradient(cx, 330, 30, cx, 330, 330);
  glow.addColorStop(0, "rgba(255,170,80,.55)");
  glow.addColorStop(1, "rgba(255,170,80,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const paper = ctx.createLinearGradient(cx - 130, 0, cx + 130, 0);
  paper.addColorStop(0, "#c8501f");
  paper.addColorStop(0.45, "#ffd890");
  paper.addColorStop(1, "#a83b18");
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.ellipse(cx, 335, 132, 172, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(110,35,10,.55)";
  ctx.lineWidth = 3;
  for (let i = -5; i <= 5; i++) {
    const y = 335 + i * 28;
    const half = 132 * Math.sqrt(Math.max(0, 1 - ((i * 28) / 172) ** 2));
    ctx.beginPath();
    ctx.ellipse(cx, y, half, 9, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = "#24130f";
  ctx.beginPath();
  ctx.roundRect(cx - 58, 150, 116, 26, 6);
  ctx.roundRect(cx - 58, 494, 116, 28, 6);
  ctx.fill();
}

/** Drawn example photo that shows what the selected aperture does to the background. */
export default function DepthPhoto({ f }: { f: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef(f);

  // Slide from the previous aperture to the new one
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = () => {
      shown.current = reduced ? f : shown.current + (f - shown.current) * 0.16;
      if (Math.abs(f - shown.current) < 0.005) shown.current = f;
      drawPhoto(ctx, shown.current);
      if (shown.current !== f) frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [f]);

  return (
    <canvas
      ref={canvas}
      width={W}
      height={H}
      className="ip18-photo"
      role="img"
      aria-label={`Drawn example: a lantern in front of city lights at an aperture of f/${f}`}
    />
  );
}
