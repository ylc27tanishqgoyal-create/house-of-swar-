"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ScriptTransition } from "./ScriptTransition";

type Phase = "black" | "scripts" | "darkness" | "door" | "entering";

interface Props {
  phase: Phase;
  onPhaseChange: (phase: Phase) => void;
  onEnterComplete: () => void;
}

export function OpeningSequence({ phase, onPhaseChange, onEnterComplete }: Props) {
  const hasStartedRef = useRef(false);

  // Auto-advance from black to scripts after 1.2s
  useEffect(() => {
    if (phase === "black" && !hasStartedRef.current) {
      hasStartedRef.current = true;
      const t = setTimeout(() => onPhaseChange("scripts"), 1200);
      return () => clearTimeout(t);
    }
  }, [phase, onPhaseChange]);

  // When scripts complete → directly dissolve blue screen and reveal courtyard
  const handleScriptsComplete = () => {
    onEnterComplete();
  };

  return (
    <motion.div 
      className="fixed inset-0 z-40 pointer-events-none"
      exit={{ opacity: 0 }}
      transition={{ duration: 2.0, ease: "easeInOut" }}
    >
      {/* ── Background Canvas: Dark Gothic Royal Navy Gradient ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(135deg, #010307 0%, #040a15 50%, #000102 100%)",
          backgroundColor: "#020408",
        }}
      />

      {/* ── Premium Worn-Out Vintage Grainy Texture Overlay (User Asset) ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "url('/images/bg-texture.avif')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          mixBlendMode: "overlay",
          opacity: 0.86,
          pointerEvents: "none",
        }}
      />

      {/* ── Tiny Gold Metallic Speckles ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='300' height='300' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='25' cy='40' r='1.2' fill='%23dfba73' opacity='0.08' /%3E%3Ccircle cx='140' cy='180' r='1.8' fill='%23dfba73' opacity='0.06' /%3E%3Ccircle cx='210' cy='90' r='1' fill='%23dfba73' opacity='0.09' /%3E%3Ccircle cx='85' cy='270' r='1.5' fill='%23dfba73' opacity='0.07' /%3E%3Ccircle cx='180' cy='230' r='0.9' fill='%23dfba73' opacity='0.08' /%3E%3Ccircle cx='270' cy='120' r='1.6' fill='%23dfba73' opacity='0.07' /%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          pointerEvents: "none",
        }}
      />

      {/* ── Vignette ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, transparent 35%, rgba(2, 4, 8, 0.88) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Phase: scripts */}
      <AnimatePresence>
        {phase === "scripts" && (
          <ScriptTransition onComplete={handleScriptsComplete} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
