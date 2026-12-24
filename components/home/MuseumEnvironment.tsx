"use client";

import React from "react";

/**
 * MuseumEnvironment
 * Refined atmospheric cultural space for the House of Swar musical notation installation.
 *
 * Visual Characteristics:
 * - Deep midnight navy atmosphere (#0A131D) aligned with the master Reserve Archive reference.
 * - Soft, controlled ambient lighting focused gently on the golden pavilion roof and hanging swars.
 * - Subtle, timeless architectural depth without hard wall grids, panel mouldings or harsh divisions.
 * - Gentle mineral texture with soft vignette and intimate depth shadows.
 * - Contemplative, immersive and quiet.
 */
export default function MuseumEnvironment() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
        userSelect: "none",
      }}
    >
      {/* ── Layer 1: Master Midnight Navy Spatial Foundation ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse 85% 65% at 50% 30%, #0e1c2c 0%, #0a131d 52%, #060b12 82%, #03060a 100%)
          `,
        }}
      />

      {/* ── Layer 2: Subtle Mineral Plaster Micro-Grain Texture ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.035,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 500 500' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='plaster'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.85   0 0 0 0 0.82   0 0 0 0 0.75   0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23plaster)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "220px 220px",
          mixBlendMode: "overlay",
        }}
      />

      {/* ── Layer 3: Soft Ambient Illumination (Warm Golden Glow on Roof & Notation) ── */}
      <div
        className="hos-subtle-ambient-glow"
        style={{
          position: "absolute",
          inset: 0,
        }}
      >
        {/* Soft Warm Radial Bloom centered behind Golden Roof */}
        <div
          style={{
            position: "absolute",
            top: "clamp(20px, 5vh, 60px)",
            left: "50%",
            transform: "translateX(-50%)",
            width: "clamp(500px, 55vw, 780px)",
            height: "clamp(320px, 42vh, 460px)",
            background: `
              radial-gradient(ellipse 65% 50% at 50% 32%, rgba(223, 186, 115, 0.12) 0%, rgba(198, 161, 91, 0.04) 45%, transparent 75%)
            `,
            filter: "blur(32px)",
          }}
        />

        {/* Soft Central Vertical Wash over the Musical Swars */}
        <div
          style={{
            position: "absolute",
            top: "clamp(80px, 12vh, 140px)",
            left: "50%",
            transform: "translateX(-50%)",
            width: "clamp(440px, 48vw, 680px)",
            height: "clamp(360px, 50vh, 520px)",
            background: `
              radial-gradient(ellipse 60% 70% at 50% 48%, rgba(246, 239, 222, 0.04) 0%, rgba(223, 186, 115, 0.02) 50%, transparent 80%)
            `,
            filter: "blur(28px)",
          }}
        />
      </div>

      {/* ── Layer 4: Architectural Depth Falloff & Peripheral Vignette ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse 90% 75% at 50% 45%, transparent 45%, rgba(6, 11, 18, 0.45) 75%, rgba(2, 5, 9, 0.92) 100%)
          `,
        }}
      />

      {/* ── Layer 5: Lower Floor Grounding Shadow ── */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "clamp(60px, 12vh, 120px)",
          background: "linear-gradient(to top, rgba(3, 6, 10, 0.85) 0%, rgba(6, 11, 18, 0.35) 60%, transparent 100%)",
        }}
      />

      {/* ── Breathing Ambient Lighting ── */}
      <style jsx>{`
        .hos-subtle-ambient-glow {
          animation: ambientGlowBreathe 18s ease-in-out infinite alternate;
          will-change: opacity;
        }
        @keyframes ambientGlowBreathe {
          0% {
            opacity: 0.88;
          }
          50% {
            opacity: 1.05;
          }
          100% {
            opacity: 0.92;
          }
        }
      `}</style>
    </div>
  );
}
