"use client"

import React, { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Footer from "../ui/Footer"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

interface JourneyOfSitarArchiveProps {
  onReserve?: () => void
  onBack?: () => void
}

interface ManuscriptPage {
  id: string
  title: string
  label: string
  image: string
  aspectRatio: number
  description: string
}

// Actual manuscript pages from "Book landscape Margi 4 - updated.pdf" and "cover new.pdf"
const MANUSCRIPT_PAGES: ManuscriptPage[] = [
  {
    id: "cover",
    title: "Archival Folio Cover",
    label: "Folio Cover",
    image: "/images/sitar/book-cover-fold.jpg",
    aspectRatio: 2301 / 1761,
    description: "The Journey of Sitar archival manuscript cover, hand-bound in textured archival cloth.",
  },
  {
    id: "tradition",
    title: "Sitar - A Living Tradition",
    label: "Page 01 · Living Tradition",
    image: "/images/sitar/manuscript_p1.jpg",
    aspectRatio: 2088 / 1440,
    description: "Opening folio introducing the living transmission of the sitar tradition across generations.",
  },
  {
    id: "origins",
    title: "Origin of the Sitar - Roots and Encounters",
    label: "Page 02 · Roots & Encounters",
    image: "/images/sitar/manuscript_p2.jpg",
    aspectRatio: 2088 / 1440,
    description: "Documented history of medieval stringed antecedents, court encounters, and regional adaptations.",
  },
  {
    id: "history",
    title: "Early Stringed Traditions & Lineages",
    label: "Page 03 · Historical Depictions",
    image: "/images/sitar/manuscript_p3.jpg",
    aspectRatio: 2088 / 1440,
    description: "Historical iconography of early vina, rabab, and tambura traditions informing sitar morphology.",
  },
]

export default function JourneyOfSitarArchive({
  onReserve,
  onBack,
}: JourneyOfSitarArchiveProps) {
  const [activePageIndex, setActivePageIndex] = useState(0)
  const [activeMapTab, setActiveMapTab] = useState<"book" | "map">("book")
  const [modalImage, setModalImage] = useState<{ src: string; alt: string } | null>(null)
  const carouselRef = useRef<HTMLDivElement>(null)
  const cardsContainerRef = useRef<HTMLDivElement>(null)

  // ─── GSAP ScrollTrigger Pinned Upward Stacking Cards Animation ───
  useEffect(() => {
    if (typeof window === "undefined") return

    const container = cardsContainerRef.current
    if (!container) return

    // Find nearest scroll container (LibraryRoom's [data-scrollable="true"] or window)
    const scroller = container.closest("[data-scrollable='true']") || window

    const mm = gsap.matchMedia()

    mm.add("(min-width: 769px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".sitar-stack-card", container)

      cards.forEach((card, index) => {
        if (index === cards.length - 1) return // Final card stays at natural scale

        const nextCard = cards[index + 1]

        gsap.to(card, {
          scale: 0.94,
          opacity: 0.72,
          transformOrigin: "center top",
          ease: "none",
          scrollTrigger: {
            trigger: nextCard,
            scroller: scroller,
            start: "top 85%",
            end: "top 110px",
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
      })
    })

    mm.add("(max-width: 768px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".sitar-stack-card", container)
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0.9, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              scroller: scroller,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        )
      })
    })

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 300)

    return () => {
      clearTimeout(refreshTimer)
      mm.revert()
    }
  }, [])

  // Refresh ScrollTrigger when internal tab or carousel page changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      ScrollTrigger.refresh()
    }
  }, [activeMapTab, activePageIndex])

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalImage(null)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // Sync active page index on manual horizontal scroll
  const handleCarouselScroll = () => {
    if (!carouselRef.current) return
    const container = carouselRef.current
    const scrollLeft = container.scrollLeft
    const width = container.clientWidth
    const index = Math.round(scrollLeft / width)
    if (index >= 0 && index < MANUSCRIPT_PAGES.length && index !== activePageIndex) {
      setActivePageIndex(index)
    }
  }

  const scrollToPage = (index: number) => {
    if (!carouselRef.current) return
    const container = carouselRef.current
    const target = container.children[index] as HTMLElement
    if (target) {
      target.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
      setActivePageIndex(index)
    }
  }

  return (
    <article
      style={{
        width: "100%",
        minHeight: "100vh",
        backgroundColor: "#0A131D",
        color: "#E8DDC8",
        position: "relative",
        overflowX: "clip",
        fontFamily: "'Poppins', -apple-system, sans-serif",
      }}
    >


      {/* ── Layer 1: Ambient Museum Lighting Atmosphere ── */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          background: `
            radial-gradient(ellipse 75% 55% at 50% 12%, rgba(184, 145, 90, 0.08) 0%, rgba(10, 19, 29, 0.4) 60%, transparent 100%),
            radial-gradient(ellipse 80% 50% at 50% 55%, rgba(184, 145, 90, 0.04) 0%, transparent 75%),
            radial-gradient(ellipse 65% 45% at 50% 90%, rgba(169, 139, 88, 0.07) 0%, transparent 70%),
            linear-gradient(180deg, #0A131D 0%, #0D1B2A 35%, #0B1724 70%, #071018 100%)
          `,
        }}
      />

      {/* ── Layer 2: Tactile Archival Linen / Hand-Paper Grain Texture (Unified Global Background) ── */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          opacity: 0.038,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "180px 180px",
          mixBlendMode: "overlay",
        }}
      />

      {/* ── Top Header Spacer: Navigation Breadcrumb ── */}
      <header
        style={{
          paddingTop: "100px",
          paddingBottom: "20px",
          paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
          paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          position: "relative",
          zIndex: 10,
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
            paddingBottom: "1.2rem",
            borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
          }}
        >
          {onBack && (
            <button
              onClick={onBack}
              style={{
                background: "transparent",
                border: "none",
                color: "#94a3b8",
                fontSize: "11px",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 0",
                cursor: "pointer",
                transition: "color 0.25s ease, transform 0.25s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#dfba73"
                e.currentTarget.style.transform = "translateX(-3px)"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#94a3b8"
                e.currentTarget.style.transform = "translateX(0)"
              }}
            >
              <span>←</span>
              <span>Return to Gallery Corridor</span>
            </button>
          )}

          <div
            style={{
              fontSize: "11px",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#94a3b8",
            }}
          >
            Archive No. 001 · Founding Edition I
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════════════
          GSAP STACKING CARDS SEQUENCE: JOURNEY OF SITAR STORYTELLING
          ══════════════════════════════════════════════════════════════════════ */}
      <div
        ref={cardsContainerRef}
        style={{
          position: "relative",
          zIndex: 10,
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "0 clamp(1rem, 3.5vw, 3rem) clamp(3rem, 5vw, 4rem)",
        }}
      >
        {/* ── CARD 1: THE ARCHIVE COVER (HERO WITH EXHIBITION PHOTOGRAPHY) ── */}
        <section
          className="sitar-stack-card"
          style={{
            position: "sticky",
            top: "clamp(84px, 10vh, 96px)",
            zIndex: 1,
            backgroundColor: "#0A131D",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "4px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), 0 0 1px rgba(223, 186, 115, 0.12)",
            marginBottom: "clamp(48px, 10vh, 96px)",
            padding: "clamp(2rem, 4vw, 3.5rem)",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              maxWidth: "1320px",
              width: "100%",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "clamp(2.5rem, 5vw, 5rem)",
              alignItems: "center",
            }}
          >
            {/* Left Column: Title & Historical Context */}
            <div>
              <div
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.26em",
                  textTransform: "uppercase",
                  color: "#94A3B8",
                  marginBottom: "1rem",
                  fontWeight: 600,
                }}
              >
                ARCHIVE NO. 001
              </div>

              <h1
                style={{
                  fontFamily: "'Tangerine', cursive",
                  fontWeight: 700,
                  fontSize: "clamp(3.8rem, 7vw, 6rem)",
                  lineHeight: 1.05,
                  color: "#F6EFDE",
                  letterSpacing: "0.01em",
                  margin: 0,
                  textShadow: "0 2px 20px rgba(0, 0, 0, 0.7), 0 0 35px rgba(223, 186, 115, 0.12)",
                }}
              >
                The Journey of Sitar
              </h1>

              <div
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontSize: "clamp(0.85rem, 1.1vw, 1rem)",
                  letterSpacing: "0.14em",
                  color: "#dfba73",
                  marginTop: "1.2rem",
                  textTransform: "uppercase",
                }}
              >
                Delhi · Maihar · Etawah · The World
              </div>

              <p
                style={{
                  marginTop: "1.4rem",
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontSize: "clamp(0.96rem, 1.15vw, 1.1rem)",
                  lineHeight: 1.85,
                  color: "#E8DDC8",
                  maxWidth: "48ch",
                  fontWeight: 300,
                }}
              >
                A documented cultural work tracing five centuries of the sitar&apos;s lineage
                across the Indian subcontinent. Presented in two archival formats.
              </p>

              {/* Archival metadata strip */}
              <div
                style={{
                  marginTop: "2rem",
                  paddingTop: "1.5rem",
                  borderTop: "1px solid rgba(148, 163, 184, 0.16)",
                  display: "flex",
                  gap: "2.5rem",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "10px",
                      letterSpacing: "0.2em",
                      color: "#94A3B8",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                      fontWeight: 600,
                    }}
                  >
                    Dimensions
                  </div>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontStyle: "italic", fontSize: "1rem", color: "#F6EFDE" }}>24 × 18 inches</div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "10px",
                      letterSpacing: "0.2em",
                      color: "#94A3B8",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                      fontWeight: 600,
                    }}
                  >
                    Edition Limit
                  </div>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontStyle: "italic", fontSize: "1rem", color: "#F6EFDE" }}>5 pieces</div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "10px",
                      letterSpacing: "0.2em",
                      color: "#94A3B8",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                      fontWeight: 600,
                    }}
                  >
                    Medium
                  </div>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontStyle: "italic", fontSize: "1rem", color: "#F6EFDE" }}>Archival Map + Manuscript</div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Exhibition Display */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                onClick={() =>
                  setModalImage({
                    src: "/images/sitar/sitar-exhibition.png",
                    alt: "The Journey of Sitar - Museum Exhibition Case",
                  })
                }
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: "600px",
                  aspectRatio: "16 / 9",
                  borderRadius: "2px",
                  border: "1px solid rgba(169, 139, 88, 0.25)",
                  boxShadow: "0 24px 60px rgba(0, 0, 0, 0.75)",
                  overflow: "hidden",
                  cursor: "zoom-in",
                  backgroundColor: "#111E2B",
                  transition: "transform 0.4s ease, box-shadow 0.4s ease, border-color 0.4s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)"
                  e.currentTarget.style.boxShadow = "0 30px 80px rgba(0, 0, 0, 0.9)"
                  e.currentTarget.style.borderColor = "rgba(169, 139, 88, 0.45)"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = "0 24px 60px rgba(0, 0, 0, 0.75)"
                  e.currentTarget.style.borderColor = "rgba(169, 139, 88, 0.25)"
                }}
                title="Click to inspect museum exhibition display in high resolution"
              >
                <Image
                  src="/images/sitar/sitar-exhibition.png"
                  alt="The Journey of Sitar - Museum Exhibition Case"
                  fill
                  sizes="(max-width: 768px) 100vw, 600px"
                  priority
                  style={{
                    objectFit: "cover",
                    objectPosition: "center center",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: "12px",
                    right: "12px",
                    fontSize: "10px",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "#E8DDC8",
                    backgroundColor: "rgba(13, 27, 42, 0.8)",
                    padding: "4px 10px",
                    border: "1px solid rgba(169, 139, 88, 0.25)",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  Exhibition Display
                </div>
              </div>
              <div
                style={{
                  marginTop: "0.8rem",
                  fontSize: "10px",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#ADB4BC",
                  textAlign: "center",
                }}
              >
                The Journey of Sitar · Archival Map Exhibition · House of Swar
              </div>
            </div>
          </div>
        </section>

        {/* ── CARD 2: THE ARCHIVAL MAP ── */}
        <section
          className="sitar-stack-card"
          style={{
            position: "sticky",
            top: "clamp(84px, 10vh, 96px)",
            zIndex: 2,
            backgroundColor: "#0A131D",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "4px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), 0 0 1px rgba(223, 186, 115, 0.12)",
            marginBottom: "clamp(48px, 10vh, 96px)",
            padding: "clamp(2rem, 4vw, 3.5rem)",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              maxWidth: "1320px",
              width: "100%",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "clamp(2.5rem, 5vw, 5rem)",
              alignItems: "center",
            }}
          >
            {/* Left Column: Editorial & Storytelling */}
            <div>
              <div
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.26em",
                  textTransform: "uppercase",
                  color: "#94A3B8",
                  marginBottom: "1rem",
                  fontWeight: 600,
                }}
              >
                The Archival Map
              </div>

              <h2
                style={{
                  fontFamily: "'Tangerine', cursive",
                  fontWeight: 700,
                  fontSize: "clamp(3.4rem, 6vw, 4.8rem)",
                  lineHeight: 1.05,
                  color: "#F6EFDE",
                  margin: 0,
                  textShadow: "0 2px 18px rgba(0, 0, 0, 0.6)",
                }}
              >
                Cartography of a five-century transmission.
              </h2>

              <p
                style={{
                  marginTop: "1.2rem",
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontSize: "clamp(0.94rem, 1.1vw, 1.05rem)",
                  lineHeight: 1.85,
                  color: "#E8DDC8",
                  fontWeight: 300,
                  maxWidth: "48ch",
                }}
              >
                At the centre of this work is an archival map that visually traces how the sitar traveled,
                adapted, and took root across key cultural centres - from Mughal courts to regional gharanas,
                and ultimately to the world stage.
              </p>

              {/* View Switcher Controls */}
              <div
                style={{
                  marginTop: "1.8rem",
                  display: "flex",
                  gap: "1rem",
                  alignItems: "center",
                }}
              >
                <button
                  onClick={() => setActiveMapTab("book")}
                  style={{
                    backgroundColor: activeMapTab === "book" ? "rgba(223, 186, 115, 0.15)" : "transparent",
                    border: `1px solid ${activeMapTab === "book" ? "#dfba73" : "rgba(148, 163, 184, 0.25)"}`,
                    color: activeMapTab === "book" ? "#F6EFDE" : "#94A3B8",
                    padding: "8px 18px",
                    borderRadius: "2px",
                    fontSize: "11px",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    fontFamily: "'Cinzel', serif",
                    cursor: "pointer",
                    transition: "all 0.25s ease",
                  }}
                >
                  Physical Book
                </button>
                <button
                  onClick={() => setActiveMapTab("map")}
                  style={{
                    backgroundColor: activeMapTab === "map" ? "rgba(223, 186, 115, 0.15)" : "transparent",
                    border: `1px solid ${activeMapTab === "map" ? "#dfba73" : "rgba(148, 163, 184, 0.25)"}`,
                    color: activeMapTab === "map" ? "#F6EFDE" : "#94A3B8",
                    padding: "8px 18px",
                    borderRadius: "2px",
                    fontSize: "11px",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    fontFamily: "'Cinzel', serif",
                    cursor: "pointer",
                    transition: "all 0.25s ease",
                  }}
                >
                  Archival Map
                </button>
              </div>
            </div>

            {/* Right Column: Display Image with Tab Switching */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                onClick={() =>
                  setModalImage({
                    src:
                      activeMapTab === "book"
                        ? "/images/sitar/sitar-display.png"
                        : "/images/sitar/sitar-map-final.jpg",
                    alt:
                      activeMapTab === "book"
                        ? "The Journey of Sitar Physical Archival Collectible Book"
                        : "The Journey of Sitar Archival Map Artwork",
                  })
                }
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: "600px",
                  aspectRatio: activeMapTab === "book" ? "16 / 10" : "4 / 3",
                  borderRadius: "2px",
                  border: "1px solid rgba(169, 139, 88, 0.25)",
                  boxShadow: "0 24px 60px rgba(0, 0, 0, 0.75)",
                  overflow: "hidden",
                  cursor: "zoom-in",
                  backgroundColor: "#111E2B",
                  transition: "all 0.35s ease",
                }}
                title="Click to inspect in high resolution"
              >
                <Image
                  src={
                    activeMapTab === "book"
                      ? "/images/sitar/sitar-display.png"
                      : "/images/sitar/sitar-map-final.jpg"
                  }
                  alt={
                    activeMapTab === "book"
                      ? "The Journey of Sitar Physical Archival Collectible Book"
                      : "The Journey of Sitar Archival Map Artwork"
                  }
                  fill
                  sizes="(max-width: 768px) 100vw, 600px"
                  style={{
                    objectFit: "cover",
                    objectPosition: "center center",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: "12px",
                    right: "12px",
                    fontSize: "10px",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: activeMapTab === "map" ? "#111E2B" : "#E8DDC8",
                    backgroundColor: activeMapTab === "map" ? "rgba(245, 236, 217, 0.9)" : "rgba(13, 27, 42, 0.8)",
                    padding: "4px 10px",
                    border: "1px solid rgba(169, 139, 88, 0.25)",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  {activeMapTab === "book" ? "Physical Object" : "Archival Map"}
                </div>
              </div>

              <div
                style={{
                  marginTop: "0.8rem",
                  fontSize: "10px",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#ADB4BC",
                  textAlign: "center",
                }}
              >
                {activeMapTab === "book"
                  ? "The Journey of Sitar · Physical Archival Book · House of Swar"
                  : "The Journey of Sitar · Archival Map Cartography · House of Swar"}
              </div>
            </div>
          </div>
        </section>

        {/* ── CARD 3: THE MANUSCRIPT & FOLIO PREVIEWS ── */}
        <section
          className="sitar-stack-card"
          style={{
            position: "sticky",
            top: "clamp(84px, 10vh, 96px)",
            zIndex: 3,
            backgroundColor: "#0A131D",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "4px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), 0 0 1px rgba(223, 186, 115, 0.12)",
            marginBottom: "clamp(48px, 10vh, 96px)",
            padding: "clamp(1.5rem, 2.8vh, 2.5rem) clamp(1.5rem, 3.5vw, 3rem)",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              textAlign: "center",
              maxWidth: "840px",
              margin: "0 auto 1rem auto",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                letterSpacing: "0.26em",
                textTransform: "uppercase",
                color: "#94A3B8",
                marginBottom: "0.5rem",
                fontWeight: 600,
              }}
            >
              THE MANUSCRIPT
            </div>

            <h2
              style={{
                fontFamily: "'Tangerine', cursive",
                fontWeight: 700,
                fontSize: "clamp(2.8rem, 5vw, 4.2rem)",
                lineHeight: 1.05,
                color: "#F6EFDE",
                margin: 0,
                textShadow: "0 2px 18px rgba(0, 0, 0, 0.6)",
              }}
            >
              The explanatory cultural record.
            </h2>
          </div>

          {/* Book Display Stage */}
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "920px",
              margin: "0 auto",
            }}
          >
            {/* Carousel Navigation Buttons */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "-20px",
                transform: "translateY(-50%)",
                zIndex: 30,
              }}
            >
              <button
                onClick={() => scrollToPage(Math.max(0, activePageIndex - 1))}
                disabled={activePageIndex === 0}
                aria-label="Previous manuscript page"
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "50%",
                  border: "1px solid rgba(169, 139, 88, 0.3)",
                  backgroundColor: "rgba(13, 27, 42, 0.85)",
                  color: "#E8DDC8",
                  fontSize: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: activePageIndex === 0 ? 0.3 : 1,
                  cursor: activePageIndex === 0 ? "default" : "pointer",
                  transition: "all 0.25s ease",
                  backdropFilter: "blur(6px)",
                }}
              >
                ‹
              </button>
            </div>

            <div
              style={{
                position: "absolute",
                top: "50%",
                right: "-20px",
                transform: "translateY(-50%)",
                zIndex: 30,
              }}
            >
              <button
                onClick={() =>
                  scrollToPage(Math.min(MANUSCRIPT_PAGES.length - 1, activePageIndex + 1))
                }
                disabled={activePageIndex === MANUSCRIPT_PAGES.length - 1}
                aria-label="Next manuscript page"
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "50%",
                  border: "1px solid rgba(169, 139, 88, 0.3)",
                  backgroundColor: "rgba(13, 27, 42, 0.85)",
                  color: "#E8DDC8",
                  fontSize: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: activePageIndex === MANUSCRIPT_PAGES.length - 1 ? 0.3 : 1,
                  cursor: activePageIndex === MANUSCRIPT_PAGES.length - 1 ? "default" : "pointer",
                  transition: "all 0.25s ease",
                  backdropFilter: "blur(6px)",
                }}
              >
                ›
              </button>
            </div>

            {/* Scrollable manuscript spreads */}
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              style={{
                display: "flex",
                overflowX: "auto",
                scrollSnapType: "x mandatory",
                scrollbarWidth: "none",
                gap: "24px",
                padding: "10px 0",
              }}
            >
              {MANUSCRIPT_PAGES.map((page, idx) => (
                <div
                  key={page.id}
                  style={{
                    flex: "0 0 100%",
                    scrollSnapAlign: "center",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <div
                    onClick={() =>
                      setModalImage({
                        src: page.image,
                        alt: `${page.title} - High Resolution Spread`,
                      })
                    }
                    style={{
                      position: "relative",
                      width: "100%",
                      maxWidth: "720px",
                      maxHeight: "clamp(260px, 42vh, 420px)",
                      aspectRatio: `${page.aspectRatio}`,
                      borderRadius: "2px",
                      boxShadow: "0 20px 50px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(169, 139, 88, 0.2)",
                      overflow: "hidden",
                      cursor: "zoom-in",
                      backgroundColor: "#f4ede1",
                    }}
                  >
                    <Image
                      src={page.image}
                      alt={page.title}
                      fill
                      sizes="(max-width: 768px) 95vw, 760px"
                      priority={idx === 0}
                      style={{ objectFit: "contain" }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        bottom: "10px",
                        left: "12px",
                        fontSize: "9.5px",
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: "#111E2B",
                        backgroundColor: "rgba(244, 237, 225, 0.85)",
                        padding: "3px 8px",
                        borderRadius: "1px",
                        backdropFilter: "blur(4px)",
                      }}
                    >
                      {page.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Indicators */}
            <div
              style={{
                marginTop: "1.2rem",
                display: "flex",
                justifyContent: "center",
                gap: "1.2rem",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: "10.5px",
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  color: "#94A3B8",
                  fontWeight: 600,
                }}
              >
                SWIPE TO STUDY PAGES
              </span>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                {MANUSCRIPT_PAGES.map((page, i) => (
                  <button
                    key={i}
                    onClick={() => scrollToPage(i)}
                    aria-label={`Jump to ${page.label}`}
                    style={{
                      width: activePageIndex === i ? "24px" : "8px",
                      height: "6px",
                      borderRadius: "3px",
                      background: activePageIndex === i ? "#dfba73" : "#2A3440",
                      border: "none",
                      padding: 0,
                      transition: "all 0.25s ease",
                      cursor: "pointer",
                    }}
                  />
                ))}
              </div>
            </div>

            <div
              style={{
                marginTop: "0.6rem",
                textAlign: "center",
                fontSize: "11px",
                color: "#E8DDC8",
                fontFamily: "'Poppins', sans-serif",
                fontStyle: "italic",
              }}
            >
              {MANUSCRIPT_PAGES[activePageIndex]?.title} · {MANUSCRIPT_PAGES[activePageIndex]?.description}
            </div>
          </div>
        </section>

        {/* ── CARD 4: DOCUMENTATION & RESEARCH ── */}
        <section
          className="sitar-stack-card"
          style={{
            position: "sticky",
            top: "clamp(84px, 10vh, 96px)",
            zIndex: 4,
            backgroundColor: "#0A131D",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "4px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), 0 0 1px rgba(223, 186, 115, 0.12)",
            marginBottom: "clamp(48px, 10vh, 96px)",
            padding: "clamp(2rem, 4vw, 3.5rem)",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              maxWidth: "680px",
              width: "100%",
              margin: "0 auto",
              textAlign: "left",
              padding: "clamp(1rem, 2vw, 2rem) 0",
              boxSizing: "border-box",
            }}
          >
            {/* Eyebrow */}
            <div
              style={{
                fontSize: "11px",
                letterSpacing: "0.26em",
                textTransform: "uppercase",
                color: "#94A3B8",
                marginBottom: "0.8rem",
                fontWeight: 600,
              }}
            >
              DOCUMENTATION & RESEARCH
            </div>

            {/* Expressive headline in Tangerine Bold */}
            <h2
              style={{
                fontFamily: "'Tangerine', cursive",
                fontWeight: 700,
                fontSize: "clamp(3.2rem, 5.2vw, 4.6rem)",
                lineHeight: 1.05,
                color: "#F6EFDE",
                margin: "0 0 1rem 0",
                textShadow: "0 2px 18px rgba(0, 0, 0, 0.6)",
              }}
            >
              The scholarly apparatus grounding the cartography.
            </h2>

            {/* Subtle antique brass rule */}
            <div
              style={{
                width: "48px",
                height: "1px",
                backgroundColor: "rgba(223, 186, 115, 0.35)",
                marginBottom: "1.8rem",
              }}
            />

            {/* Reading Column */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.4rem",
                fontSize: "clamp(1.02rem, 1.22vw, 1.15rem)",
                lineHeight: 1.85,
                color: "#E8DDC8",
                fontFamily: "'Poppins', sans-serif",
                fontStyle: "italic",
                fontWeight: 300,
              }}
            >
              <p style={{ margin: 0 }}>
                Accompanying the map is a bound manuscript that provides the complete textual documentation
                of the work - the research, the historical sources, the scholarly apparatus that grounds
                every element of the map in documented fact.
              </p>

              <p style={{ margin: 0 }}>
                The manuscript explains what each city on the map represents. It traces the lineages of masters.
                It contextualises the political and social histories that shaped the sitar&apos;s development.
                It gives the map its meaning.
              </p>

              <p
                style={{
                  margin: "0.4rem 0 0 0",
                  color: "#F6EFDE",
                  fontWeight: 400,
                  fontSize: "clamp(1.04rem, 1.25vw, 1.18rem)",
                }}
              >
                Together, the map and manuscript constitute a complete cultural record. The map is for display.
                The manuscript is for study. Neither is complete without the other.
              </p>
            </div>
          </div>
        </section>

        {/* ── CARD 5: THE EDITION & COLLECTORSHIP ── */}
        <section
          className="sitar-stack-card"
          style={{
            position: "sticky",
            top: "clamp(84px, 10vh, 96px)",
            zIndex: 5,
            backgroundColor: "#0A131D",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "4px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), 0 0 1px rgba(223, 186, 115, 0.12)",
            marginBottom: "clamp(48px, 10vh, 96px)",
            padding: "clamp(2rem, 4vw, 3.5rem)",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              maxWidth: "1000px",
              width: "100%",
              margin: "0 auto",
            }}
          >
            {/* Statement Block */}
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
              <div
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.26em",
                  textTransform: "uppercase",
                  color: "#94A3B8",
                  marginBottom: "0.8rem",
                  fontWeight: 600,
                }}
              >
                A SINGLE WORK. TWO FORMS.
              </div>

              <div
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontWeight: 300,
                  fontSize: "clamp(1.05rem, 1.35vw, 1.25rem)",
                  lineHeight: 1.85,
                  color: "#E8DDC8",
                  maxWidth: "58ch",
                  margin: "0 auto",
                }}
              >
                The map and manuscript do not represent two products sold together. They constitute{" "}
                <span style={{ color: "#dfba73", fontWeight: 400 }}>
                  one indivisible cultural work
                </span>{" "}
                presented in two complementary formats - visual and textual, spatial and narrative.
              </div>
            </div>

            {/* Three Specification Columns */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "2rem",
                padding: "1.8rem 0",
                borderTop: "1px solid rgba(148, 163, 184, 0.16)",
                borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: "#94A3B8",
                    marginBottom: "6px",
                    fontWeight: 600,
                  }}
                >
                  The Work
                </div>
                <div
                  style={{
                    fontFamily: "'Poppins', sans-serif",
                    fontStyle: "italic",
                    fontSize: "1.1rem",
                    color: "#F6EFDE",
                  }}
                >
                  The Journey of Sitar
                </div>
              </div>

              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: "#94A3B8",
                    marginBottom: "6px",
                    fontWeight: 600,
                  }}
                >
                  Formats Included
                </div>
                <div
                  style={{
                    fontFamily: "'Poppins', sans-serif",
                    fontStyle: "italic",
                    fontSize: "1.1rem",
                    color: "#F6EFDE",
                  }}
                >
                  Archival Map + Manuscript
                </div>
              </div>

              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: "#94A3B8",
                    marginBottom: "6px",
                    fontWeight: 600,
                  }}
                >
                  Edition Limit
                </div>
                <div
                  style={{
                    fontFamily: "'Poppins', sans-serif",
                    fontStyle: "italic",
                    fontSize: "1.1rem",
                    color: "#F6EFDE",
                  }}
                >
                  5 pieces only
                </div>
              </div>
            </div>

            {/* Big Edition Counter */}
            <div
              style={{
                marginTop: "2rem",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'Tangerine', cursive",
                  fontSize: "clamp(4.5rem, 8vw, 7rem)",
                  lineHeight: 1,
                  color: "#dfba73",
                  fontWeight: 700,
                }}
              >
                5
              </div>

              <div
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  color: "#94a3b8",
                  marginTop: "0.5rem",
                }}
              >
                Pieces in Founding Edition · 5 pieces worldwide
              </div>
            </div>
          </div>
        </section>

        {/* ── CARD 6: RESERVE FOUNDING EDITION (FINAL CARD) ── */}
        <section
          className="sitar-stack-card"
          style={{
            position: "sticky",
            top: "clamp(84px, 10vh, 96px)",
            zIndex: 6,
            backgroundColor: "#0A131D",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "4px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), 0 0 1px rgba(223, 186, 115, 0.12)",
            marginBottom: "clamp(48px, 10vh, 96px)",
            padding: "clamp(2rem, 4vw, 3.5rem)",
            textAlign: "center",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              maxWidth: "800px",
              width: "100%",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* Acquisition Value & Deposit */}
            <div
              style={{
                marginBottom: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.3rem",
              }}
            >
              <div
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontSize: "clamp(1.2rem, 1.8vw, 1.5rem)",
                  fontWeight: 400,
                  color: "#F6EFDE",
                }}
              >
                Acquisition value: ₹50,000
              </div>
              <div
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#94A3B8",
                  fontFamily: "'Cinzel', serif",
                }}
              >
                Reservation: ₹20,000 (40% Deposit)
              </div>
            </div>

            {/* Tangerine Heading */}
            <h2
              style={{
                fontFamily: "'Tangerine', cursive",
                fontWeight: 700,
                fontSize: "clamp(3.8rem, 6.8vw, 5.8rem)",
                letterSpacing: "0.01em",
                color: "#F6EFDE",
                margin: "0 0 1.2rem 0",
                textShadow: "0 2px 18px rgba(0, 0, 0, 0.6)",
              }}
            >
              Keep a piece of the journey.
            </h2>

            <p
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontStyle: "italic",
                fontSize: "clamp(1rem, 1.22vw, 1.15rem)",
                lineHeight: 1.8,
                color: "#C2CBD6",
                maxWidth: "52ch",
                margin: "0 0 2.2rem 0",
                fontWeight: 300,
              }}
            >
              An edition created to preserve and share the cultural journey of one of India&apos;s
              most recognisable musical traditions.
            </p>

            {/* Action button */}
            <button
              onClick={onReserve}
              style={{
                backgroundColor: "transparent",
                border: "1px solid #dfba73",
                color: "#F6EFDE",
                padding: "16px 42px",
                fontSize: "12px",
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                fontFamily: "'Cinzel', serif",
                cursor: "pointer",
                transition: "all 0.3s ease",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(223, 186, 115, 0.15)"
                e.currentTarget.style.borderColor = "#F6EFDE"
                e.currentTarget.style.boxShadow = "0 6px 28px rgba(223, 186, 115, 0.25)"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent"
                e.currentTarget.style.borderColor = "#dfba73"
                e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.4)"
              }}
            >
              Reserve Founding Edition →
            </button>

            <div
              style={{
                marginTop: "1.2rem",
                fontSize: "10px",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#ADB4BC",
                fontFamily: "'Cinzel', serif",
              }}
            >
              Reservation confirms your status as a founding custodian.
            </div>

            {/* Corridor Return link */}
            {onBack && (
              <button
                onClick={onBack}
                style={{
                  marginTop: "2.4rem",
                  background: "transparent",
                  border: "none",
                  color: "#94a3b8",
                  fontSize: "11px",
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "color 0.25s ease",
                  fontFamily: "'Cinzel', serif",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#94a3b8")}
              >
                <span>←</span>
                <span>Back to Gallery Corridor</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* ── House of Swar Editorial Footer ── */}
      <Footer
        onNavigate={(sec) => {
          if (sec === "home" && onBack) {
            onBack();
          } else if (sec === "gallery" && onBack) {
            onBack();
          }
        }}
      />

      {/* ── Modal for High-Resolution View ── */}
      <AnimatePresence>
        {modalImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setModalImage(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              backgroundColor: "rgba(13, 27, 42, 0.96)",
              backdropFilter: "blur(12px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              cursor: "zoom-out",
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => setModalImage(null)}
              aria-label="Close high-resolution view"
              style={{
                position: "absolute",
                top: "24px",
                right: "28px",
                background: "none",
                border: "1px solid rgba(169, 139, 88, 0.4)",
                color: "#E8DDC8",
                fontSize: "16px",
                width: "42px",
                height: "42px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 110,
                transition: "all 0.25s ease",
              }}
            >
              ✕
            </button>

            {/* Modal Image Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "relative",
                maxWidth: "92vw",
                maxHeight: "88vh",
                width: "1240px",
                height: "85vh",
                border: "1px solid rgba(169, 139, 88, 0.25)",
                boxShadow: "0 35px 100px rgba(0, 0, 0, 0.95)",
                backgroundColor: "#111E2B",
                overflow: "hidden",
                cursor: "default",
              }}
            >
              <Image
                src={modalImage.src}
                alt={modalImage.alt}
                fill
                sizes="95vw"
                unoptimized
                style={{
                  objectFit: "contain",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: "16px",
                  left: "20px",
                  fontSize: "11px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#E8DDC8",
                  backgroundColor: "rgba(13, 27, 42, 0.85)",
                  padding: "6px 14px",
                  border: "1px solid rgba(169, 139, 88, 0.25)",
                }}
              >
                {modalImage.alt}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
