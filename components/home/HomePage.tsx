"use client";

import React, { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import MusicalCloth from "./MusicalCloth";
import GoldenPavilionRoof from "./GoldenPavilionRoof";
import OpeningTextureBg from "@/components/ui/OpeningTextureBg";

interface HomePageProps {
  onEnterCourtyard?: () => void;
  onNavigateToGallery?: (targetRoom?: "veena" | "sitar") => void;
}

export default function HomePage({
  onEnterCourtyard,
  onNavigateToGallery,
}: HomePageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // ─── 1. NATURAL SCROLL NAVIGATION: DOWN → THE GALLERY (NO BACKWARD SCROLL TO COURTYARD) ───
  useEffect(() => {
    let lastTime = 0;
    let touchStartY = 0;

    const onWheel = (e: WheelEvent) => {
      const now = Date.now();
      if (now - lastTime <= 900) return;

      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 20;
      if (atBottom && e.deltaY > 22 && onNavigateToGallery) {
        lastTime = now;
        onNavigateToGallery();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      const now = Date.now();
      if (now - lastTime <= 900) return;

      const diff = touchStartY - e.touches[0].clientY;
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 20;
      if (atBottom && diff > 35 && onNavigateToGallery) {
        lastTime = now;
        onNavigateToGallery();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [onNavigateToGallery]);

  return (
    <main
      ref={containerRef}
      style={{
        width: "100%",
        minHeight: "100vh",
        backgroundColor: "#020408",
        color: "#E8DDC8",
        position: "relative",
        isolation: "isolate",
        overflowX: "clip",
        fontFamily: "'Poppins', -apple-system, sans-serif",
      }}
    >
      <OpeningTextureBg />
      {/* ══════════════════════════════════════════════════════════════════════
          FOLD 1: THE MUSICAL NOTATION INSTALLATION
          Dedicated full-screen fold, fits the screen, interactive notation
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="musical-cloth-fold"
        className="hos-stack-fold"
        aria-label="Interactive Musical Notation Installation"
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: "clamp(72px, 8.5vh, 92px)",
          paddingBottom: "clamp(0.6rem, 1.8vh, 1.5rem)",
          paddingLeft: "clamp(1.2rem, 3.5vw, 3rem)",
          paddingRight: "clamp(1.2rem, 3.5vw, 3rem)",
          boxSizing: "border-box",
          backgroundColor: "transparent",
          overflow: "hidden",
        }}
      >

        {/* ── Balanced Three-Part Horizontal Composition ── */}
        <div className="hos-swar-triptych">
          {/* ── LEFT: The Language of Indian Classical Music ── */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.0, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="hos-swar-side-col hos-swar-left"
          >
            <span className="hos-swar-eyebrow">
              THE LANGUAGE OF INDIAN CLASSICAL MUSIC
            </span>
            <h2 className="hos-swar-heading">
              It Begins With a Swar.
            </h2>
            <p className="hos-swar-subheading">
              Seven notes. Infinite expressions.
            </p>
            <p className="hos-swar-body">
              Sa, Re, Ga, Ma, Pa, Dha, Ni. The foundational notes of Indian classical music, brought together to create ragas, melodies and traditions passed down through generations.
            </p>
          </motion.div>

          {/* ── CENTRE: The Golden Roof & Hanging Notation Installation ── */}
          <div className="hos-swar-center-col">
            {/* Golden Palace Roof */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              style={{
                width: "100%",
                zIndex: 10,
                position: "relative",
                pointerEvents: "none",
              }}
            >
              <GoldenPavilionRoof maxWidth="100%" />
            </motion.div>

            {/* Suspended Musical Notation Curtain */}
            <div
              style={{
                position: "relative",
                width: "100%",
                maxWidth: "88%",
                marginTop: "clamp(-36px, -4.2vh, -30px)",
                zIndex: 5,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <MusicalCloth
                curtainWidth={520}
                curtainHeight={480}
                columns={24}
                rows={34}
                height="clamp(280px, calc(100dvh - 365px), 460px)"
                soundEnabled={true}
              />
            </div>

            {/* 3. Instruction Line directly beneath notation */}
            <div
              style={{
                position: "relative",
                zIndex: 10,
                marginTop: "clamp(14px, 1.8vh, 22px)",
                textAlign: "center",
                padding: "0 1rem",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span
                  style={{
                    width: "32px",
                    height: "1px",
                    background: "linear-gradient(to right, transparent, rgba(169, 139, 88, 0.4))",
                  }}
                />
                <p
                  style={{
                    fontFamily: "'Poppins', sans-serif",
                    fontStyle: "italic",
                    fontSize: "clamp(9.5px, 0.8vw, 11px)",
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color: "#dfba73",
                    margin: 0,
                    fontWeight: 600,
                  }}
                >
                  TOUCH OR MOVE THROUGH THE NOTATION
                </p>
                <span
                  style={{
                    width: "32px",
                    height: "1px",
                    background: "linear-gradient(to left, transparent, rgba(169, 139, 88, 0.4))",
                  }}
                />
              </div>
            </div>
          </div>

          {/* ── RIGHT: An Experience of Sound ── */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.0, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="hos-swar-side-col hos-swar-right"
          >
            <span className="hos-swar-eyebrow">
              AN EXPERIENCE OF SOUND
            </span>
            <h2 className="hos-swar-heading">
              Explore the Language of Music.
            </h2>
            <p className="hos-swar-body" style={{ marginTop: "0.85rem" }}>
              Move through the notation. Let the notes respond, and experience the beauty of swar.
            </p>
          </motion.div>
        </div>

        {/* ── Triptych Composition & Responsive Refinement Styles ── */}
        <style jsx>{`
          .hos-swar-triptych {
            position: relative;
            z-index: 10;
            width: 100%;
            max-width: 1440px;
            margin: 0 auto;
            display: grid;
            grid-template-columns: minmax(200px, 275px) minmax(460px, 600px) minmax(200px, 275px);
            column-gap: clamp(1.8rem, 3.6vw, 5rem);
            align-items: center;
            justify-content: center;
          }

          .hos-swar-center-col {
            position: relative;
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
          }

          .hos-swar-side-col {
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
          }

          .hos-swar-left {
            text-align: left;
            align-items: flex-start;
            max-width: 275px;
          }

          .hos-swar-right {
            text-align: left;
            align-items: flex-start;
            max-width: 275px;
          }

          .hos-swar-eyebrow {
            font-family: 'Poppins', sans-serif;
            font-style: italic;
            font-size: 10px;
            letter-spacing: 0.22em;
            color: #F6EFDE;
            text-transform: uppercase;
            font-weight: 500;
            margin-bottom: 1rem;
            display: block;
          }

          .hos-swar-heading {
            font-family: 'Tangerine', cursive;
            font-size: clamp(2.45rem, 3.2vw, 3.25rem);
            font-weight: 700;
            line-height: 1.06;
            color: #dfba73;
            margin: 0 0 0.65rem 0;
            text-shadow: 0 4px 24px rgba(0, 0, 0, 0.65), 0 0 35px rgba(223, 186, 115, 0.14);
          }

          .hos-swar-subheading {
            font-family: 'Cormorant Garamond', serif;
            font-style: italic;
            font-size: clamp(1.05rem, 1.25vw, 1.25rem);
            color: #dfba73;
            font-weight: 400;
            line-height: 1.35;
            margin: 0 0 1.1rem 0;
          }

          .hos-swar-body {
            font-family: 'Poppins', sans-serif;
            font-style: italic;
            font-size: clamp(0.82rem, 0.9vw, 0.88rem);
            line-height: 1.85;
            color: rgba(242, 239, 232, 0.76);
            font-weight: 300;
            margin: 0;
          }

          @media (max-width: 1023px) {
            #musical-cloth-fold {
              height: auto !important;
              min-height: 100vh !important;
              position: relative !important;
              overflow-y: visible !important;
            }

            .hos-swar-triptych {
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 2rem;
              padding-top: 1rem;
              padding-bottom: 2.5rem;
            }

            .hos-swar-center-col {
              order: 2;
              max-width: clamp(340px, 86vw, 540px);
            }

            .hos-swar-left {
              order: 1;
              text-align: center;
              align-items: center;
              max-width: 440px;
            }

            .hos-swar-right {
              order: 3;
              text-align: center;
              align-items: center;
              max-width: 440px;
            }

            .hos-swar-heading {
              font-size: clamp(2.3rem, 7vw, 3rem);
            }

            .hos-swar-body {
              font-size: 0.85rem;
              max-width: 380px;
            }
          }
        `}</style>
      </section>
    </main>
  );
}
