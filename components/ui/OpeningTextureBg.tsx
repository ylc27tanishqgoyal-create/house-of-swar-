"use client";

import React from "react";

/**
 * Matches the exact textured royal midnight-navy background from OpeningSequence
 * (where "Swar" appears in different scripts).
 */
export default function OpeningTextureBg() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: -1,
        overflow: "hidden",
      }}
    >
      {/* ── Background Canvas: Dark Gothic Royal Navy Gradient ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(135deg, #010307 0%, #040a15 50%, #000102 100%)",
          backgroundColor: "#020408",
        }}
      />

      {/* ── Worn-Out Vintage Grainy Texture Overlay ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "url('/images/bg-texture.avif')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          mixBlendMode: "overlay",
          opacity: 0.86,
        }}
      />

      {/* ── Tiny Gold Metallic Speckles ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='300' height='300' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='25' cy='40' r='1.2' fill='%23dfba73' opacity='0.08' /%3E%3Ccircle cx='140' cy='180' r='1.8' fill='%23dfba73' opacity='0.06' /%3E%3Ccircle cx='210' cy='90' r='1' fill='%23dfba73' opacity='0.09' /%3E%3Ccircle cx='85' cy='270' r='1.5' fill='%23dfba73' opacity='0.07' /%3E%3Ccircle cx='180' cy='230' r='0.9' fill='%23dfba73' opacity='0.08' /%3E%3Ccircle cx='270' cy='120' r='1.6' fill='%23dfba73' opacity='0.07' /%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
        }}
      />

      {/* ── Soft Vignette ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, transparent 35%, rgba(2, 4, 8, 0.88) 100%)",
        }}
      />
    </div>
  );
}
