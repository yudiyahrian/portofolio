"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  color: string;
  opacity: number;
  life: number;
  maxLife: number;
}

const COLORS = ["#3B82F6", "#06B6D4", "#22C55E", "#A855F7", "#EAB308", "#EC4899"];

export default function PixelParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const media = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let context: CanvasRenderingContext2D | null = null;
    const particles: Particle[] = [];
    let frame = 0;
    let idle: number | undefined;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    let previous = 0;
    let lastSpawn = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    const animate = (timestamp: number) => {
      frame = requestAnimationFrame(animate);
      if (timestamp - previous < 1000 / 30 || !context) return;
      const step = previous ? Math.min((timestamp - previous) / (1000 / 60), 4) : 1;
      previous = timestamp;
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (timestamp - lastSpawn > 300 && particles.length < 30) {
        particles.push({
          x: Math.random() * canvas.width, y: canvas.height + 10,
          size: Math.random() < 0.6 ? 4 : 8,
          speedX: (Math.random() - 0.5) * 0.5,
          speedY: -(Math.random() * 0.8 + 0.3),
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          opacity: Math.random() * 0.5 + 0.3,
          life: 0, maxLife: Math.random() * 200 + 150,
        });
        lastSpawn = timestamp;
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += step;
        p.x += p.speedX * step;
        p.y += p.speedY * step;
        if (p.life >= p.maxLife || p.y < -20) {
          particles.splice(i, 1);
          continue;
        }
        context.fillStyle = p.color;
        context.globalAlpha = p.opacity * (1 - p.life / p.maxLife);
        context.fillRect(Math.round(p.x / p.size) * p.size, Math.round(p.y / p.size) * p.size, p.size, p.size);
      }
      context.globalAlpha = 1;
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      clearTimeout(fallback);
      window.removeEventListener("resize", resize);
      previous = 0;
    };
    const update = () => {
      stop();
      if (!media.matches || document.hidden) {
        context?.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      const start = () => {
        context = canvas.getContext("2d");
        if (!context) return;
        resize();
        window.addEventListener("resize", resize, { passive: true });
        frame = requestAnimationFrame(animate);
      };
      if ("requestIdleCallback" in window) {
        idle = window.requestIdleCallback(start, { timeout: 2000 });
      } else {
        fallback = setTimeout(start, 500);
      }
    };
    update();
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      stop();
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="hidden lg:motion-safe:block fixed inset-0 pointer-events-none z-0 opacity-40 dark:opacity-60"
      aria-hidden="true"
    />
  );
}
