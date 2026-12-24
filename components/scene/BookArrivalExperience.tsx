"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface BookArrivalExperienceProps {
  active: boolean;
  onBookOpened?: () => void;
  onBackToCourtyard?: () => void;
}

type TurnState =
  | null
  | {
      fromPage: number;
      toPage: number;
      direction: "forward" | "backward";
    };

const BOOK_PAGES = [
  {
    pageNumber: 1,
    full: "/images/book-page-1.png",
    aspectRatio: 1672 / 941,
    title: "House of Swar - A Lifetime of Love",
  },
  {
    pageNumber: 2,
    full: "/images/book-page-2.png",
    aspectRatio: 1672 / 941,
    title: "Swar - Stories Woven Through Generations",
  },
  {
    pageNumber: 3,
    full: "/images/book-page-3.png",
    aspectRatio: 1672 / 941,
    title: "House of Swar - Timeless Elegance",
  },
  {
    pageNumber: 4,
    full: "/images/book-page-4.png",
    aspectRatio: 1672 / 941,
    title: "House of Swar - An Enduring Archive",
  },
  {
    pageNumber: 5,
    full: "/images/book-page-5.png",
    aspectRatio: 1672 / 941,
    title: "House of Swar - A Lotus-Lit Musical Haven",
  },
];

/**
 * Audio synthesis for authentic leather spine creak and archival paper rustle on cover open
 */
function playBookOpenSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    // 1. Resonant leather spine creak
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(105, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.8);
    oscGain.gain.setValueAtTime(0.2, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);

    // 2. Archival paper rustle noise
    const bufferSize = ctx.sampleRate * 0.9;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1500, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(360, ctx.currentTime + 0.9);
    filter.Q.setValueAtTime(2.0, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, ctx.currentTime);
    noiseGain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.1);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + 0.95);
  } catch {
    // AudioContext unavailable
  }
}

/**
 * Audio synthesis for crisp interior luxury art paper page-turn glide
 */
function playPageTurnSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const bufferSize = ctx.sampleRate * 0.8;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.75);
    filter.Q.setValueAtTime(2.2, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, ctx.currentTime);
    noiseGain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.08);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.75);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + 0.8);
  } catch {
    // AudioContext unavailable
  }
}

