"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export type NavSection = "home" | "courtyard" | "gallery" | "archive" | "contact" | "suggest";

interface Props {
  currentSection: NavSection;
  onNavigate: (section: NavSection) => void;
  visible: boolean;
}

export function Navigation({ currentSection, onNavigate, visible }: Props) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileHidden, setMobileHidden] = useState(false);

  const navItems = [
    { id: "courtyard", label: "The Courtyard" },
    { id: "home", label: "House of Swar" },
    { id: "gallery", label: "The Gallery" },
    { id: "archive", label: "Swar Beloved" },
    { id: "contact", label: "Contact" },
    { id: "suggest", label: "Suggest" },
  ] as const;

  // Mobile-only: show header strictly at top of page; hide when scrolling down, reappear at top
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 768px)");

    const updateFromScroll = (target?: EventTarget | null) => {
      if (!mq.matches) {
        setMobileHidden(false);
        return;
      }
      let scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      if (target instanceof HTMLElement && target.scrollTop > scrollTop) {
        scrollTop = target.scrollTop;
      }
      setMobileHidden(scrollTop > 16);
    };

    const onScroll = (e: Event) => updateFromScroll(e.target);
    const onMqChange = () => updateFromScroll();
    const onForcedHide = (e: Event) => {
      if (!mq.matches) {
        setMobileHidden(false);
        return;
      }
      setMobileHidden(Boolean((e as CustomEvent).detail));
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("hos-mobile-nav-hide", onForcedHide);
    mq.addEventListener("change", onMqChange);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("hos-mobile-nav-hide", onForcedHide);
      mq.removeEventListener("change", onMqChange);
    };
  }, []);

  // Reset header visibility when switching top-level section
  useEffect(() => {
    setMobileHidden(false);
  }, [currentSection]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileMenuOpen]);

  const handleMobileNavigate = (id: NavSection) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <motion.header
        className={`hos-nav-header${mobileHidden ? " hos-nav-header--hidden" : ""}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: visible && !mobileHidden ? 1 : 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: mobileHidden ? 0.25 : 0.45, ease: "easeInOut" }}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "80px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 6%",
          zIndex: 100,
          pointerEvents: visible && !mobileHidden ? "auto" : "none",
          background: "transparent",
        }}
      >
        {/* Museum Title / Wordmark: Returns visitor to Home Page (Musical Notation) */}
        <button
          className="hos-nav-brand"
          onClick={() => handleMobileNavigate("home")}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            fontFamily: "'Poppins', sans-serif",
            fontSize: "16px",
            fontStyle: "italic",
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#dfba73",
            textTransform: "uppercase",
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
            transform: "translate3d(0, 0, 0)",
            transition: "opacity 0.25s ease",
            textShadow: "0 2px 12px rgba(0, 0, 0, 0.85)",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = "0.75";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = "1";
          }}
          aria-label="Return to House of Swar Home Page"
        >
          HOUSE OF SWAR
        </button>

        {/* Desktop Directory Menu Links: 6-item curated navigation (hidden on mobile) */}
        <nav
          className="hos-nav-links"
          style={{
            display: "flex",
            gap: "clamp(0.6rem, 1.4vw, 1.7rem)",
            alignItems: "center",
            flexWrap: "nowrap",
            overflowX: "auto",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            padding: "4px 0",
          }}
        >
          {navItems.map((item) => {
            const isActive = currentSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                style={{
                  background: "none",
                  border: "none",
                  outline: "none",
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: "clamp(10.5px, 0.8vw, 12px)",
                  fontStyle: "italic",
                  fontWeight: 700,
                  letterSpacing: "0.10em",
                  color: isActive ? "#dfba73" : "#94a3b8",
                  textTransform: "uppercase",
                  position: "relative",
                  padding: "6px 2px",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "color 0.25s ease, opacity 0.25s ease",
                  WebkitFontSmoothing: "antialiased",
                  MozOsxFontSmoothing: "grayscale",
                  transform: "translate3d(0, 0, 0)",
                  textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.color = "#dfba73";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.color = "#94a3b8";
                }}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    style={{
                      position: "absolute",
                      bottom: -2,
                      left: "12%",
                      right: "12%",
                      height: "1.5px",
                      backgroundColor: "#dfba73",
                    }}
                    transition={{ type: "spring", stiffness: 220, damping: 22 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile-Only Compact Menu Button */}
        <button
          type="button"
          className="hos-mobile-menu-btn"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          style={{
            display: "none",
            alignItems: "center",
            justifyContent: "center",
            width: "40px",
            height: "40px",
            padding: 0,
            borderRadius: "9999px",
            backgroundColor: "rgba(10, 19, 29, 0.72)",
            border: "1px solid rgba(223, 186, 115, 0.42)",
            color: "#dfba73",
            cursor: "pointer",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
        >
          <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
            <line x1="1" y1="2" x2="17" y2="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="1" y1="7" x2="17" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="1" y1="12" x2="17" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <style jsx>{`
          @media (max-width: 768px) {
            .hos-nav-header {
              height: auto !important;
              min-height: 60px !important;
              flex-direction: row !important;
              align-items: center !important;
              justify-content: space-between !important;
              padding: calc(12px + env(safe-area-inset-top, 0px)) 20px 12px !important;
              background: transparent !important;
              backdrop-filter: none !important;
              -webkit-backdrop-filter: none !important;
              transition: transform 0.28s ease !important;
            }
            .hos-nav-header--hidden {
              transform: translateY(-110%) !important;
              pointer-events: none !important;
            }
            .hos-nav-brand {
              font-size: 13.5px !important;
              letter-spacing: 0.16em !important;
              white-space: nowrap !important;
            }
            .hos-nav-links {
              display: none !important;
            }
            .hos-mobile-menu-btn {
              display: inline-flex !important;
              flex-shrink: 0 !important;
            }
          }
        `}</style>
      </motion.header>

      {/* Mobile-Only Full-Screen Navigation Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="hos-mobile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: "easeInOut" }}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 99980,
              display: "flex",
              flexDirection: "column",
              background: "linear-gradient(160deg, #040a15 0%, #0A131D 55%, #02050a 100%)",
              padding:
                "calc(14px + env(safe-area-inset-top, 0px)) 24px calc(32px + env(safe-area-inset-bottom, 0px))",
            }}
          >
            {/* Overlay Top Bar */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                minHeight: "44px",
              }}
            >
              <button
                type="button"
                onClick={() => handleMobileNavigate("home")}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: "13.5px",
                  fontStyle: "italic",
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  color: "#dfba73",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                HOUSE OF SWAR
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "42px",
                  height: "42px",
                  padding: 0,
                  borderRadius: "9999px",
                  backgroundColor: "rgba(10, 19, 29, 0.72)",
                  border: "1px solid rgba(223, 186, 115, 0.45)",
                  color: "#dfba73",
                  cursor: "pointer",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Gold hairline divider */}
            <div
              aria-hidden="true"
              style={{
                width: "100%",
                height: "1px",
                marginTop: "14px",
                background:
                  "linear-gradient(to right, rgba(223, 186, 115, 0.35), rgba(223, 186, 115, 0.08) 70%, transparent)",
              }}
            />

            {/* Destinations */}
            <nav
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "24px 0",
              }}
            >
              {navItems.map((item, idx) => {
                const isActive = currentSection === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileNavigate(item.id)}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: 0.04 * idx,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      width: "100%",
                      maxWidth: "300px",
                      minHeight: "54px",
                      padding: "12px 24px",
                      background: "none",
                      border: "none",
                      borderBottom: isActive
                        ? "1px solid rgba(223, 186, 115, 0.55)"
                        : "1px solid rgba(245, 230, 200, 0.08)",
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: "13px",
                      fontStyle: "italic",
                      fontWeight: isActive ? 700 : 500,
                      letterSpacing: "0.22em",
                      textTransform: "uppercase",
                      color: isActive ? "#dfba73" : "#F6EFDE",
                      cursor: "pointer",
                      textAlign: "center",
                    }}
                  >
                    {item.label}
                  </motion.button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
