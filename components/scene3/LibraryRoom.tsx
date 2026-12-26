"use client";

/**
 * LibraryRoom — Luxury Museum Exhibition Stack.
 * Implements architectural continuous navigation, 3D spatial reveals,
 * subtle parallax floats, custom hover tilt response,
 * the Archive Hall corridor / Doors entrance experience,
 * and the final Staircase Climb & Curator's Reserve Chamber.
 */

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import MayuriVeenaReveal from "@/components/archive/MayuriVeenaReveal";
import ReserveArchivePage from "@/components/reserve/ReserveArchivePage";
import Footer from "@/components/ui/Footer";

interface LibraryRoomProps {
  step: number;
  setStep: (step: number | ((prev: number) => number)) => void;
  initialRoom?: "veena" | null;
  onBack?: () => void;
}

export function LibraryRoom({ step, setStep, initialRoom, onBack }: LibraryRoomProps) {
  // Gallery Entrance Experience Sub-states (Active at Step 5)
  const [galleryState, setGalleryState] = useState<"hall" | "entering" | "room">(
    initialRoom ? "room" : "hall"
  );
  const [selectedRoom, setSelectedRoom] = useState<"veena" | null>(
    initialRoom || null
  );
  const [hoveredDoor, setHoveredDoor] = useState<boolean>(false);

  // Sync initialRoom when changed
  useEffect(() => {
    if (initialRoom) {
      setSelectedRoom(initialRoom);
      setGalleryState("room");
    }
  }, [initialRoom]);

  // Form states
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  // Auto-reset corridor states when switching steps
  useEffect(() => {
    if (step !== 5) {
      setGalleryState("hall");
      setSelectedRoom(null);
      setHoveredDoor(false);
    }
    if (step !== 6) {
      setFormSubmitted(false);
    }
  }, [step]);

  // Click & Enter doorway triggers for Gallery
  const handleDoorClick = () => {
    setSelectedRoom("veena");
    setGalleryState("entering");
    setTimeout(() => {
      setGalleryState("room");
    }, 1800); // 1.8s zoom-in walk transition
  };

  // Exit Room back to Hall
  const handleExitRoom = () => {
    setGalleryState("entering");
    setTimeout(() => {
      setGalleryState("hall");
      setSelectedRoom(null);
    }, 1800);
  };

  // Intercept wheel events locally (never navigate backward into previous main pages)
  useEffect(() => {
    // Allow natural scrolling inside Archive 002 Mayuri Veena
    if (step === 5 && galleryState === "room" && selectedRoom === "veena") {
      return;
    }
  }, [step, galleryState, selectedRoom]);

  // Gallery Corridor camera coordinates (Centered on single Mayuri Veena door)
  let cameraZ = 0;
  const cameraX = 0;
  let hallOpacity = 1;
  let roomOpacity = 0;

  if (galleryState === "hall") {
    hallOpacity = 1;
    roomOpacity = 0;
    if (hoveredDoor) {
      cameraZ = 24;
    }
  } else if (galleryState === "entering") {
    hallOpacity = 1;
    roomOpacity = 0.5;
    cameraZ = 450;
  } else if (galleryState === "room") {
    hallOpacity = 0;
    roomOpacity = 1;
  }


  return (
    <motion.div
      className="hos-gallery-root fixed inset-0 overflow-hidden"
      style={{
        zIndex: 40,
        backgroundColor: "#0A131D",
        backgroundImage: "url('/images/gallery.png?v=nobell')",
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundRepeat: "no-repeat",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.8, ease: "easeInOut" }}
    >
      <style jsx global>{`
        @media (max-width: 768px) {
          .hos-gallery-root {
            background-image: url('/images/g.png?v=2') !important;
            background-size: cover !important;
            background-position: center bottom !important;
            background-repeat: no-repeat !important;
          }
        }
      `}</style>
      {/* ── Scene 5: Archive Hall Corridor View ── */}
      {step === 5 && (
        <motion.div
          initial={{ opacity: 0, filter: "blur(14px)", scale: 0.93 }}
          animate={{ 
            opacity: hallOpacity, 
            filter: galleryState === "entering" ? "blur(4px)" : "blur(0px)",
            scale: galleryState === "entering" ? 1.05 : 1.0 
          }}
          transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-y-auto"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 35,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            pointerEvents: galleryState === "hall" ? "auto" : "none",
          }}
        >
          {/* Corridor Viewport */}
          <div
            style={{
              width: "100%",
              minHeight: "100vh",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingTop: "clamp(92px, 12.5vh, 128px)",
              paddingBottom: "clamp(16px, 2.5vh, 28px)",
              boxSizing: "border-box",
            }}
          >
            {/* Hallway camera rig (Centered single carved haveli archive entrance) */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                perspective: "1200px",
                transformStyle: "preserve-3d",
                transform: `translate3d(${-cameraX}px, 0, ${cameraZ}px)`,
                transition: galleryState === "entering" ? "transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)" : "transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)",
              }}
            >
            {/* CENTER DOOR - Archive 002 (Mayuri Veena) */}
            <div
              onMouseEnter={() => setHoveredDoor(true)}
              onMouseLeave={() => setHoveredDoor(false)}
              onClick={() => handleDoorClick()}
              role="button"
              tabIndex={0}
              aria-label="Enter Archive No. 002 — Mayuri Veena"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleDoorClick();
                }
              }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                cursor: "none",
                transformStyle: "preserve-3d",
                outline: "none",
              }}
            >
              {/* Door Title Text: ARCHIVE NO. 002 above Mayuri Veena */}
              <div style={{ textAlign: "center", marginBottom: "clamp(26px, 3.8vh, 42px)" }}>
                <div style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontSize: "clamp(9.5px, 0.85vw, 11px)",
                  fontWeight: 500,
                  letterSpacing: "0.28em",
                  color: hoveredDoor ? "#FFFFFF" : "#F6EFDE",
                  transition: "color 0.4s ease",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}>
                  ARCHIVE NO. 002
                </div>
                <div style={{
                  fontFamily: "'Tangerine', cursive",
                  fontWeight: 700,
                  fontSize: "clamp(38px, 3.8vw, 52px)",
                  lineHeight: 1.05,
                  color: hoveredDoor ? "#ebd091" : "#dfba73",
                  marginTop: "4px",
                  textShadow: hoveredDoor
                    ? "0 2px 24px rgba(223, 186, 115, 0.42)"
                    : "0 2px 18px rgba(0, 0, 0, 0.72), 0 0 28px rgba(223, 186, 115, 0.16)",
                  transition: "color 0.4s ease, text-shadow 0.4s ease",
                }}>
                  Mayuri Veena
                </div>
              </div>

              {/* Carved Haveli Arched Doorway Niche */}
              <div
                style={{
                  position: "relative",
                  width: "clamp(205px, min(22vw, 33vh), 305px)",
                  height: "clamp(350px, min(38vw, 56vh), 515px)",
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Soft Warm Golden Threshold Aura Behind Arch */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: "-18px -22px -10px -22px",
                    borderRadius: "48% 48% 6px 6px / 22% 22% 6px 6px",
                    background: hoveredDoor
                      ? "radial-gradient(ellipse 70% 70% at 50% 45%, rgba(223, 186, 115, 0.22) 0%, rgba(10, 19, 29, 0) 72%)"
                      : "radial-gradient(ellipse 70% 70% at 50% 45%, rgba(223, 186, 115, 0.08) 0%, rgba(10, 19, 29, 0) 70%)",
                    filter: "blur(18px)",
                    transition: "all 0.6s ease",
                    pointerEvents: "none",
                    zIndex: 0,
                  }}
                />

                {/* Outer Carved Haveli Arch Moulding (Recessed into the Midnight Navy Wall) */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: "-10px -10px -2px -10px",
                    borderRadius: "49% 49% 2px 2px / 20% 20% 2px 2px",
                    background: "linear-gradient(180deg, rgba(16, 30, 48, 0.9) 0%, rgba(6, 13, 22, 0.96) 100%)",
                    border: hoveredDoor
                      ? "1px solid rgba(223, 186, 115, 0.42)"
                      : "1px solid rgba(198, 164, 106, 0.22)",
                    boxShadow: hoveredDoor
                      ? "0 0 0 6px rgba(4, 9, 16, 0.72), 0 0 0 7px rgba(198, 164, 106, 0.16), 0 24px 65px rgba(0, 0, 0, 0.92), inset 0 8px 22px rgba(0, 0, 0, 0.9)"
                      : "0 0 0 6px rgba(4, 9, 16, 0.68), 0 0 0 7px rgba(198, 164, 106, 0.1), 0 20px 55px rgba(0, 0, 0, 0.88), inset 0 8px 20px rgba(0, 0, 0, 0.88)",
                    transition: "all 0.5s ease",
                    pointerEvents: "none",
                    zIndex: 0,
                  }}
                />

                {/* Inner Deep Stone/Wood Jamb Reveal */}
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    borderRadius: "48% 48% 2px 2px / 19% 19% 2px 2px",
                    boxShadow: "inset 0 0 24px 6px rgba(0, 0, 0, 0.95)",
                    transformStyle: "preserve-3d",
                    zIndex: 2,
                  }}
                >
                  {/* ── Dark Immersive Interior Revealed Behind the Open Door ── */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundColor: "#03060B",
                      borderRadius: "48% 48% 2px 2px / 19% 19% 2px 2px",
                      overflow: "hidden",
                      zIndex: 1,
                      pointerEvents: "none",
                      boxShadow: "inset 0 0 50px 15px rgba(0, 0, 0, 0.98)",
                    }}
                  >
                    {/* Subtle deep midnight navy perspective depth gradient */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "radial-gradient(ellipse 65% 75% at 50% 60%, #081322 0%, #040914 45%, #010307 100%)",
                      }}
                    />

                    {/* Top doorway arch shadow & upper lintel depth */}
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "40%",
                        background: "linear-gradient(180deg, rgba(0, 0, 0, 0.95) 0%, rgba(2, 5, 12, 0.5) 60%, transparent 100%)",
                      }}
                    />

                    {/* Side wall recess depth shadows */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "linear-gradient(90deg, rgba(0, 0, 0, 0.8) 0%, transparent 18%, transparent 82%, rgba(0, 0, 0, 0.8) 100%)",
                      }}
                    />

                    {/* Threshold floor depth shadow */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: "28%",
                        background: "linear-gradient(0deg, rgba(0, 0, 0, 0.95) 0%, rgba(2, 5, 12, 0.6) 50%, transparent 100%)",
                      }}
                    />

                    {/* Deep internal portal vignette */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        boxShadow: "inset 0 0 35px 8px rgba(0, 0, 0, 0.95)",
                      }}
                    />
                  </div>

                  {/* Swinging Carved Haveli Door Leaf (Clipped to Arch — No Beige Corners) */}
                  <motion.div
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "48% 48% 2px 2px / 19% 19% 2px 2px",
                      overflow: "hidden",
                      transformOrigin: "left center",
                      position: "relative",
                      zIndex: 5,
                      boxShadow: hoveredDoor
                        ? "inset 0 0 28px rgba(0, 0, 0, 0.55), 0 0 24px rgba(223, 186, 115, 0.16)"
                        : "inset 0 0 32px rgba(0, 0, 0, 0.65)",
                      filter: hoveredDoor ? "brightness(1.06) contrast(1.04)" : "brightness(0.94) contrast(1.04)",
                      transition: "filter 0.5s ease, box-shadow 0.5s ease",
                    }}
                    animate={{
                      rotateY: selectedRoom === "veena" && (galleryState === "entering" || galleryState === "room") ? -95 : 0,
                    }}
                    transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        backgroundImage: "url('/images/door-isolated.png')",
                        backgroundSize: "118% 106%",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "center 55%",
                      }}
                    />
                  </motion.div>
                </div>

                {/* Grounded Threshold Shadow */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    bottom: "-10px",
                    left: "-12%",
                    right: "-12%",
                    height: "18px",
                    background: "radial-gradient(ellipse at 50% 50%, rgba(0, 0, 0, 0.85) 0%, transparent 72%)",
                    pointerEvents: "none",
                    zIndex: 1,
                  }}
                />
              </div>

              {/* Subtle Enter Invitation Cue */}
              <div
                style={{
                  marginTop: "clamp(14px, 2.2vh, 22px)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "12px",
                  opacity: hoveredDoor ? 1 : 0.68,
                  transition: "opacity 0.4s ease",
                }}
              >
                <span
                  style={{
                    width: "22px",
                    height: "1px",
                    background: "linear-gradient(to right, transparent, rgba(223, 186, 115, 0.5))",
                  }}
                />
                <span
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: "9.5px",
                    letterSpacing: "0.28em",
                    textTransform: "uppercase",
                    color: hoveredDoor ? "#dfba73" : "#94A3B8",
                    transition: "color 0.4s ease",
                  }}
                >
                  Enter the Archive
                </span>
                <span
                  style={{
                    width: "22px",
                    height: "1px",
                    background: "linear-gradient(to left, transparent, rgba(223, 186, 115, 0.5))",
                  }}
                />
              </div>
            </div>
          </div>
          </div>
        </motion.div>
      )}

      {/* ── Scene 5: Archive No. 002 Mayuri Veena Room ── */}
      {step === 5 && galleryState === "room" && selectedRoom === "veena" && (
        <div
          data-scrollable="true"
          className="absolute inset-0 z-40 overflow-y-auto overflow-x-hidden"
          style={{
            opacity: roomOpacity,
            transition: "opacity 0.6s ease",
            pointerEvents: "auto",
          }}
        >
          <MayuriVeenaReveal
            onReserve={() => setStep(6)}
            onBack={handleExitRoom}
          />
        </div>
      )}

      {/* ── Scene 6: Curator's Reserve Chamber Form (Complete Standalone Reservation Page) ── */}
      {step === 6 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 45,
            overflowY: "auto",
            backgroundColor: "#0A131D",
          }}
        >
          <ReserveArchivePage
            initialArchive="mayuri-veena"
            onNavigate={(sec) => {
              if (sec === "home" && onBack) {
                onBack();
              } else if (sec === "gallery") {
                setStep(5);
                setGalleryState("hall");
              } else if (sec === "veena") {
                setStep(5);
                handleDoorClick();
              } else if (sec === "contact" || sec === "suggest") {
                if (typeof window !== "undefined") {
                  window.location.href = `/?section=${sec}`;
                }
              }
            }}
          />
        </motion.div>
      )}

      {/* Ambient floating dust motes */}
      <DustMotes />
    </motion.div>
  );
}

// ─── Dust motes ───────────────────────────────────────────────────────────────
function DustMotes() {
  const motes = [
    { l: "28%", t: "20%", s: 1.8, d: 15, dl: 0  },
    { l: "74%", t: "25%", s: 1.2, d: 19, dl: 3  },
    { l: "46%", t: "38%", s: 2.2, d: 17, dl: 7  },
    { l: "82%", t: "18%", s: 1.5, d: 22, dl: 1  },
    { l: "18%", t: "32%", s: 2.0, d: 14, dl: 5  },
    { l: "32%", t: "65%", s: 1.6, d: 18, dl: 4  },
    { l: "64%", t: "70%", s: 2.1, d: 16, dl: 2  },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 6 }}>
      {motes.map((m, i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute", left: m.l, top: m.t,
            width: m.s, height: m.s, borderRadius: "50%",
            background: "rgba(255, 230, 180, 0.18)",
          }}
          animate={{ y: [0, -45, 0], x: [0, 8, 0], opacity: [0, 0.50, 0] }}
          transition={{ duration: m.d, repeat: Infinity, ease: "easeInOut", delay: m.dl }}
        />
      ))}
    </div>
  );
}
