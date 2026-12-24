"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  scrollProgress: number; // 0 → 1
  onDoorOpen: () => void; // called when door fully opens and camera enters
}

export function HeritageDoor({ scrollProgress, onDoorOpen }: Props) {
  const hasFiredRef = useRef(false);
  const [lightPulse] = useState(0);

  // Camera Z-zoom: door grows as user scrolls
  // 0 → door appears small, 0.6 → fills screen, 1 → enters
  const scale = 1 + scrollProgress * 3.2;
  const doorOpacity = Math.min(1, scrollProgress * 5);

  // Door panels open at scrollProgress > 0.65
  const doorOpenProgress = Math.max(0, (scrollProgress - 0.62) / 0.38);
  const leftPanelAngle = doorOpenProgress * -72; // degrees
  const rightPanelAngle = doorOpenProgress * 72;

  // Light bleeding through edges intensifies
  const glowIntensity = 0.3 + scrollProgress * 0.7;

  // Fire scene transition at threshold
  useEffect(() => {
    if (scrollProgress >= 0.98 && !hasFiredRef.current) {
      hasFiredRef.current = true;
      onDoorOpen();
    }
  }, [scrollProgress, onDoorOpen]);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        perspective: "1200px",
        perspectiveOrigin: "50% 50%",
      }}
    >
      {/* Warm light bleeding from behind the door — visible before door opens */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 30% 60% at 50% 50%, rgba(255,180,60,${glowIntensity * 0.25}) 0%, transparent 70%)`,
          transition: "opacity 0.4s",
          opacity: doorOpacity,
        }}
      />

      {/* Door frame and panels */}
      <motion.div
        className="relative flex-shrink-0"
        style={{
          width: "clamp(220px, 28vw, 420px)",
          height: "clamp(360px, 72vh, 720px)",
          opacity: doorOpacity,
          transform: `scale(${scale}) translateZ(0)`,
          transformOrigin: "50% 50%",
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        {/* ── Outer stone arch frame ── */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            border: "3px solid rgba(184,134,11,0.4)",
            borderRadius: "48% 48% 0 0 / 12% 12% 0 0",
            boxShadow: `
              0 0 40px 10px rgba(255,180,60,${glowIntensity * 0.4}),
              0 0 100px 30px rgba(200,140,30,${glowIntensity * 0.2}),
              inset 0 0 30px rgba(0,0,0,0.9)
            `,
          }}
        />

        {/* ── Warm light source behind door ── */}
        <div
          className="absolute inset-0 z-0"
          style={{
            background: `radial-gradient(ellipse 80% 90% at 50% 60%, rgba(255,180,60,${glowIntensity * 0.6}) 0%, rgba(200,130,20,${glowIntensity * 0.3}) 40%, transparent 80%)`,
            animation: "doorLight 3s ease-in-out infinite",
            borderRadius: "48% 48% 0 0 / 12% 12% 0 0",
          }}
        />

        {/* ── Left door panel ── */}
        <div
          className="absolute top-0 left-0 h-full"
          style={{
            width: "50%",
            transformOrigin: "left center",
            transform: `rotateY(${leftPanelAngle}deg)`,
            transformStyle: "preserve-3d",
            transition: "transform 0.05s linear",
            zIndex: 10,
          }}
        >
          <DoorPanel side="left" />
        </div>

        {/* ── Right door panel ── */}
        <div
          className="absolute top-0 right-0 h-full"
          style={{
            width: "50%",
            transformOrigin: "right center",
            transform: `rotateY(${rightPanelAngle}deg)`,
            transformStyle: "preserve-3d",
            transition: "transform 0.05s linear",
            zIndex: 10,
          }}
        >
          <DoorPanel side="right" />
        </div>

        {/* ── Door frame top arch ── */}
        <div
          className="absolute inset-x-0 pointer-events-none z-20"
          style={{
            top: "-6%",
            height: "18%",
          }}
        >
          <ArchTop />
        </div>

        {/* ── Brass knocker (center) ── */}
        <div
          className="absolute z-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
          style={{ top: "44%", opacity: Math.max(0, 1 - doorOpenProgress * 3) }}
        >
          <div
            style={{
              width: "clamp(16px, 2vw, 28px)",
              height: "clamp(16px, 2vw, 28px)",
              borderRadius: "50%",
              border: "2px solid var(--brass)",
              background: "radial-gradient(circle, var(--brass-bright) 0%, var(--brass-dim) 100%)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.8)",
            }}
          />
          <div
            style={{
              width: "2px",
              height: "clamp(10px, 1.5vw, 18px)",
              background: "var(--brass-dim)",
            }}
          />
        </div>

        {/* ── Thin light crack lines when door is ajar ── */}
        {doorOpenProgress > 0.05 && (
          <>
            <div
              className="absolute z-30 pointer-events-none"
              style={{
                top: 0, bottom: 0,
                left: "49.2%", width: "1.6%",
                background: `linear-gradient(to bottom, transparent 5%, rgba(255,200,80,${doorOpenProgress * 0.9}) 20%, rgba(255,220,100,${doorOpenProgress}) 50%, rgba(255,200,80,${doorOpenProgress * 0.9}) 80%, transparent 95%)`,
                filter: `blur(${2 - doorOpenProgress}px)`,
              }}
            />
          </>
        )}

        {/* ── Scroll hint text ── */}
        <motion.div
          className="absolute -bottom-16 left-0 right-0 flex flex-col items-center gap-2"
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{ opacity: Math.max(0, 1 - scrollProgress * 4) }}
        >
          <div
            style={{
              width: "1px",
              height: "32px",
              background: "linear-gradient(to bottom, var(--brass), transparent)",
              margin: "0 auto",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-inscribe)",
              fontSize: "clamp(0.5rem, 1vw, 0.65rem)",
              letterSpacing: "0.35em",
              color: "var(--brass)",
              opacity: 0.6,
              textTransform: "uppercase",
            }}
          >
            Enter
          </span>
        </motion.div>
      </motion.div>

      {/* White flash on door fully open */}
      {scrollProgress > 0.92 && (
        <div
          className="absolute inset-0 pointer-events-none z-50"
          style={{
            background: `rgba(255,240,200,${Math.max(0, (scrollProgress - 0.92) / 0.08) * 0.6})`,
          }}
        />
      )}
    </div>
  );
}

// ─── Door Panel SVG (carved wood with panels) ──────────────────
function DoorPanel({ side }: { side: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 100 200"
      className="w-full h-full"
      style={{ display: "block" }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`wood-${side}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2a1a0a" />
          <stop offset="15%" stopColor="#3d2810" />
          <stop offset="35%" stopColor="#4a3018" />
          <stop offset="60%" stopColor="#3a2510" />
          <stop offset="80%" stopColor="#2c1d0c" />
          <stop offset="100%" stopColor="#1a1008" />
        </linearGradient>
        <linearGradient id={`panel-${side}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a3215" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#3a2810" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#2a1d0c" stopOpacity="0.9" />
        </linearGradient>
        <filter id={`shadow-${side}`}>
          <feDropShadow dx={side === "left" ? 3 : -3} dy="0" stdDeviation="4" floodColor="#000" floodOpacity="0.7" />
        </filter>
      </defs>

      {/* Main wood body */}
      <rect x="0" y="0" width="100" height="200"
        fill={`url(#wood-${side})`}
        filter={`url(#shadow-${side})`}
      />

      {/* Wood grain lines */}
      {[8, 22, 36, 50, 65, 78, 91].map((x) => (
        <line key={x} x1={x} y1="0" x2={x + 2} y2="200"
          stroke="rgba(0,0,0,0.15)" strokeWidth="0.5" />
      ))}

      {/* Upper carved panel */}
      <rect x="8" y="12" width="84" height="60"
        rx="2" ry="2"
        fill={`url(#panel-${side})`}
        stroke="rgba(184,134,11,0.3)" strokeWidth="1"
      />
      {/* Upper panel inner bevel */}
      <rect x="12" y="16" width="76" height="52"
        rx="1" ry="1"
        fill="none"
        stroke="rgba(0,0,0,0.5)" strokeWidth="0.5"
      />
      {/* Upper panel decorative lotus motif (simplified) */}
      <ellipse cx="50" cy="42" rx="14" ry="10"
        fill="none" stroke="rgba(184,134,11,0.2)" strokeWidth="0.8" />
      <ellipse cx="50" cy="42" rx="7" ry="5"
        fill="none" stroke="rgba(184,134,11,0.15)" strokeWidth="0.6" />

      {/* Horizontal rail */}
      <rect x="0" y="78" width="100" height="6"
        fill="#1a1008"
        stroke="rgba(184,134,11,0.2)" strokeWidth="0.5"
      />

      {/* Middle carved panel */}
      <rect x="8" y="90" width="84" height="55"
        rx="2" ry="2"
        fill={`url(#panel-${side})`}
        stroke="rgba(184,134,11,0.25)" strokeWidth="1"
      />
      <rect x="12" y="94" width="76" height="47"
        rx="1" ry="1"
        fill="none"
        stroke="rgba(0,0,0,0.5)" strokeWidth="0.5"
      />
      {/* Geometric jaali-like pattern */}
      <line x1="20" y1="117" x2="80" y2="117"
        stroke="rgba(184,134,11,0.12)" strokeWidth="0.6" />
      <line x1="50" y1="96" x2="50" y2="139"
        stroke="rgba(184,134,11,0.12)" strokeWidth="0.6" />

      {/* Second horizontal rail */}
      <rect x="0" y="151" width="100" height="5"
        fill="#1a1008"
        stroke="rgba(184,134,11,0.2)" strokeWidth="0.5"
      />

      {/* Lower carved panel */}
      <rect x="8" y="162" width="84" height="30"
        rx="2" ry="2"
        fill={`url(#panel-${side})`}
        stroke="rgba(184,134,11,0.2)" strokeWidth="1"
      />

      {/* Door edge banding */}
      <rect
        x={side === "left" ? "0" : "96"} y="0"
        width="4" height="200"
        fill="rgba(184,134,11,0.25)"
      />
    </svg>
  );
}

// ─── Arch Top ────────────────────────────────────────────────
function ArchTop() {
  return (
    <svg viewBox="0 0 200 60" className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="stone-arch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d3020" />
          <stop offset="100%" stopColor="#1a1510" />
        </linearGradient>
      </defs>
      {/* Stone arch keystone */}
      <path
        d="M 0,60 Q 0,0 100,0 Q 200,0 200,60 Z"
        fill="url(#stone-arch)"
        stroke="rgba(184,134,11,0.3)"
        strokeWidth="1"
      />
      {/* Keystone center piece */}
      <path
        d="M 85,0 L 100,20 L 115,0 Z"
        fill="rgba(184,134,11,0.15)"
        stroke="rgba(184,134,11,0.4)"
        strokeWidth="0.8"
      />
      {/* Voussoir lines */}
      {[-40, -20, 0, 20, 40].map((offset) => (
        <line
          key={offset}
          x1={100 + offset}
          y1={2}
          x2={100 + offset * 1.6}
          y2={60}
          stroke="rgba(0,0,0,0.3)"
          strokeWidth="0.8"
        />
      ))}
    </svg>
  );
}
