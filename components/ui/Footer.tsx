"use client";

import React from "react";

export interface FooterProps {
  onNavigate?: (section: string) => void;
  style?: React.CSSProperties;
  className?: string;
}

export function Footer({ onNavigate, style, className }: FooterProps) {
  const handleNav = (section: string) => {
    if (onNavigate) {
      onNavigate(section);
    } else if (section === "home") {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (section === "vision") {
      if (typeof window !== "undefined") {
        const introEl = document.getElementById("house-of-swar-intro");
        if (introEl) {
          introEl.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  return (
    <footer
      className={className}
      style={{
        position: "relative",
        zIndex: 25,
        backgroundColor: "#0A131D", // Textured midnight navy identity
        borderTop: "1px solid rgba(223, 186, 115, 0.16)",
        color: "#E8DDC8",
        padding: "clamp(3.5rem, 6vw, 5.5rem) clamp(1.5rem, 6vw, 6rem) clamp(2.5rem, 4vw, 3.5rem)",
        fontFamily: "'Poppins', sans-serif",
        boxSizing: "border-box",
        width: "100%",
        ...style,
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
        }}
      >
        {/* ── Top Section: Brand Statement ── */}
        <div
          style={{
            marginBottom: "clamp(2.5rem, 4.5vw, 4rem)",
            paddingBottom: "clamp(1.5rem, 2.5vw, 2.2rem)",
            borderBottom: "1px solid rgba(223, 186, 115, 0.12)",
          }}
        >
          <h2
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: "clamp(1.35rem, 2.2vw, 1.85rem)",
              letterSpacing: "0.20em",
              color: "#F6EFDE",
              textTransform: "uppercase",
              margin: "0 0 0.5rem 0",
              fontWeight: 600,
            }}
          >
            House of Swar
          </h2>
          <p
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: "clamp(9.5px, 0.8vw, 11px)",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "#dfba73",
              margin: 0,
              lineHeight: 1.6,
              fontWeight: 500,
            }}
          >
            CULTURAL WORKS OF INDIAN CLASSICAL MUSIC
          </p>
        </div>

        {/* ── Three-Column Information Section ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "clamp(2.5rem, 5vw, 5rem)",
            paddingBottom: "clamp(3rem, 5vw, 4.5rem)",
            borderBottom: "1px solid rgba(223, 186, 115, 0.10)",
          }}
        >
          {/* Column 1: NAVIGATE */}
          <div>
            <div
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: "10.5px",
                letterSpacing: "0.26em",
                textTransform: "uppercase",
                color: "#dfba73",
                marginBottom: "1.4rem",
                fontWeight: 600,
              }}
            >
              NAVIGATE
            </div>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "0.85rem",
                fontSize: "13.5px",
                color: "#E8DDC8",
                fontFamily: "'Cinzel', serif",
                letterSpacing: "0.10em",
              }}
            >
              <li>
                <button
                  type="button"
                  onClick={() => handleNav("home")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#E8DDC8")}
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav("vision")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#E8DDC8")}
                >
                  Vision
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav("gallery")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#E8DDC8")}
                >
                  The Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav("contact")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#E8DDC8")}
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav("suggest")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#E8DDC8")}
                >
                  Suggest
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: THE ARCHIVE */}
          <div>
            <div
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: "10.5px",
                letterSpacing: "0.26em",
                textTransform: "uppercase",
                color: "#dfba73",
                marginBottom: "1.4rem",
                fontWeight: 600,
              }}
            >
              THE ARCHIVE
            </div>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "0.85rem",
                fontSize: "13.5px",
                color: "#E8DDC8",
                fontFamily: "'Cinzel', serif",
                letterSpacing: "0.10em",
              }}
            >
              <li>
                <button
                  type="button"
                  onClick={() => handleNav("sitar")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#E8DDC8")}
                >
                  The Journey of Sitar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav("veena")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#E8DDC8")}
                >
                  Mayuri Veena
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: CORRESPONDENCE */}
          <div>
            <div
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: "10.5px",
                letterSpacing: "0.26em",
                textTransform: "uppercase",
                color: "#dfba73",
                marginBottom: "1.4rem",
                fontWeight: 600,
              }}
            >
              CORRESPONDENCE
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
                fontSize: "13.5px",
                color: "#E8DDC8",
                fontFamily: "'Poppins', sans-serif",
                fontStyle: "italic",
              }}
            >
              <a
                href="mailto:tanishq28goyal@gmail.com"
                style={{
                  color: "#F6EFDE",
                  textDecoration: "none",
                  transition: "color 0.2s ease",
                  fontWeight: 500,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#F6EFDE")}
              >
                tanishq28goyal@gmail.com
              </a>
              <a
                href="tel:+919799662333"
                style={{
                  color: "#C2CBD6",
                  textDecoration: "none",
                  transition: "color 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#dfba73")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#C2CBD6")}
              >
                +91 9799662333
              </a>
              <p
                style={{
                  margin: "0.9rem 0 0",
                  fontSize: "12.5px",
                  lineHeight: 1.8,
                  color: "#94A3B8",
                  maxWidth: "36ch",
                  fontStyle: "italic",
                }}
              >
                House of Swar preserves cultural memory. Every acquisition is an act of documentation.
              </p>
            </div>
          </div>
        </div>

        {/* ── Bottom Section ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1.2rem",
            paddingTop: "clamp(1.8rem, 3vw, 2.4rem)",
            fontSize: "11px",
            letterSpacing: "0.10em",
            color: "#64748B",
            fontFamily: "'Cinzel', serif",
            textTransform: "uppercase",
          }}
        >
          <div>© 2026 House of Swar. All rights reserved.</div>
          <div style={{ color: "#94A3B8", letterSpacing: "0.14em" }}>
            Cultural Work. Not a Product.
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
