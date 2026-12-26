"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

interface ContactPageProps {
  onNavigate?: (section: string) => void;
}

export default function ContactPage({ onNavigate }: ContactPageProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText("tanishq.goyal@houseofswar.com");
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleCopyPhone = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText("+919799662333");
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2200);
    } catch {
      // Fallback
    }
  };

  return (
    <div
      className="hos-contact-root"
      style={{
        position: "relative",
        minHeight: "100vh",
        backgroundColor: "#0A131D",
        backgroundImage: "url('/images/cf.png')",
        backgroundSize: "cover",
        backgroundPosition: "left center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        color: "#EDE8DF",
        overflowX: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        paddingTop: "clamp(185px, 23vh, 235px)",
        paddingBottom: "clamp(30px, 5vh, 48px)",
        boxSizing: "border-box",
      }}
    >
      {/* ── Main Editorial Content Stage ── */}
      <main
        className="hos-contact-main"
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: "1020px",
          width: "100%",
          margin: "0 auto",
          transform: "translateX(clamp(85px, 8.5vw, 150px))",
          padding: "0 clamp(20px, 3.5vw, 40px)",
          boxSizing: "border-box",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* ══════ 1. TWO-COLUMN EDITORIAL COMPOSITION ══════ */}
          <div
            className="hos-contact-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1.05fr auto 1fr",
              gap: "clamp(24px, 4.5vw, 54px)",
              alignItems: "stretch",
              marginBottom: "clamp(42px, 7vh, 64px)",
            }}
          >
            {/* ── LEFT COLUMN: INTRODUCTION ── */}
            <div>
              {/* CORRESPONDENCE gold label + fine divider */}
              <div
                className="hos-contact-eyebrow-row"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  marginBottom: "16px",
                }}
              >
                <span
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: "9px",
                    letterSpacing: "0.3em",
                    textTransform: "uppercase",
                    color: "#C6A46A",
                    fontWeight: 600,
                  }}
                >
                  CORRESPONDENCE
                </span>
                <span
                  style={{
                    width: "44px",
                    height: "1px",
                    backgroundColor: "rgba(198, 164, 106, 0.45)",
                  }}
                />
              </div>

              {/* Main Heading: Write to Us. */}
              <h1
                className="hos-contact-heading"
                style={{
                  fontFamily: "'Tangerine', cursive",
                  fontSize: "clamp(3.8rem, 5.8vw, 5.4rem)",
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  lineHeight: 1.05,
                  margin: "0 0 16px",
                }}
              >
                <span style={{ color: "#F6EFDE" }}>Write to </span>
                <span style={{ color: "#DFBA73" }}>Us.</span>
              </h1>

              {/* Short fine gold divider below heading */}
              <div
                className="hos-contact-short-rule"
                style={{
                  width: "56px",
                  height: "1px",
                  backgroundColor: "rgba(198, 164, 106, 0.55)",
                  marginBottom: "24px",
                }}
              />

              {/* Supporting Paragraph in Poppins Italic */}
              <p
                className="hos-contact-intro"
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontSize: "clamp(13px, 1.15vw, 14.5px)",
                  color: "#C5CEE0",
                  lineHeight: 1.75,
                  maxWidth: "440px",
                  margin: 0,
                }}
              >
                House of Swar is a registered custodian of India&apos;s musical heritage. We respond
                to all enquiries regarding acquisitions and partnership requests.
              </p>
            </div>

            {/* ── CENTRAL VERTICAL DIVIDER ── */}
            <div
              className="hos-contact-divider"
              style={{
                width: "1px",
                backgroundColor: "rgba(198, 164, 106, 0.22)",
                alignSelf: "stretch",
              }}
            />

            {/* ── RIGHT COLUMN: CONTACT INFORMATION ── */}
            <div
              style={{
                paddingTop: "6px",
              }}
            >
              {/* Row 1: EMAIL */}
              <div
                className="hos-contact-detail-row"
                style={{
                  borderBottom: "1px solid rgba(198, 164, 106, 0.18)",
                  paddingBottom: "18px",
                  marginBottom: "18px",
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontFamily: "'Cinzel', serif",
                    fontSize: "8.5px",
                    letterSpacing: "0.26em",
                    color: "#C6A46A",
                    textTransform: "uppercase",
                    marginBottom: "6px",
                  }}
                >
                  EMAIL
                </span>
                <div
                  className="hos-contact-copy-row"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <a
                    href="mailto:tanishq.goyal@houseofswar.com"
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: "clamp(13.5px, 1.2vw, 15px)",
                      color: "#F6EFDE",
                      textDecoration: "none",
                      letterSpacing: "0.02em",
                      transition: "color 0.25s ease",
                      wordBreak: "break-all",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#DFBA73";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "#F6EFDE";
                    }}
                  >
                    tanishq.goyal@houseofswar.com
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "'Cinzel', serif",
                      fontSize: "8px",
                      letterSpacing: "0.18em",
                      color: copiedEmail ? "#86EFAC" : "#C6A46A",
                      padding: "2px 4px",
                      transition: "color 0.2s ease",
                      flexShrink: 0,
                    }}
                  >
                    {copiedEmail ? "COPIED" : "COPY"}
                  </button>
                </div>
              </div>

              {/* Row 2: PHONE */}
              <div
                className="hos-contact-detail-row"
                style={{
                  borderBottom: "1px solid rgba(198, 164, 106, 0.18)",
                  paddingBottom: "18px",
                  marginBottom: "18px",
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontFamily: "'Cinzel', serif",
                    fontSize: "8.5px",
                    letterSpacing: "0.26em",
                    color: "#C6A46A",
                    textTransform: "uppercase",
                    marginBottom: "6px",
                  }}
                >
                  PHONE
                </span>
                <div
                  className="hos-contact-copy-row"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <a
                    href="tel:+919799662333"
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: "clamp(13.5px, 1.2vw, 15px)",
                      color: "#F6EFDE",
                      textDecoration: "none",
                      letterSpacing: "0.04em",
                      transition: "color 0.25s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#DFBA73";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "#F6EFDE";
                    }}
                  >
                    +91 9799662333
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "'Cinzel', serif",
                      fontSize: "8px",
                      letterSpacing: "0.18em",
                      color: copiedPhone ? "#86EFAC" : "#C6A46A",
                      padding: "2px 4px",
                      transition: "color 0.2s ease",
                      flexShrink: 0,
                    }}
                  >
                    {copiedPhone ? "COPIED" : "COPY"}
                  </button>
                </div>
              </div>

              {/* Row 3: FOR */}
              <div>
                <span
                  style={{
                    display: "block",
                    fontFamily: "'Cinzel', serif",
                    fontSize: "8.5px",
                    letterSpacing: "0.26em",
                    color: "#C6A46A",
                    textTransform: "uppercase",
                    marginBottom: "8px",
                  }}
                >
                  FOR
                </span>
                <div
                  style={{
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: "clamp(13px, 1.15vw, 14.5px)",
                    color: "#F6EFDE",
                    lineHeight: 1.7,
                  }}
                >
                  <div>Acquisition enquiries</div>
                  <div>Partnership requests</div>
                </div>
              </div>
            </div>
          </div>

          {/* ══════ 2. RESPONSE TIME SECTION ══════ */}
          <div
            style={{
              border: "1px solid rgba(198, 164, 106, 0.28)",
              background: "rgba(10, 19, 29, 0.55)",
              backdropFilter: "blur(8px)",
              borderRadius: "2px",
              padding: "clamp(18px, 2.6vh, 26px) clamp(20px, 3.5vw, 36px)",
              display: "grid",
              gridTemplateColumns: "auto 1px 1fr",
              gap: "clamp(18px, 3vw, 32px)",
              alignItems: "center",
              boxShadow: "0 12px 36px rgba(0, 0, 0, 0.4)",
            }}
            className="hos-response-time-box"
          >
            {/* Left Label */}
            <div
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: "9.5px",
                letterSpacing: "0.26em",
                color: "#DFBA73",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                fontWeight: 600,
              }}
            >
              RESPONSE TIME
            </div>

            {/* Vertical Hairline Divider */}
            <div
              style={{
                width: "1px",
                height: "36px",
                backgroundColor: "rgba(198, 164, 106, 0.22)",
              }}
              className="hos-response-time-divider"
            />

            {/* Right Supporting Text: Poppins Italic */}
            <p
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontStyle: "italic",
                fontSize: "clamp(12px, 1.05vw, 13.5px)",
                color: "#C5CEE0",
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              We read and respond to every message personally. Please allow 48–72 hours for a
              considered response. All correspondence is received by the team directly.
            </p>
          </div>
        </motion.div>
      </main>

      {/* ── Discreet Prestigious Footer Note ── */}
      <footer
        className="hos-contact-footer"
        style={{
          position: "relative",
          zIndex: 2,
          textAlign: "center",
          marginTop: "clamp(24px, 4vh, 36px)",
        }}
      >
        <span
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: "8.5px",
            letterSpacing: "0.24em",
            color: "rgba(198, 164, 106, 0.4)",
            textTransform: "uppercase",
          }}
        >
          House of Swar • Atelier & Archive Desk
        </span>
      </footer>

      {/* Mobile Responsive Layout Styles */}
      <style jsx global>{`
        @media (max-width: 820px) {
          .hos-contact-main {
            transform: none !important;
          }
          .hos-contact-grid {
            grid-template-columns: 1fr !important;
            gap: 36px !important;
          }
          .hos-contact-divider {
            display: none !important;
          }
          .hos-response-time-box {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          .hos-response-time-divider {
            display: none !important;
          }
        }
        @media (max-width: 768px) {
          .hos-contact-root {
            background-image: url('/images/cs.png?v=2') !important;
            background-size: cover !important;
            background-position: center bottom !important;
            background-repeat: no-repeat !important;
            background-attachment: scroll !important;
            padding-top: calc(106px + env(safe-area-inset-top, 0px)) !important;
            padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px)) !important;
            justify-content: flex-start !important;
          }
          .hos-contact-main {
            padding-left: 22px !important;
            padding-right: 46px !important;
          }
          .hos-contact-grid {
            gap: 20px !important;
            margin-bottom: 22px !important;
          }
          .hos-contact-eyebrow-row {
            margin-bottom: 8px !important;
          }
          .hos-contact-heading {
            font-size: 3.15rem !important;
            margin-bottom: 10px !important;
          }
          .hos-contact-short-rule {
            margin-bottom: 12px !important;
          }
          .hos-contact-intro {
            font-size: 12px !important;
            line-height: 1.62 !important;
            max-width: 310px !important;
          }
          .hos-contact-detail-row {
            padding-bottom: 12px !important;
            margin-bottom: 12px !important;
            width: 100% !important;
          }
          .hos-contact-copy-row {
            padding-right: 4px !important;
            gap: 8px !important;
          }
          .hos-contact-copy-row a {
            font-size: 12.5px !important;
          }
          .hos-contact-copy-row button {
            display: none !important;
          }
          .hos-response-time-box {
            padding: 14px 16px !important;
            gap: 8px !important;
            background: rgba(10, 19, 29, 0.72) !important;
            backdrop-filter: blur(12px) !important;
            -webkit-backdrop-filter: blur(12px) !important;
          }
          .hos-response-time-box p {
            font-size: 11px !important;
            line-height: 1.56 !important;
          }
          .hos-contact-footer {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
