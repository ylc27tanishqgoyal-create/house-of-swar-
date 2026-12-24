"use client"

import React from "react"

interface GoldenPavilionRoofProps {
  className?: string
  style?: React.CSSProperties
  maxWidth?: string
}

/**
 * GoldenPavilionRoof
 * Ornate, two-tier golden palace roof pavilion.
 * Features sweeping raised corners, intricate golden roof tiles,
 * and detailed traditional ornamental edges.
 */
export default function GoldenPavilionRoof({
  className,
  style,
  maxWidth = "clamp(530px, 48vw, 700px)",
}: GoldenPavilionRoofProps) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        maxWidth,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        userSelect: "none",
        ...style,
      }}
    >
      {/* ── Layer 1: Ambient Architectural Glow / Depth Atmosphere ── */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "18%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "80%",
          height: "70px",
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(223, 186, 115, 0.18) 0%, rgba(169, 139, 88, 0.05) 55%, transparent 75%)",
          filter: "blur(22px)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* ── Layer 2: Ornate Golden Palace Roof Artwork ── */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/golden-palace-roof.png"
        alt="Ornate Golden Palace Roof Pavilion"
        width={2020}
        height={778}
        style={{
          width: "100%",
          height: "auto",
          display: "block",
          objectFit: "contain",
          position: "relative",
          zIndex: 2,
          filter:
            "drop-shadow(0 16px 32px rgba(0, 0, 0, 0.85)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.55))",
          userSelect: "none",
          pointerEvents: "none",
        }}
        draggable={false}
      />
    </div>
  )
}
export { GoldenPavilionRoof }