export function BookArrivalExperience({
  active,
  onBookOpened,
  onBackToCourtyard,
}: BookArrivalExperienceProps) {
  // Overall book phases
  const [phase, setPhase] = useState<"video_arriving" | "ready_to_open" | "book_opened">(
    "video_arriving"
  );
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [turnState, setTurnState] = useState<TurnState>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Preload book cover and all 5 spreads before page turns begin
  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const sources = ["/images/book-cover.png", ...BOOK_PAGES.map((p) => p.full)];
    sources.forEach((src) => {
      const img = new window.Image();
      img.src = src;
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    });
  }, [active]);

  // Reset or start playback on activation
  useEffect(() => {
    if (!active) {
      setPhase("video_arriving");
      setCurrentPage(1);
      setTurnState(null);
      return;
    }

    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Video autoplay handling
        });
      }
    }
  }, [active]);

  // Real-time 2D Canvas keying for bluebook.mp4: removes black background & Gemini watermark while preserving dark navy/gold book details
  useEffect(() => {
    if (!active || phase === "book_opened") return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let animId: number;

    const render = () => {
      if (video.readyState >= 2) {
        const w = video.videoWidth || 1280;
        const h = video.videoHeight || 720;

        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }

        ctx.drawImage(video, 0, 0, w, h);

        try {
          const frame = ctx.getImageData(0, 0, w, h);
          const data = frame.data;

          // Bottom-right Gemini watermark exclusion box (book never enters this area)
          const wmX = Math.floor(w * 0.87);
          const wmY = Math.floor(h * 0.78);

          for (let y = 0; y < h; y++) {
            const rowOffset = y * w * 4;
            const inWmY = y >= wmY;
            for (let x = 0; x < w; x++) {
              const i = rowOffset + x * 4;

              // Seamlessly remove the Gemini sparkle watermark in bottom-right corner
              if (inWmY && x >= wmX) {
                data[i + 3] = 0;
                continue;
              }

              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];

              const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
              const blueLead = b - r;

              // Preserve dark navy leather details (blueLead > 6) and gold highlights
              if (maxC <= 10 && blueLead <= 5) {
                data[i + 3] = 0;
              } else if (maxC < 26 && blueLead <= 8) {
                const alpha = (maxC - 10) / (26 - 10);
                data[i + 3] = Math.round(data[i + 3] * (alpha * alpha));
              }
            }
          }

          ctx.putImageData(frame, 0, 0);
        } catch {
          // Cross-origin fallback
        }

        const duration = video.duration || 8.0;
        const freezeTimestamp = Math.max(0, duration - 0.15);

        if (video.currentTime >= freezeTimestamp && phase === "video_arriving") {
          video.pause();
          setPhase("ready_to_open");
          return;
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [active, phase]);

  // Tap to open cover -> Page 1
  const handleTapOpen = useCallback(() => {
    if (phase !== "ready_to_open") return;
    playBookOpenSound();
    setPhase("book_opened");
  }, [phase]);

  // Turn to Next Page (P -> P + 1) — restrained 3D flip around central spine
  const handleNextPage = useCallback(() => {
    if (turnState !== null) return;
    if (currentPage >= BOOK_PAGES.length) return;
    playPageTurnSound();
    const nextPage = currentPage + 1;
    setTurnState({
      fromPage: currentPage,
      toPage: nextPage,
      direction: "forward",
    });
    setTimeout(() => {
      setCurrentPage(nextPage);
      setTurnState(null);
    }, 900);
  }, [currentPage, turnState]);

  // Turn to Previous Page (P -> P - 1) — restrained 3D flip around central spine
  const handlePrevPage = useCallback(() => {
    if (turnState !== null) return;
    if (currentPage <= 1) return;
    playPageTurnSound();
    const prevPage = currentPage - 1;
    setTurnState({
      fromPage: currentPage,
      toPage: prevPage,
      direction: "backward",
    });
    setTimeout(() => {
      setCurrentPage(prevPage);
      setTurnState(null);
    }, 900);
  }, [currentPage, turnState]);

  // Continuous wheel, touch & keyboard handling
  useEffect(() => {
    if (!active || phase !== "book_opened") return;

    let touchStartY = 0;
    let touchStartX = 0;
    let wheelCooldown = false;

    const onWheel = (e: WheelEvent) => {
      if (wheelCooldown || turnState !== null) return;

      if (e.deltaY > 20 || e.deltaX > 20) {
        wheelCooldown = true;
        setTimeout(() => {
          wheelCooldown = false;
        }, 800);

        if (currentPage < BOOK_PAGES.length) {
          handleNextPage();
        } else if (currentPage === BOOK_PAGES.length && onBookOpened) {
          onBookOpened();
        }
      } else if (e.deltaY < -20 || e.deltaX < -20) {
        wheelCooldown = true;
        setTimeout(() => {
          wheelCooldown = false;
        }, 800);

        if (currentPage > 1) {
          handlePrevPage();
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (wheelCooldown || turnState !== null) return;

      const diffY = touchStartY - e.touches[0].clientY;
      const diffX = touchStartX - e.touches[0].clientX;

      if (diffY > 30 || diffX > 35) {
        wheelCooldown = true;
        setTimeout(() => {
          wheelCooldown = false;
        }, 800);

        if (currentPage < BOOK_PAGES.length) {
          handleNextPage();
        } else if (currentPage === BOOK_PAGES.length && onBookOpened) {
          onBookOpened();
        }
      } else if (diffY < -30 || diffX < -35) {
        wheelCooldown = true;
        setTimeout(() => {
          wheelCooldown = false;
        }, 800);

        if (currentPage > 1) {
          handlePrevPage();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (turnState !== null) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        if (currentPage < BOOK_PAGES.length) {
          handleNextPage();
        } else if (onBookOpened) {
          onBookOpened();
        }
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        if (currentPage > 1) {
          handlePrevPage();
        }
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [
    active,
    phase,
    currentPage,
    turnState,
    handleNextPage,
    handlePrevPage,
    onBookOpened,
  ]);

  if (!active) return null;

  // Fixed 1672:941 landscape proportions matching all 5 original spreads edge-to-edge
  // Opening book arrival scaled down slightly further for balanced framing on desktop and mobile
  const arrivalVideoWidth = "min(82vw, calc(49vh * (16 / 9)), 680px)";
  const openSpreadWidth = "min(94vw, calc(56vh * (1672 / 941)), 920px)";

  const isBookOpen = phase === "book_opened";
  const activePageData = BOOK_PAGES[currentPage - 1];

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center pointer-events-none"
      style={{
        backgroundColor: "transparent",
      }}
    >
      {/* Hidden Source Video (Muted, H.264 source with black background keyed out in canvas) */}
      <video
        ref={videoRef}
        src="/video/bluebook.mp4"
        playsInline
        muted
        preload="auto"
        style={{ display: "none" }}
      />

      {/* Atmospheric Soft Vignette across Courtyard perimeter */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(10, 19, 29, 0.12) 0%, rgba(7, 13, 20, 0.5) 100%)",
          zIndex: 1,
          pointerEvents: "none",
        }}
      />

      {/* Center Stage: Floating Independent Luxury Book */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "auto",
        }}
      >
        {/* 1. Transparent Canvas Video (Arrival & Ready to Open) */}
        {!isBookOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{
              position: "relative",
              width: arrivalVideoWidth,
              aspectRatio: "16 / 9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: phase === "ready_to_open" ? "pointer" : "default",
            }}
            onClick={phase === "ready_to_open" ? handleTapOpen : undefined}
          >
            <canvas
              ref={canvasRef}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                filter:
                  phase === "ready_to_open"
                    ? "drop-shadow(0 25px 40px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 25px rgba(223, 186, 115, 0.2))"
                    : "drop-shadow(0 15px 30px rgba(0, 0, 0, 0.7))",
                transition: "filter 0.6s ease",
              }}
            />
          </motion.div>
        )}

        {/* 2. Fixed 3:2 Master Landscape Book with Restrained 3D Page-Flip Inside Frame */}
        {isBookOpen && (
          <div
            style={{
              position: "relative",
              width: openSpreadWidth,
              aspectRatio: "1672 / 941",
              perspective: "1800px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              cursor: turnState === null ? "pointer" : "default",
              overflow: "hidden",
              borderRadius: "4px",
              boxShadow:
                "0 32px 65px rgba(0, 0, 0, 0.92), 0 0 35px rgba(223, 186, 115, 0.14)",
            }}
            onClick={(e) => {
              if (turnState !== null) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              if (clickX > rect.width * 0.5) {
                if (currentPage < BOOK_PAGES.length) {
                  handleNextPage();
                } else if (onBookOpened) {
                  onBookOpened();
                }
              } else {
                if (currentPage > 1) {
                  handlePrevPage();
                }
              }
            }}
            title={
              currentPage < BOOK_PAGES.length
                ? "Click right side or scroll to turn page"
                : "Click to enter House of Swar or Return to Courtyard"
            }
          >
            {/* Resting State: Single Complete Spread */}
            {turnState === null ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={activePageData.full}
                alt={`House of Swar - Page ${currentPage}: ${activePageData.title}`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center center",
                  display: "block",
                  userSelect: "none",
                }}
                draggable={false}
              />
            ) : (
              <>
                {/* Left Base Half (revealed underneath during backward flip) */}
                <div
                  style={{
                    width: "50%",
                    height: "100%",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      turnState.direction === "backward"
                        ? BOOK_PAGES[turnState.toPage - 1].full
                        : BOOK_PAGES[turnState.fromPage - 1].full
                    }
                    alt={`House of Swar - Page ${currentPage} Left`}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "200%",
                      maxWidth: "none",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center center",
                      display: "block",
                      userSelect: "none",
                    }}
                    draggable={false}
                  />
                </div>

                {/* Right Base Half (revealed underneath during forward flip) */}
                <div
                  style={{
                    width: "50%",
                    height: "100%",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      turnState.direction === "forward"
                        ? BOOK_PAGES[turnState.toPage - 1].full
                        : BOOK_PAGES[turnState.fromPage - 1].full
                    }
                    alt={`House of Swar - Page ${currentPage} Right`}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: "-100%",
                      width: "200%",
                      maxWidth: "none",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "center center",
                      display: "block",
                      userSelect: "none",
                    }}
                    draggable={false}
                  />
                </div>

                {/* 3D Turning Page Leaf Around Central Spine */}
                <motion.div
                  key={`flip-${turnState.direction}-${turnState.fromPage}-${turnState.toPage}`}
                  initial={{ rotateY: turnState.direction === "forward" ? 0 : -180 }}
                  animate={{ rotateY: turnState.direction === "forward" ? -180 : 0 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: "50%",
                    width: "50%",
                    transformOrigin: "left center",
                    transformStyle: "preserve-3d",
                    zIndex: 15,
                    pointerEvents: "none",
                    boxShadow: "-10px 0 32px rgba(0, 0, 0, 0.65)",
                  }}
                >
                  {/* Front Face (0deg side): Right half of outgoing (fwd) or incoming (bwd) */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      overflow: "hidden",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        turnState.direction === "forward"
                          ? BOOK_PAGES[turnState.fromPage - 1].full
                          : BOOK_PAGES[turnState.toPage - 1].full
                      }
                      alt="Turning Page Front"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: "-100%",
                        width: "200%",
                        maxWidth: "none",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "center center",
                        display: "block",
                      }}
                    />
                  </div>

                  {/* Back Face (-180deg side): Left half of incoming (fwd) or outgoing (bwd) */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      transform: "rotateY(180deg)",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      overflow: "hidden",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        turnState.direction === "forward"
                          ? BOOK_PAGES[turnState.toPage - 1].full
                          : BOOK_PAGES[turnState.fromPage - 1].full
                      }
                      alt="Turning Page Back"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "200%",
                        maxWidth: "none",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "center center",
                        display: "block",
                      }}
                    />
                  </div>
                </motion.div>
              </>
            )}

            {/* Subtle Realistic Central Book Fold / Gutter */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: "50%",
                transform: "translateX(-50%)",
                width: "clamp(26px, 3.6vw, 48px)",
                background:
                  "linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.12) 28%, rgba(0, 0, 0, 0.34) 46%, rgba(0, 0, 0, 0.44) 50%, rgba(0, 0, 0, 0.32) 54%, rgba(255, 248, 232, 0.05) 62%, rgba(0, 0, 0, 0.08) 76%, transparent 100%)",
                zIndex: 20,
                pointerEvents: "none",
              }}
            />
          </div>
        )}

        {/* 3. TAP TO OPEN BOOK Instruction (Centered below closed book) */}
        <AnimatePresence>
          {phase === "ready_to_open" && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              style={{
                marginTop: "clamp(20px, 3vh, 32px)",
                display: "inline-flex",
                alignItems: "center",
                gap: "20px",
                cursor: "pointer",
                padding: "8px 16px",
                zIndex: 20,
              }}
              onClick={handleTapOpen}
            >
              <span
                style={{
                  width: "clamp(24px, 4vw, 40px)",
                  height: "1px",
                  background: "linear-gradient(to right, transparent, rgba(223, 186, 115, 0.65))",
                }}
              />
              <p
                className="hos-tap-instruction"
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontWeight: 600,
                  fontSize: "clamp(11px, 0.85vw, 12.5px)",
                  letterSpacing: "0.22em",
                  color: "#dfba73",
                  textTransform: "uppercase",
                  margin: 0,
                  userSelect: "none",
                }}
              >
                TAP TO OPEN BOOK
              </p>
              <span
                style={{
                  width: "clamp(24px, 4vw, 40px)",
                  height: "1px",
                  background: "linear-gradient(to left, transparent, rgba(223, 186, 115, 0.65))",
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 4. OPEN BOOK CONTROLS (Pages 1 to 5) */}
        {isBookOpen && (
          <div
            style={{
              marginTop: "clamp(20px, 3vh, 32px)",
              display: "inline-flex",
              alignItems: "center",
              gap: "14px",
              zIndex: 20,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {/* Previous Page Button (shown on pages 2, 3, 4, 5) */}
            {currentPage > 1 && (
              <button
                type="button"
                disabled={turnState !== null}
                onClick={handlePrevPage}
                style={{
                  background: "none",
                  border: "1px solid rgba(223, 186, 115, 0.25)",
                  color: "#c6a46a",
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontWeight: 500,
                  fontSize: "clamp(10px, 0.75vw, 11.5px)",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  padding: "10px 18px",
                  cursor: turnState !== null ? "default" : "pointer",
                  borderRadius: "2px",
                  transition:
                    "background 0.25s ease, border-color 0.25s ease, color 0.25s ease",
                }}
                onMouseEnter={(e) => {
                  if (turnState !== null) return;
                  e.currentTarget.style.background = "rgba(223, 186, 115, 0.1)";
                  e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.6)";
                  e.currentTarget.style.color = "#dfba73";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "none";
                  e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.25)";
                  e.currentTarget.style.color = "#c6a46a";
                }}
              >
                ← Previous Page
              </button>
            )}

            {/* Turn Page Button (shown on pages 1, 2, 3, 4) */}
            {currentPage < BOOK_PAGES.length && (
              <button
                type="button"
                disabled={turnState !== null}
                onClick={handleNextPage}
                style={{
                  background: "rgba(223, 186, 115, 0.12)",
                  border: "1px solid rgba(223, 186, 115, 0.45)",
                  color: "#dfba73",
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontWeight: 600,
                  fontSize: "clamp(10.5px, 0.8vw, 12px)",
                  letterSpacing: "0.20em",
                  textTransform: "uppercase",
                  padding: "10px 24px",
                  cursor: turnState !== null ? "default" : "pointer",
                  borderRadius: "2px",
                  transition: "background 0.25s ease, border-color 0.25s ease",
                }}
                onMouseEnter={(e) => {
                  if (turnState !== null) return;
                  e.currentTarget.style.background = "rgba(223, 186, 115, 0.25)";
                  e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.8)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(223, 186, 115, 0.12)";
                  e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.45)";
                }}
              >
                Turn Page →
              </button>
            )}

              {/* Final Spread Closing Actions (Page 5): Return to Courtyard & Enter House of Swar */}
              {currentPage === BOOK_PAGES.length && (
                <>
                  {onBackToCourtyard && (
                    <button
                      type="button"
                      onClick={onBackToCourtyard}
                      style={{
                        background: "rgba(223, 186, 115, 0.14)",
                        border: "1px solid rgba(223, 186, 115, 0.5)",
                        color: "#dfba73",
                        fontFamily: "'Poppins', sans-serif",
                        fontStyle: "italic",
                        fontWeight: 600,
                        fontSize: "clamp(10.5px, 0.8vw, 12px)",
                        letterSpacing: "0.20em",
                        textTransform: "uppercase",
                        padding: "10px 24px",
                        cursor: "pointer",
                        borderRadius: "2px",
                        transition: "background 0.25s ease, border-color 0.25s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(223, 186, 115, 0.28)";
                        e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.9)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(223, 186, 115, 0.14)";
                        e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.5)";
                      }}
                    >
                      Return to Courtyard
                    </button>
                  )}

                  {onBookOpened && (
                    <button
                      type="button"
                      onClick={onBookOpened}
                      style={{
                        background: "none",
                        border: "1px solid rgba(223, 186, 115, 0.25)",
                        color: "#c6a46a",
                        fontFamily: "'Poppins', sans-serif",
                        fontStyle: "italic",
                        fontWeight: 500,
                        fontSize: "clamp(10px, 0.75vw, 11.5px)",
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        padding: "10px 20px",
                        cursor: "pointer",
                        borderRadius: "2px",
                        transition:
                          "background 0.25s ease, border-color 0.25s ease, color 0.25s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(223, 186, 115, 0.1)";
                        e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.6)";
                        e.currentTarget.style.color = "#dfba73";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "none";
                        e.currentTarget.style.borderColor = "rgba(223, 186, 115, 0.25)";
                        e.currentTarget.style.color = "#c6a46a";
                      }}
                    >
                      Enter House of Swar →
                    </button>
                  )}
                </>
              )}

              {/* Return to Courtyard quiet link (available on pages 1 to 4) */}
              {currentPage < BOOK_PAGES.length && onBackToCourtyard && (
                <button
                  type="button"
                  onClick={onBackToCourtyard}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#94a3b8",
                    fontFamily: "'Poppins', sans-serif",
                    fontStyle: "italic",
                    fontSize: "11px",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    padding: "8px 12px",
                    cursor: "pointer",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#94a3b8")}
                >
                  Return to Courtyard
                </button>
              )}
            </div>
          )}
      </div>

      <style jsx>{`
        .hos-tap-instruction {
          animation: tapBreathe 2.8s ease-in-out infinite;
        }
        @keyframes tapBreathe {
          0%,
          100% {
            opacity: 0.7;
            text-shadow: 0 0 10px rgba(223, 186, 115, 0.25);
          }
          50% {
            opacity: 1;
            text-shadow: 0 0 18px rgba(223, 186, 115, 0.7);
          }
        }
      `}</style>
    </div>
  );
}
