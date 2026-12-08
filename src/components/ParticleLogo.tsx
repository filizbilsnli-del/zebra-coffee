"use client";

import { useEffect, useRef } from "react";

type ParticleLogoProps = {
  dark?: boolean;
};

type Particle = {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  size: number;
};

export default function ParticleLogo({
  dark = false,
}: ParticleLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;

    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrame = 0;
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;

    const pointer = {
      x: -1000,
      y: -1000,
      active: false,
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();

      width = rect.width;
      height = 300;

      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      createParticles();
    };

    const createParticles = () => {
      const offscreen = document.createElement("canvas");

      offscreen.width = Math.floor(width);
      offscreen.height = height;

      const offCtx = offscreen.getContext("2d");
      if (!offCtx) return;

      const isMobile = width < 480;

      const fontSize = Math.min(
        width * (isMobile ? 0.13 : 0.16),
        140
      );

      const firstY =
        (height - fontSize * 1.95) / 2 + fontSize / 2;

      const secondY = firstY + fontSize * 0.95;

      offCtx.fillStyle = "#ffffff";
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";
      offCtx.font = `900 ${fontSize}px Arial, Helvetica, sans-serif`;

      offCtx.fillText("ZEBRA", width / 2, firstY);
      offCtx.fillText("COFFEE", width / 2, secondY);

      const image = offCtx.getImageData(
        0,
        0,
        Math.floor(width),
        height
      );

      particles = [];

      const gap = isMobile ? 4 : 5;

      for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
          const index = (y * Math.floor(width) + x) * 4;

          if (image.data[index + 3] > 128) {
            particles.push({
              x,
              y,
              originX: x,
              originY: y,
              vx: 0,
              vy: 0,
              size: Math.random() * 1.5 + 1.2,
            });
          }
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const color = dark ? "#F7F2EA" : "#34231D";

      for (const particle of particles) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (pointer.active && distance < 100) {
          const force = (100 - distance) / 100;
          const angle = Math.atan2(dy, dx);

          particle.vx += Math.cos(angle) * force * 3;
          particle.vy += Math.sin(angle) * force * 3;
        }

        particle.vx += (particle.originX - particle.x) * 0.045;
        particle.vy += (particle.originY - particle.y) * 0.045;

        particle.vx *= 0.84;
        particle.vy *= 0.84;

        particle.x += particle.vx;
        particle.y += particle.vy;

        ctx.beginPath();

        ctx.arc(
          particle.x,
          particle.y,
          particle.size,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = color;
        ctx.fill();
      }

      animationFrame = requestAnimationFrame(draw);
    };

    const updatePointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();

      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };

    const resetPointer = () => {
      pointer.active = false;
      pointer.x = -1000;
      pointer.y = -1000;
    };

    const observer = new ResizeObserver(resize);

    observer.observe(container);

    canvas.addEventListener("pointermove", updatePointer);
    canvas.addEventListener("pointerleave", resetPointer);
    canvas.addEventListener("pointerdown", updatePointer);
    canvas.addEventListener("pointerup", resetPointer);
    canvas.addEventListener("pointercancel", resetPointer);

    resize();
    draw();

    return () => {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();

      canvas.removeEventListener("pointermove", updatePointer);
      canvas.removeEventListener("pointerleave", resetPointer);
      canvas.removeEventListener("pointerdown", updatePointer);
      canvas.removeEventListener("pointerup", resetPointer);
      canvas.removeEventListener("pointercancel", resetPointer);
    };
  }, [dark]);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-4xl overflow-hidden"
      style={{ touchAction: "pan-y" }}
      aria-label="Zebra Coffee interactive particle logo"
    >
      <canvas
        ref={canvasRef}
        className="block w-full cursor-crosshair"
        role="img"
        aria-label="ZEBRA COFFEE"
      />
    </div>
  );
}