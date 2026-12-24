"use client";

import { useEffect, useRef } from "react";

interface RainDrop {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
  angle: number;
  width: number;
}

interface Props {
  intensity?: number; // 0–1
  color?: string;
}

export function RainCanvas({ intensity = 0.6, color = "rgba(180, 200, 255, 0.15)" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const dropsRef = useRef<RainDrop[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const COUNT = Math.floor(260 * intensity);
    const ANGLE = -12; // degrees from vertical
    const angleRad = (ANGLE * Math.PI) / 180;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Initialise drops
    dropsRef.current = Array.from({ length: COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      length: 18 + Math.random() * 22,
      speed: 6 + Math.random() * 9,
      opacity: 0.16 + Math.random() * 0.34,
      angle: angleRad,
      width: 0.75 + Math.random() * 0.75,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const drop of dropsRef.current) {
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(
          drop.x + Math.sin(drop.angle) * drop.length,
          drop.y + Math.cos(drop.angle) * drop.length
        );

        const gradient = ctx.createLinearGradient(
          drop.x, drop.y,
          drop.x + Math.sin(drop.angle) * drop.length,
          drop.y + Math.cos(drop.angle) * drop.length
        );
        gradient.addColorStop(0, `rgba(220, 235, 255, 0)`);
        gradient.addColorStop(0.4, `rgba(220, 235, 255, ${drop.opacity})`);
        gradient.addColorStop(1, `rgba(220, 235, 255, 0)`);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = drop.width;
        ctx.stroke();

        // Move drop
        drop.y += drop.speed;
        drop.x += Math.sin(drop.angle) * drop.speed * 0.3;

        // Wrap around
        if (drop.y > canvas.height + drop.length) {
          drop.y = -drop.length;
          drop.x = Math.random() * canvas.width;
        }
        if (drop.x > canvas.width + 20) drop.x = -20;
        if (drop.x < -20) drop.x = canvas.width + 20;
      }

      // Splashes on ground level
      if (Math.random() < 0.12) {
        const sx = Math.random() * canvas.width;
        const sy = canvas.height * (0.85 + Math.random() * 0.15);
        const sr = 3 + Math.random() * 7;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(220, 235, 255, ${0.08 + Math.random() * 0.12})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [intensity, color]);

  return (
    <canvas
      ref={canvasRef}
      className="rain-canvas absolute inset-0 pointer-events-none"
      style={{ zIndex: 10, opacity: 1.0 }}
      aria-hidden="true"
    />
  );
}
