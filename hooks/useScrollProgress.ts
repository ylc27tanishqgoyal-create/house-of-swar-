"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface ScrollConfig {
  totalScroll?: number; // px total scroll distance
  damping?: number;     // 0–1, lower = smoother
  enabled?: boolean;    // when false, wheel events are not captured
}

export function useScrollProgress({
  totalScroll = 3000,
  damping = 0.05,
  enabled = true,
}: ScrollConfig = {}) {
  const [progress, setProgress] = useState(0);
  const rawProgress = useRef(0);
  const rafRef = useRef<number | null>(null);

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY / totalScroll;
      rawProgress.current = Math.max(0, Math.min(1, rawProgress.current + delta));
    },
    [totalScroll]
  );

  useEffect(() => {
    let current = rawProgress.current;

    const animate = () => {
      const target = rawProgress.current;
      current += (target - current) * damping;
      setProgress(parseFloat(current.toFixed(4)));
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    if (enabled) {
      window.addEventListener("wheel", handleWheel, { passive: false });
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [damping, handleWheel, enabled]);

  const reset = useCallback(() => {
    rawProgress.current = 0;
    setProgress(0);
  }, []);

  const setProgressValue = useCallback((val: number) => {
    rawProgress.current = val;
    setProgress(val);
  }, []);

  return { progress, reset, setProgressValue };
}
