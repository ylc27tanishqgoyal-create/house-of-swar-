"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  onLibraryHover: (hovered: boolean) => void;
  libraryHovered: boolean;
}

export function LibraryArch({ onLibraryHover, libraryHovered }: Props) {
  return (
    <motion.div
      className="absolute cursor-none"
      style={{
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "clamp(180px, 22vw, 340px)",
      }}
      onMouseEnter={() => onLibraryHover(true)}
      onMouseLeave={() => onLibraryHover(false)}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.4, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <svg
        viewBox="0 0 200 280"
        className="w-full"
        style={{ display: "block", overflow: "visible" }}
      >
        <defs>
          <linearGradient id="arch-stone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3d3020" />
            <stop offset="50%" stopColor="#2a2015" />
            <stop offset="100%" stopColor="#1a1510" />
          </linearGradient>
          <linearGradient id="arch-inner-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={`rgba(255,180,60,${libraryHovered ? 0.9 : 0.55})`} />
            <stop offset="60%" stopColor={`rgba(220,150,40,${libraryHovered ? 0.7 : 0.4})`} />
            <stop offset="100%" stopColor={`rgba(180,120,30,${libraryHovered ? 0.6 : 0.3})`} />
          </linearGradient>
          <filter id="arch-blur">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <filter id="inner-glow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Warm light glow behind arch (intensifies on hover) */}
        <ellipse
          cx="100" cy="140"
          rx={libraryHovered ? "90" : "70"}
          ry={libraryHovered ? "130" : "110"}
          fill={`rgba(255,180,60,${libraryHovered ? 0.18 : 0.08})`}
          filter="url(#arch-blur)"
          style={{ transition: "all 0.8s ease" }}
        />

        {/* Left pier */}
        <rect x="0" y="100" width="28" height="180"
          fill="url(#arch-stone)"
          stroke="rgba(184,134,11,0.2)" strokeWidth="0.5"
        />
        {/* Right pier */}
        <rect x="172" y="100" width="28" height="180"
          fill="url(#arch-stone)"
          stroke="rgba(184,134,11,0.2)" strokeWidth="0.5"
        />

        {/* Arch opening — warm interior */}
        <path
          d="M 28,100 Q 28,10 100,10 Q 172,10 172,100 L 172,280 L 28,280 Z"
          fill="url(#arch-inner-light)"
          style={{ transition: "fill 0.8s ease" }}
        />

        {/* Outer arch stone surround */}
        <path
          d="M 0,100 Q 0,0 100,0 Q 200,0 200,100 L 200,110 Q 200,10 100,10 Q 0,10 0,110 Z"
          fill="url(#arch-stone)"
          stroke="rgba(184,134,11,0.3)" strokeWidth="0.8"
        />

        {/* Arch moulding decorations */}
        <path
          d="M 10,110 Q 10,15 100,15 Q 190,15 190,110"
          fill="none"
          stroke="rgba(184,134,11,0.15)" strokeWidth="0.6"
        />
        <path
          d="M 18,110 Q 18,22 100,22 Q 182,22 182,110"
          fill="none"
          stroke="rgba(184,134,11,0.1)" strokeWidth="0.4"
        />

        {/* Keystone */}
        <path d="M 88,0 L 100,22 L 112,0 Z"
          fill="rgba(184,134,11,0.2)"
          stroke="rgba(184,134,11,0.4)" strokeWidth="0.8"
        />

        {/* Column capitals */}
        <rect x="0" y="92" width="28" height="10"
          fill="rgba(184,134,11,0.25)"
          stroke="rgba(184,134,11,0.3)" strokeWidth="0.5"
          rx="1"
        />
        <rect x="172" y="92" width="28" height="10"
          fill="rgba(184,134,11,0.25)"
          stroke="rgba(184,134,11,0.3)" strokeWidth="0.5"
          rx="1"
        />

        {/* Steps */}
        <rect x="10" y="272" width="180" height="4" fill="rgba(60,45,25,0.8)" rx="0.5" />
        <rect x="20" y="276" width="160" height="4" fill="rgba(50,38,20,0.7)" rx="0.5" />

        {/* "The Library" inscription above arch */}
        <text
          x="100" y="50"
          textAnchor="middle"
          fill={`rgba(212,160,23,${libraryHovered ? 0.9 : 0.5})`}
          fontSize="7"
          fontFamily="serif"
          letterSpacing="3"
          style={{ transition: "fill 0.6s ease" }}
        >
          THE LIBRARY
        </text>
        <line x1="68" y1="54" x2="132" y2="54"
          stroke={`rgba(212,160,23,${libraryHovered ? 0.4 : 0.15})`}
          strokeWidth="0.4"
          style={{ transition: "stroke 0.6s ease" }}
        />

        {/* Subtle floor reflection shimmer */}
        {libraryHovered && (
          <ellipse
            cx="100" cy="275"
            rx="60" ry="4"
            fill="rgba(255,200,80,0.08)"
          />
        )}
      </svg>

      {/* Hover label */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-none"
        style={{ bottom: "-48px" }}
        animate={{ opacity: libraryHovered ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      >
        <div style={{
          width: "1px", height: "20px",
          background: "linear-gradient(to bottom, var(--brass), transparent)",
          margin: "0 auto"
        }} />
        <span style={{
          fontFamily: "var(--font-inscribe)",
          fontSize: "0.55rem",
          letterSpacing: "0.35em",
          color: "var(--brass)",
          opacity: 0.8,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}>
          Enter the Library
        </span>
      </motion.div>
    </motion.div>
  );
}
