"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function CinematicCursor() {
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Smooth springs for high-end organic latency (like a floating record)
  const springX = useSpring(cursorX, { stiffness: 450, damping: 30, mass: 0.4 });
  const springY = useSpring(cursorY, { stiffness: 450, damping: 30, mass: 0.4 });

  useEffect(() => {
    // Detect mobile devices
    const checkMobile = () => {
      const match = window.matchMedia("(max-width: 768px)");
      setIsMobile(match.matches);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const style = window.getComputedStyle(target);
      const isClickable =
        target.tagName === "A" ||
        target.tagName === "BUTTON" ||
        target.closest("a") ||
        target.closest("button") ||
        target.closest("[role='button']") ||
        style.cursor === "pointer";

      setIsHovered(!!isClickable);
    };

    window.addEventListener("mousemove", moveCursor);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("resize", checkMobile);
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, [cursorX, cursorY, isVisible]);

  if (isMobile || !isVisible) return null;

  return (
    <>
      <style>{`
        @keyframes vinyl-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <motion.div
        style={{
          position: "fixed",
          left: springX,
          top: springY,
          width: 48,
          height: 48,
          pointerEvents: "none",
          zIndex: 99999,
          transform: "translate(-50%, -50%)",
        }}
        animate={{
          scale: 1,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 24,
        }}
      >
        {/* Spinning Vinyl Disc */}
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            position: "relative",
            overflow: "hidden",
            boxShadow: isHovered 
              ? "0 8px 24px rgba(0, 0, 0, 0.75), 0 0 10px rgba(223, 186, 115, 0.45)" 
              : "0 4px 12px rgba(0, 0, 0, 0.6)",
            border: "0.5px solid rgba(223, 186, 115, 0.25)",
            animation: `vinyl-spin ${isHovered ? "1.2s" : "3.5s"} linear infinite`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#000",
          }}
        >
          <img
            src="/images/mainvinyl.jpg"
            alt="vinyl"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: "scaleX(0.976)", // Squeeze width to correct 21px horizontal stretch in mainvinyl.jpg
            }}
          />
        </div>
        {/* Spindle hole in center */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: "4px",
            height: "4px",
            borderRadius: "50%",
            backgroundColor: "#07080a",
            transform: "translate(-50%, -50%)",
            boxShadow: "inset 0 0 1px rgba(255,255,255,0.8)",
          }}
        />
      </motion.div>
    </>
  );
}
