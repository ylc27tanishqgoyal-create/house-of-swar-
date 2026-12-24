"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

interface InteractiveLetterProps {
  style?: React.CSSProperties;
  className?: string;
}

export function InteractiveLetter({ style, className }: InteractiveLetterProps = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle ESC key to close modal view
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  return (
    <>
      <div
        className={className}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "390px",
          margin: "0 auto",
          perspective: "1200px",
          ...style,
        }}
      >
        {/* Letter Container with 3D Flip & Unfold Motion */}
        <motion.div
          layout
          onClick={() => {
            if (!isOpen) setIsOpen(true);
          }}
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "1086 / 1448",
            cursor: isOpen ? "default" : "pointer",
            borderRadius: "2px",
            transformStyle: "preserve-3d",
          }}
          whileHover={{ y: isOpen ? 0 : -4 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          title={isOpen ? undefined : "Click to unseal and read correspondence"}
        >
          {/* Card Physical Shadow */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "2px",
              boxShadow: isOpen
                ? "0 28px 70px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(223, 186, 115, 0.22)"
                : "0 20px 50px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(148, 163, 184, 0.15)",
              transition: "box-shadow 0.4s ease",
            }}
          />

          {/* AnimatePresence for smooth physical state transition */}
          <AnimatePresence mode="wait">
            {!isOpen ? (
              /* ── STATE 1: CLOSED LETTER WITH WAX SEAL (wl1.png) ── */
              <motion.div
                key="closed"
                initial={{ opacity: 0, rotateY: -12, scale: 0.97 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: 12, scale: 0.97 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  position: "absolute",
                  inset: 0,
                  overflow: "hidden",
                  borderRadius: "2px",
                  backgroundColor: "#0D1B2A",
                }}
              >
                <Image
                  src="/images/wl1.png"
                  alt="House of Swar Archival Sealed Letter"
                  fill
                  sizes="(max-width: 768px) 90vw, 390px"
                  style={{
                    objectFit: "cover",
                    objectPosition: "center center",
                  }}
                  priority
                />

                {/* Subtle Interactive Instruction Tag (Inviting Archival Glow) */}
                <motion.div
                  animate={{
                    borderColor: [
                      "rgba(223, 186, 115, 0.3)",
                      "rgba(223, 186, 115, 0.65)",
                      "rgba(223, 186, 115, 0.3)",
                    ],
                    boxShadow: [
                      "0 4px 14px rgba(0, 0, 0, 0.6), 0 0 0 rgba(223, 186, 115, 0)",
                      "0 4px 20px rgba(0, 0, 0, 0.7), 0 0 14px rgba(223, 186, 115, 0.22)",
                      "0 4px 14px rgba(0, 0, 0, 0.6), 0 0 0 rgba(223, 186, 115, 0)",
                    ],
                  }}
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{
                    position: "absolute",
                    bottom: "16px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    backgroundColor: "rgba(10, 19, 29, 0.9)",
                    border: "1px solid rgba(223, 186, 115, 0.35)",
                    padding: "7px 16px",
                    borderRadius: "1px",
                    backdropFilter: "blur(6px)",
                    whiteSpace: "nowrap",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <motion.span
                    animate={{
                      scale: [1, 1.25, 1],
                      opacity: [0.7, 1, 0.7],
                    }}
                    transition={{
                      duration: 3.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{
                      width: "5px",
                      height: "5px",
                      borderRadius: "50%",
                      backgroundColor: "#dfba73",
                      display: "inline-block",
                      boxShadow: "0 0 8px rgba(223, 186, 115, 0.6)",
                    }}
                  />
                  <span
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontStyle: "italic",
                      fontSize: "11px",
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "#F6EFDE",
                      fontWeight: 600,
                    }}
                  >
                    Touch to Unseal
                  </span>
                </motion.div>
              </motion.div>
            ) : (
              /* ── STATE 2: OPENED ARCHIVAL CORRESPONDENCE (sl2.png) ── */
              <motion.div
                key="opened"
                initial={{ opacity: 0, rotateY: 12, scale: 0.97 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: -12, scale: 0.97 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  position: "absolute",
                  inset: 0,
                  overflow: "hidden",
                  borderRadius: "2px",
                  backgroundColor: "#F4ECE0",
                }}
              >
                <Image
                  src="/images/sl2.png"
                  alt="House of Swar Letter - Unfolded"
                  fill
                  sizes="(max-width: 768px) 90vw, 390px"
                  style={{
                    objectFit: "contain",
                    objectPosition: "center center",
                  }}
                  priority
                />

                {/* Open State Control Bar: Centered with elegant buttons */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "12px",
                    left: "12px",
                    right: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    zIndex: 10,
                  }}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsOpen(false);
                    }}
                    style={{
                      flex: 1,
                      backgroundColor: "rgba(10, 19, 29, 0.92)",
                      border: "1px solid rgba(148, 163, 184, 0.3)",
                      color: "#E8DDC8",
                      fontFamily: "'Poppins', sans-serif",
                      fontStyle: "italic",
                      fontSize: "10.5px",
                      letterSpacing: "0.10em",
                      textTransform: "uppercase",
                      padding: "8px 10px",
                      borderRadius: "1px",
                      cursor: "pointer",
                      backdropFilter: "blur(6px)",
                      transition: "border-color 0.2s ease, color 0.2s ease",
                      fontWeight: 600,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#dfba73";
                      e.currentTarget.style.color = "#F6EFDE";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(148, 163, 184, 0.3)";
                      e.currentTarget.style.color = "#E8DDC8";
                    }}
                  >
                    Fold Letter
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsModalOpen(true);
                    }}
                    style={{
                      flex: 1.25,
                      backgroundColor: "rgba(10, 19, 29, 0.94)",
                      border: "1px solid rgba(223, 186, 115, 0.5)",
                      color: "#dfba73",
                      fontFamily: "'Poppins', sans-serif",
                      fontStyle: "italic",
                      fontSize: "10.5px",
                      letterSpacing: "0.10em",
                      textTransform: "uppercase",
                      padding: "8px 10px",
                      borderRadius: "1px",
                      cursor: "pointer",
                      backdropFilter: "blur(6px)",
                      transition: "background-color 0.2s ease, color 0.2s ease",
                      fontWeight: 700,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "rgba(223, 186, 115, 0.2)";
                      e.currentTarget.style.color = "#F6EFDE";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "rgba(10, 19, 29, 0.94)";
                      e.currentTarget.style.color = "#dfba73";
                    }}
                  >
                    View Entire Letter
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Caption below letter */}
        <div
          style={{
            marginTop: "1rem",
            textAlign: "center",
            fontSize: "10.5px",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#94A3B8",
            fontFamily: "'Poppins', sans-serif",
            fontStyle: "italic",
            fontWeight: 500,
          }}
        >
          {isOpen
            ? "From The House of Swar · Tap to fold letter"
            : "Archival Wax Seal · Touch to open correspondence"}
        </div>
      </div>

      {/* ── High-Resolution Lightbox Modal Rendered via Portal Directly into document.body ── */}
      {/* Portaling prevents parent CSS transforms / perspectives from trapping or clipping the modal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                onClick={() => setIsModalOpen(false)}
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  width: "100vw",
                  height: "100vh",
                  zIndex: 99999,
                  backgroundColor: "rgba(10, 19, 29, 0.95)",
                  backdropFilter: "blur(16px)",
                  WebkitBackdropFilter: "blur(16px)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "24px",
                  boxSizing: "border-box",
                  cursor: "zoom-out",
                }}
              >
                {/* Header Control: Close Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsModalOpen(false);
                  }}
                  style={{
                    position: "absolute",
                    top: "24px",
                    right: "28px",
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    border: "1px solid rgba(223, 186, 115, 0.35)",
                    backgroundColor: "rgba(13, 27, 42, 0.85)",
                    color: "#F6EFDE",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    zIndex: 10,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#dfba73";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.35)";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                  aria-label="Close letter view"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <line x1="2" y1="2" x2="12" y2="12" />
                    <line x1="12" y1="2" x2="2" y2="12" />
                  </svg>
                </button>

                {/* Centered High-Res Letter Display */}
                <motion.div
                  initial={{ scale: 0.92, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.92, opacity: 0, y: 16 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: "relative",
                    width: "100%",
                    maxWidth: "min(680px, 90vw)",
                    height: "min(86vh, 920px)",
                    aspectRatio: "1086 / 1448",
                    boxShadow: "0 35px 90px rgba(0, 0, 0, 0.95), 0 0 1px rgba(223, 186, 115, 0.3)",
                    borderRadius: "3px",
                    overflow: "hidden",
                    backgroundColor: "#F4ECE0",
                    cursor: "default",
                  }}
                >
                  <Image
                    src="/images/sl2.png"
                    alt="House of Swar Correspondence Letter"
                    fill
                    sizes="(max-width: 768px) 95vw, 680px"
                    style={{ objectFit: "contain" }}
                    priority
                  />
                </motion.div>

                {/* Return Hint Bar */}
                <div
                  style={{
                    marginTop: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsModalOpen(false);
                    }}
                    style={{
                      background: "rgba(13, 27, 42, 0.8)",
                      border: "1px solid rgba(223, 186, 115, 0.3)",
                      borderRadius: "2px",
                      padding: "6px 18px",
                      color: "#dfba73",
                      fontFamily: "'Poppins', sans-serif",
                      fontStyle: "italic",
                      fontSize: "11px",
                      fontWeight: 600,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#dfba73";
                      e.currentTarget.style.color = "#F6EFDE";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.3)";
                      e.currentTarget.style.color = "#dfba73";
                    }}
                  >
                    Return to Envelope
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

export default InteractiveLetter;
