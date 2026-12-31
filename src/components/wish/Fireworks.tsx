"use client";

import { useEffect, useRef } from "react";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const MAX_SPARKS = 600;

/** Fireworks filling the nearest positioned parent: a short show, then one burst per tap. */
export function Fireworks({
  colors,
  hearts,
  shots,
}: {
  colors: string[];
  hearts: boolean;
  shots: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const palette = colors.join(",");

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const shades = palette.split(",");
    let sparks: Spark[] = [];
    let frame = 0;
    let last = 0;

    const resize = () => {
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    };

    const draw = (time: number) => {
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      sparks = sparks.filter((s) => (s.life -= dt / 1.6) > 0);
      for (const s of sparks) {
        s.vx *= 1 - 1.4 * dt;
        s.vy = s.vy * (1 - 1.4 * dt) + 90 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = Math.min(1, s.life * 1.6);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Stop the loop when the sky is empty; the next burst restarts it.
      frame = sparks.length ? requestAnimationFrame(draw) : 0;
    };

    const burst = (x: number, y: number) => {
      if (sparks.length > MAX_SPARKS) return;
      const color = shades[Math.floor(Math.random() * shades.length)];
      const heart = hearts || Math.random() < 0.25;
      const count = 56;
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        const speed = heart ? 15 : 130 + Math.random() * 170;
        const vx = heart ? 16 * Math.sin(t) ** 3 : Math.cos(t);
        const vy = heart
          ? -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
          : Math.sin(t);
        sparks.push({ x, y, vx: vx * speed, vy: vy * speed, life: 1, color });
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    const timers = Array.from({ length: shots }, (_, i) =>
      setTimeout(
        () =>
          burst(
            canvas.clientWidth * (0.1 + Math.random() * 0.8),
            canvas.clientHeight * (0.08 + Math.random() * 0.5),
          ),
        300 + i * 450,
      ),
    );
    const tap = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const inside =
        e.clientX > box.left &&
        e.clientX < box.right &&
        e.clientY > box.top &&
        e.clientY < box.bottom;
      // Not on buttons, or every "Next" would set one off.
      if (inside && !(e.target as Element).closest("button, a"))
        burst(e.clientX - box.left, e.clientY - box.top);
    };

    resize();
    addEventListener("resize", resize);
    addEventListener("pointerdown", tap);
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      removeEventListener("resize", resize);
      removeEventListener("pointerdown", tap);
    };
  }, [palette, hearts, shots]);

  return (
    <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
  );
}
