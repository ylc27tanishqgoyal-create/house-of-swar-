"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RainCanvas } from "./RainCanvas";
import Image from "next/image";

interface Props {
  visible: boolean;
  progress: number;
}

export function Courtyard({ visible, progress }: Props) {
  const [libraryHovered, setLibraryHovered] = useState(false);
  const [rainIn, setRainIn] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => setRainIn(true), 600);
      return () => clearTimeout(t);
    }
  }, [visible]);

  // Cinematic breathing for the whole scene
  const breathingScale = 1.0 + Math.sin(Date.now() / 2000) * 0.005; // Base scale for breathing

  // Head-bobbing footstep simulation: removed to keep the frame perfectly still and avoid shifts
  const walkBob = 0;

  // Camera walking path: walk straight forward along the central axis of the courtyard (deeper zoom and vanishing point origin)
  const scale = 1 + progress * 13.5;
  const translateX = 0; // Stay centered
  const translateY = 0; // Stay stable, no vertical pan or bob
  const originX = "50%";
  const originY = "53%"; // Vanishing point of central corridor
  
  // Rotate subtly on hover
  const rotateY = libraryHovered ? -1.2 : 0;
  const rotateX = libraryHovered ? 0.6 : 0;

  // Fade out rain and exterior ambience as we enter
  const exteriorOpacity = Math.max(0, 1 - progress * 2.2);
  const interiorOpacity = Math.min(1, progress * 1.5);

  return (
    <motion.div
      className="fixed inset-0 overflow-hidden bg-[#0A131D]"
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 1.6, ease: "easeInOut" }}
      style={{ zIndex: 30, pointerEvents: visible ? "auto" : "none" }}
    >
      <motion.div
        className="absolute inset-0 origin-center"
        style={{
          transformOrigin: `${originX} ${originY}`,
          scale: scale,
          x: `${translateX}%`,
          y: `${translateY}%`,
          rotateY: rotateY,
          rotateX: rotateX,
          transformStyle: "preserve-3d",
          perspective: "1000px",
        }}
        animate={{
          scale: [1, 1.015, 1], // Very slow breathing
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Background Image */}
        <div className="absolute inset-0">
           {/* Fallback color while image loads */}
           <div className="absolute inset-0 bg-[#0A131D]"></div>
           <picture>
             <source media="(max-width: 768px)" srcSet="/images/mobilecourtyard.png" />
             <img 
              src="/images/courtyard.jpg"
              alt="Courtyard"
              className="absolute inset-0 w-full h-full object-cover object-center"
              style={{
                 filter: `brightness(${1 + progress * 0.42 + (libraryHovered ? 0.05 : 0)}) saturate(${1 + progress * 0.22})`
              }}
            />
           </picture>
        </div>

        {/* Cloud shadows */}
        <CloudShadows opacity={exteriorOpacity} />

        {/* Lantern flickering overlays. Positioned for desktop courtyard.jpg; suppress central-right blobs on mobile vertical asset */}
        <LanternGlow x="12%" y="30%" />
        <LanternGlow x="18%" y="42%" />
        {!isMobile && (
          <>
            <LanternGlow x="55%" y="54%" />
            <LanternGlow x="70%" y="54%" />
            <LanternGlow x="84%" y="54%" />
            <LanternGlow x="96%" y="51%" />
          </>
        )}

        {/* Water reflections at the bottom */}
        <WaterReflections opacity={exteriorOpacity} libraryHovered={libraryHovered} />

        {/* Rain layer (moved above image with z-index) */}
        <div className="absolute inset-0 z-20 pointer-events-none" style={{ opacity: exteriorOpacity }}>
          {rainIn && <RainCanvas intensity={0.65} color="rgba(255, 255, 255, 0.2)" />}
        </div>

        {/* Library Interactive Area (Left Arch) */}
        <div 
          className="absolute cursor-none z-40"
          style={{
            left: "5%",
            top: "30%",
            width: "25%",
            height: "60%",
          }}
          onMouseEnter={() => setLibraryHovered(true)}
          onMouseLeave={() => setLibraryHovered(false)}
        />

        {/* Midnight navy fade as we fully enter */}
        <div 
          className="absolute inset-0 bg-[#0A131D] pointer-events-none"
          style={{ opacity: Math.max(0, (progress - 0.8) * 5) }} 
        />
      </motion.div>

      {/* ── Ambient vignette to frame the cinematic view ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 90% 90% at 50% 50%, transparent 30%, rgba(10,19,29,0.75) 100%)`,
          zIndex: 20,
        }}
      />

      {/* ── Subtle Guide Indicator (Fades out quickly on scroll) ── */}
      <div
        style={{
          position: "absolute",
          bottom: "6%",
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 40,
          opacity: Math.max(0, 1 - progress * 4.0),
          transition: "opacity 0.4s ease",
        }}
      >
        <div
          style={{
            fontFamily: "'Cinzel', 'Georgia', serif",
            fontSize: "13.5px",
            letterSpacing: "0.45em",
            color: "#dfba73", // Solid premium gold
            textTransform: "uppercase",
            textAlign: "center",
            fontWeight: 600, // Bolder
            textShadow: "0 4px 18px rgba(0, 0, 0, 0.98), 0 0 8px rgba(0, 0, 0, 0.95)", // High contrast shadow
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          }}
        >
          SCROLL TO IMMERSE IN THE EXPERIENCE
        </div>
      </div>
    </motion.div>
  );
}

