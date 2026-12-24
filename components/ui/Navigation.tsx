"use client";

import { motion } from "framer-motion";

export type NavSection = "home" | "courtyard" | "gallery" | "archive" | "contact" | "suggest";

interface Props {
  currentSection: NavSection;
  onNavigate: (section: NavSection) => void;
  visible: boolean;
}

export function Navigation({ currentSection, onNavigate, visible }: Props) {
  const navItems = [
    { id: "courtyard", label: "The Courtyard" },
    { id: "home", label: "House of Swar" },
    { id: "gallery", label: "The Gallery" },
    { id: "archive", label: "Swar Beloved" },
    { id: "contact", label: "Contact" },
    { id: "suggest", label: "Suggest" },
  ] as const;

  return (
    <motion.header
      className="hos-nav-header"
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.0, ease: "easeInOut" }}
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
        pointerEvents: visible ? "auto" : "none",
        background: "transparent",
      }}
    >
      {/* Museum Title / Wordmark: Returns visitor to Home Page (Musical Notation) */}
      <button
        onClick={() => onNavigate("home")}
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

      {/* Directory Menu Links: 6-item curated navigation */}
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
      <style jsx>{`
        @media (max-width: 768px) {
          .hos-nav-header {
            height: auto !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
            padding: 12px 16px 8px !important;
          }
          .hos-nav-links {
            width: 100% !important;
            justify-content: flex-start !important;
            gap: 14px !important;
            -webkit-overflow-scrolling: touch;
            padding: 2px 4px 4px !important;
          }
        }
      `}</style>
    </motion.header>
  );
}
