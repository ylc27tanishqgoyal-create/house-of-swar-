"use client";

import { useEffect, useRef, useState } from "react";

interface LenisOptions {
  duration?: number;
  easing?: (t: number) => number;
  orientation?: "vertical" | "horizontal";
  gestureOrientation?: "vertical" | "horizontal" | "both";
  smoothWheel?: boolean;
  wheelMultiplier?: number;
  touchMultiplier?: number;
  infinite?: boolean;
}

export function useLenis(
  containerRef: React.RefObject<HTMLElement | null>,
  options: LenisOptions = {}
) {
  const lenisRef = useRef<import("lenis").default | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    let Lenis: typeof import("lenis").default;

    const init = async () => {
      const mod = await import("lenis");
      Lenis = mod.default;

      lenisRef.current = new Lenis({
        duration: options.duration ?? 2.4,
        easing: options.easing ?? ((t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))),
        orientation: options.orientation ?? "vertical",
        gestureOrientation: options.gestureOrientation ?? "vertical",
        smoothWheel: options.smoothWheel ?? true,
        wheelMultiplier: options.wheelMultiplier ?? 0.6,
        touchMultiplier: options.touchMultiplier ?? 1.2,
        infinite: options.infinite ?? false,
      } as ConstructorParameters<typeof Lenis>[0]);

      lenisRef.current.on("scroll", ({ progress }: { progress: number }) => {
        setScrollProgress(progress);
      });

      const raf = (time: number) => {
        lenisRef.current?.raf(time);
        rafRef.current = requestAnimationFrame(raf);
      };
      rafRef.current = requestAnimationFrame(raf);
    };

    init();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lenisRef.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { lenis: lenisRef, scrollProgress };
}