// ─── Lantern Flickering Glow ────────────────────────────────────────
function LanternGlow({ x, y }: { x: string; y: string }) {
  return (
    <div
      className="absolute pointer-events-none"
      style={{ left: x, top: y, transform: "translate(-50%, -50%)", mixBlendMode: "screen" }}
    >
      <motion.div
        style={{
          width: "120px",
          height: "120px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,160,40,0.3) 0%, transparent 60%)",
          filter: "blur(10px)",
        }}
        animate={{
          opacity: [0.7, 1, 0.6, 0.9, 0.8],
          scale: [1, 1.05, 0.95, 1.1, 1],
        }}
        transition={{
          duration: 2 + Math.random(),
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}

// ─── Moving Cloud Shadows ───────────────────────────────────────
function CloudShadows({ opacity }: { opacity: number }) {
  return (
    <motion.div 
      className="absolute inset-0 pointer-events-none mix-blend-multiply"
      style={{ opacity: opacity * 0.4 }}
      animate={{
        backgroundPosition: ["0% 0%", "100% 100%"],
      }}
      transition={{
        duration: 120,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      <div 
        className="w-full h-full" 
        style={{
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.005' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")",
          backgroundSize: "cover",
          filter: "contrast(1.2) brightness(0.9)",
        }}
      />
    </motion.div>
  );
}

// ─── Water Ripple Reflections ───────────────────────────────────────
function WaterReflections({ opacity, libraryHovered }: { opacity: number, libraryHovered: boolean }) {
  return (
    <div className="absolute inset-x-0 bottom-0 h-1/3 pointer-events-none mix-blend-screen" style={{ opacity: opacity * 0.6 }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full opacity-30">
        <defs>
           <linearGradient id="puddle-shine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={`rgba(255,180,60,${libraryHovered ? 0.2 : 0.05})`} />
            <stop offset="100%" stopColor="rgba(255,180,60,0)" />
          </linearGradient>
        </defs>
        
        <rect width="100" height="100" fill="url(#puddle-shine)" style={{ transition: "all 1s ease" }}/>
        
        {/* Animated ripples */}
        <circle cx="30" cy="80" r="1" fill="none" stroke="rgba(255,200,100,0.4)" strokeWidth="0.2">
          <animate attributeName="r" from="1" to="15" dur="3s" repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.8" to="0" dur="3s" repeatCount="indefinite" />
        </circle>
        
        <circle cx="70" cy="60" r="1" fill="none" stroke="rgba(255,200,100,0.3)" strokeWidth="0.2">
          <animate attributeName="r" from="1" to="10" dur="4s" begin="1s" repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.6" to="0" dur="4s" begin="1s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  );
}
