"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { OpeningSequence } from "@/components/scene1/OpeningSequence";
import { Courtyard } from "@/components/scene2/Courtyard";
import { LibraryRoom } from "@/components/scene3/LibraryRoom";
import { BookArrivalExperience } from "@/components/scene/BookArrivalExperience";
import HomePage from "@/components/home/HomePage";
import ContactPage from "@/components/contact/ContactPage";
import SuggestPage from "@/components/suggest/SuggestPage";
import ReserveArchivePage from "@/components/reserve/ReserveArchivePage";
import { CinematicCursor } from "@/components/ui/CinematicCursor";
import { Navigation, NavSection } from "@/components/ui/Navigation";
import { AudioControl, useBackgroundAudio } from "@/components/audio/BackgroundAudio";
import { useScrollProgress } from "@/hooks/useScrollProgress";

type Phase = "black" | "scripts" | "darkness" | "door" | "entering";
type ActivePage = "main" | "contact" | "suggest" | "reserve";

export default function Home() {
  const [phase, setPhase]                       = useState<Phase>("black");
  const [activePage, setActivePage]             = useState<ActivePage>("main");
  const [courtyardVisible, setCourtyardVisible] = useState(false);
  const [bookArrivalActive, setBookArrivalActive] = useState(false);
  const [homeVisible, setHomeVisible]           = useState(false);
  const [libraryVisible, setLibraryVisible]     = useState(false);
  const [libraryStep, setLibraryStep]           = useState(0);
  const [galleryInitialRoom, setGalleryInitialRoom] = useState<"veena" | "sitar" | null>(null);
  const { startFromIntro } = useBackgroundAudio();

  const lastStepTime = useRef(0);

  // Attempt audible autoplay immediately as the website opens (before/as the opening language screen appears)
  useEffect(() => {
    startFromIntro();
  }, [startFromIntro]);

  // Check URL query on mount for direct deep links like ?section=contact or ?section=suggest
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sec = params.get("section");
      if (sec === "contact") {
        setActivePage("contact");
      } else if (sec === "suggest") {
        setActivePage("suggest");
      } else if (sec === "home") {
        setActivePage("main");
        setHomeVisible(true);
        setCourtyardVisible(false);
        setLibraryVisible(false);
      } else if (sec === "courtyard") {
        setActivePage("main");
        setCourtyardVisible(true);
        setHomeVisible(false);
        setLibraryVisible(false);
      } else if (sec === "gallery") {
        setActivePage("main");
        setLibraryVisible(true);
        setLibraryStep(5);
        setCourtyardVisible(false);
        setHomeVisible(false);
      } else if (sec === "archive" || sec === "reserve") {
        setActivePage("reserve");
        setCourtyardVisible(false);
        setHomeVisible(false);
        setLibraryVisible(false);
      }
    }
  }, []);

  // Courtyard scroll: totalScroll 2000px → courtyardProgress 0→1
  const { progress: courtyardProgress, setProgressValue } = useScrollProgress({
    totalScroll: 2000,
    damping: 0.04,
    enabled: courtyardVisible && !homeVisible && !libraryVisible && !bookArrivalActive,
  });

  // Single scroll on Courtyard initiates the Cinematic Book Arrival sequence
  useEffect(() => {
    if (!courtyardVisible || bookArrivalActive || homeVisible || libraryVisible || activePage !== "main") return;

    let touchStartY = 0;

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 12) {
        setBookArrivalActive(true);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      const diff = touchStartY - e.touches[0].clientY;
      if (diff > 20) {
        setBookArrivalActive(true);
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
  }, [courtyardVisible, bookArrivalActive, homeVisible, libraryVisible, activePage]);

  // 1. SEQUENCE FLOW: In The Courtyard, walking forward past the archway (~92%) enters HOUSE OF SWAR
  useEffect(() => {
    if (courtyardVisible && !homeVisible && !libraryVisible && !bookArrivalActive && courtyardProgress > 0.92) {
      setCourtyardVisible(false);
      setHomeVisible(true);
      setLibraryVisible(false);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }
  }, [courtyardProgress, courtyardVisible, homeVisible, libraryVisible, bookArrivalActive]);

  // 2. REVERSE FLOW: From House of Swar (top of Fold 1), scrolling up returns to THE COURTYARD
  const handleBackFromHome = useCallback(() => {
    setHomeVisible(false);
    setLibraryVisible(false);
    setCourtyardVisible(true);
    setProgressValue(0.88); // Placed right near the archway threshold
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [setProgressValue]);

  // 3. SEQUENCE FLOW: From House of Swar (Footer / Links), transitions to THE GALLERY
  const handleEnterGalleryFromHome = useCallback((targetRoom?: "veena" | "sitar") => {
    setHomeVisible(false);
    setCourtyardVisible(false);
    setLibraryVisible(true);
    setLibraryStep(5);
    setGalleryInitialRoom(targetRoom || null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, []);

  // 4. REVERSE FLOW: From The Gallery corridor, scrolling up returns to HOUSE OF SWAR
  const handleBackFromLibrary = useCallback(() => {
    setLibraryVisible(false);
    setCourtyardVisible(false);
    setHomeVisible(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    }
  }, []);

  // Smoothly animates courtyard progress over time (for navigation-link walks)
  const animateCourtyardProgress = useCallback((targetValue: number, callback?: () => void) => {
    const startValue = courtyardProgress;
    const duration = 2000; // 2 seconds walking animation
    const startTime = performance.now();

    const stepAnim = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Quadratic ease-in-out curve
      const easeT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      const currentValue = startValue + (targetValue - startValue) * easeT;
      setProgressValue(parseFloat(currentValue.toFixed(4)));

      if (t < 1) {
        requestAnimationFrame(stepAnim);
      } else {
        if (callback) callback();
      }
    };

    requestAnimationFrame(stepAnim);
  }, [courtyardProgress, setProgressValue]);

  // Library scroll stepping (single coordinate manager for exhibits & Reserve Archive)
  useEffect(() => {
    if (!libraryVisible) return;

    const COOLDOWN = 900; // ms
    const THRESHOLD = 35; // scroll sensitivity
    let accum = 0;

    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(".overflow-y-auto, [data-scrollable]")) {
        return;
      }

      // In the Gallery / Archive (step >= 5), do not hijack downward scroll to Reserve Archive
      if (libraryStep >= 5 && e.deltaY > 0) {
        return;
      }

      e.preventDefault();

      const now = Date.now();
      if (now - lastStepTime.current < COOLDOWN) return;

      accum += e.deltaY;

      if (accum > THRESHOLD) {
        accum = 0;
        lastStepTime.current = now;
        // Cap at step 5: scrolling must never automatically open Reserve Archive
        setLibraryStep(5);
      } else if (accum < -THRESHOLD) {
        accum = 0;
        lastStepTime.current = now;
        if (libraryStep === 5) {
          // Returning back from Gallery corridor goes to House of Swar
          handleBackFromLibrary();
        } else if (libraryStep === 6) {
          // Returning back from Reserve Archive goes to The Gallery
          setLibraryStep(5);
        }
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [libraryVisible, libraryStep, handleBackFromLibrary]);

  // Master Navigation: Coordinates the 6-part architectural menu:
  // 1. The Courtyard -> 2. House of Swar -> 3. The Gallery -> 4. Reserve Archive -> 5. Contact -> 6. Suggest
  const handleNavigate = useCallback((section: NavSection) => {
    if (section === "contact") {
      setActivePage("contact");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    if (section === "suggest") {
      setActivePage("suggest");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    if (section === "archive") {
      setActivePage("reserve");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    // Returning to main architectural flow
    setActivePage("main");

    if (section === "courtyard") {
      setBookArrivalActive(false);
      setHomeVisible(false);
      setLibraryVisible(false);
      setCourtyardVisible(true);
      setProgressValue(0);
      animateCourtyardProgress(0);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    if (section === "home") {
      setBookArrivalActive(false);
      setLibraryVisible(false);
      setCourtyardVisible(false);
      setHomeVisible(true);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    setGalleryInitialRoom(null);
    setHomeVisible(false);
    setCourtyardVisible(false);
    setLibraryVisible(true);
    setLibraryStep(5);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [setProgressValue, animateCourtyardProgress]);

  const handlePhaseChange = useCallback((nextPhase: Phase) => {
    setPhase(nextPhase);
    if (nextPhase === "scripts") startFromIntro();
  }, [startFromIntro]);

  // First screen entered after opening sequence is THE COURTYARD
  const handleEnterComplete = useCallback(() => {
    setCourtyardVisible(true);
    setHomeVisible(false);
    setLibraryVisible(false);
  }, []);

  // Determine current active section in navigation:
  // The Courtyard -> House of Swar -> The Gallery -> Reserve Archive -> Contact -> Suggest
  const navSection: NavSection =
    activePage === "contact"
      ? "contact"
      : activePage === "suggest"
      ? "suggest"
      : activePage === "reserve"
      ? "archive"
      : courtyardVisible && !homeVisible && !libraryVisible
      ? "courtyard"
      : homeVisible
      ? "home"
      : libraryStep === 5
      ? "gallery"
      : "archive";

  const isNavVisible = activePage !== "main" || courtyardVisible || homeVisible || libraryVisible;

  return (
    <>
      <CinematicCursor />

      {/* Persistent site-wide audio control: top-right during opening intro, bottom-right across all pages */}
      {!isNavVisible ? (
        <AudioControl variant="intro-top" visible={true} />
      ) : (
        <AudioControl variant="corner" visible={true} />
      )}

      {/* Directory Navigation: THE COURTYARD -> HOUSE OF SWAR -> THE GALLERY -> RESERVE ARCHIVE -> CONTACT -> SUGGEST */}
      <Navigation
        currentSection={navSection}
        onNavigate={handleNavigate}
        visible={isNavVisible}
      />

      {/* Film grain */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* ── Scene 0: Opening sequence (scripts + language) ── */}
      <AnimatePresence>
        {!isNavVisible && (
          <OpeningSequence
            phase={phase}
            onPhaseChange={handlePhaseChange}
            onEnterComplete={handleEnterComplete}
          />
        )}
      </AnimatePresence>

      {/* ── Contact Page (Direct SPA view) ── */}
      {activePage === "contact" && (
        <ContactPage onNavigate={(sec) => handleNavigate(sec as NavSection)} />
      )}

      {/* ── Suggest Page (Direct SPA view) ── */}
      {activePage === "suggest" && (
        <SuggestPage onNavigate={(sec) => handleNavigate(sec as NavSection)} />
      )}

      {/* ── Reserve Archive Page (Direct SPA view) ── */}
      {activePage === "reserve" && (
        <ReserveArchivePage onNavigate={(sec) => handleNavigate(sec as NavSection)} />
      )}

      {/* ── Scene 1: THE COURTYARD (First Port of Entrance) ── */}
      {activePage === "main" && courtyardVisible && !homeVisible && !libraryVisible && (
        <motion.div
          animate={{ opacity: bookArrivalActive ? 0.78 : 1 }}
          transition={{ duration: 1.0, ease: "easeInOut" }}
          style={{ position: "fixed", inset: 0, zIndex: 30 }}
        >
          <Courtyard
            visible={true}
            progress={courtyardProgress}
          />
        </motion.div>
      )}

      {/* ── Cinematic Book Arrival & Opening Sequence ── */}
      {activePage === "main" && courtyardVisible && !homeVisible && !libraryVisible && (
        <BookArrivalExperience
          active={bookArrivalActive}
          onBackToCourtyard={() => setBookArrivalActive(false)}
          onBookOpened={() => {
            setBookArrivalActive(false);
            setCourtyardVisible(false);
            setHomeVisible(true);
            if (typeof window !== "undefined") {
              window.scrollTo({ top: 0, behavior: "instant" });
            }
          }}
        />
      )}

      {/* ── Scene 2: HOUSE OF SWAR (Fold 1: Notation & Fold 2: Introduction) ── */}
      {activePage === "main" && homeVisible && (
        <HomePage
          onEnterCourtyard={handleBackFromHome}
          onNavigateToGallery={handleEnterGalleryFromHome}
        />
      )}

      {/* ── Scene 3: THE GALLERY (Step 5) & RESERVE ARCHIVE (Step 6) ── */}
      {activePage === "main" && libraryVisible && (
        <LibraryRoom 
          step={libraryStep} 
          setStep={setLibraryStep}
          initialRoom={galleryInitialRoom === "veena" ? "veena" : null}
          onBack={handleBackFromLibrary} 
        />
      )}

      {/* Skip intro: Enters THE COURTYARD immediately */}
      {!isNavVisible && phase !== "entering" && (
        <motion.button
          className="fixed bottom-6 right-6 z-[9998]"
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontStyle: "italic",
            fontSize: "0.65rem",
            fontWeight: 600,
            letterSpacing: "0.22em",
            color: "#dfba73",
            opacity: 0,
            background: "none",
            border: "none",
            cursor: "pointer",
            textTransform: "uppercase",
            padding: "8px 12px",
          }}
          animate={{ opacity: phase === "scripts" || phase === "darkness" ? 0.4 : 0 }}
          whileHover={{ opacity: 0.9 }}
          transition={{ duration: 0.5 }}
          onClick={() => {
            setPhase("entering");
            startFromIntro();
            setTimeout(() => {
              setCourtyardVisible(true);
              setHomeVisible(false);
              setLibraryVisible(false);
            }, 800);
          }}
          aria-label="Skip introduction"
        >
          Skip Intro
        </motion.button>
      )}
    </>
  );
}
