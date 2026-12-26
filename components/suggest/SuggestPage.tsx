"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface SuggestPageProps {
  onNavigate?: (section: string) => void;
}

export default function SuggestPage({ onNavigate }: SuggestPageProps) {
  const [suggestionText, setSuggestionText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = suggestionText.trim();
    if (!trimmed || trimmed.length < 5) {
      setErrorMessage("Please describe a cultural tradition, instrument, period, or story (at least 5 characters).");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suggestion_text: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not save your suggestion at this time.");
      }

      setIsSuccess(true);
    } catch (err: unknown) {
      console.error("[House of Swar] Suggestion submission failed:", err);
      setErrorMessage(
        err instanceof Error ? err.message : "An unexpected error occurred. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuggestionText("");
    setIsSuccess(false);
    setErrorMessage(null);
  };

  return (
    <div
      className="hos-suggest-root"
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
        paddingTop: "clamp(110px, 14vh, 150px)",
        paddingBottom: "clamp(30px, 4vh, 48px)",
        boxSizing: "border-box",
      }}
    >
      {/* ── Main Editorial Content Stage ── */}
      <main
        className="hos-suggest-main"
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: "1220px",
          width: "100%",
          margin: "0 auto",
          padding: "0 clamp(20px, 4vw, 40px)",
          boxSizing: "border-box",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* ══════ TWO-COLUMN EDITORIAL COMPOSITION ══════ */}
          <div
            className="hos-suggest-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) 440px",
              gap: "clamp(32px, 5vw, 68px)",
              alignItems: "start",
            }}
          >
            {/* ── LEFT COLUMN: INTRODUCTION ── */}
            <div className="hos-suggest-left">
              {/* CULTURAL DIRECTIONS gold label */}
              <div
                className="hos-suggest-eyebrow"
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
                  CULTURAL DIRECTIONS
                </span>
                <span
                  style={{
                    width: "44px",
                    height: "1px",
                    backgroundColor: "rgba(198, 164, 106, 0.45)",
                  }}
                />
              </div>

              {/* Main Heading: What should exist next? */}
              <h1
                className="hos-suggest-heading"
                style={{
                  fontFamily: "'Tangerine', cursive",
                  fontSize: "clamp(2.9rem, 4.1vw, 3.85rem)",
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  lineHeight: 1.08,
                  margin: "0 0 18px",
                  maxWidth: "560px",
                }}
              >
                <span style={{ color: "#F6EFDE" }}>What should </span>
                <span style={{ color: "#DFBA73" }}>exist next?</span>
              </h1>

              {/* Short fine gold divider below heading */}
              <div
                className="hos-suggest-rule"
                style={{
                  width: "56px",
                  height: "1px",
                  backgroundColor: "rgba(198, 164, 106, 0.55)",
                  marginBottom: "24px",
                }}
              />

              {/* First Supporting Paragraph */}
              <p
                className="hos-suggest-para"
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontSize: "clamp(13px, 1.15vw, 14.5px)",
                  color: "#C5CEE0",
                  lineHeight: 1.75,
                  maxWidth: "460px",
                  margin: "0 0 20px",
                }}
              >
                House of Swar is documenting India&apos;s classical music traditions one work at a
                time. The sequence of works is not predetermined - it is shaped by the
                conversations we have with collectors, scholars, and those who engage with our
                mission.
              </p>

              {/* Second Supporting Paragraph */}
              <p
                className="hos-suggest-para hos-suggest-para--last"
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontStyle: "italic",
                  fontSize: "clamp(13px, 1.15vw, 14.5px)",
                  color: "#C5CEE0",
                  lineHeight: 1.75,
                  maxWidth: "460px",
                  margin: 0,
                }}
              >
                If there is a tradition, an instrument, a period, a lineage, or a cultural story
                that you believe deserves documentation - tell us. We read every submission. We
                take these seriously.
              </p>
            </div>

            {/* ── RIGHT COLUMN: SUGGESTION FORM / CONFIRMATION ── */}
            <div className="hos-suggest-right">
              <AnimatePresence mode="wait">
                {!isSuccess ? (
                  <motion.form
                    key="suggest-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={handleSubmit}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {/* Section Label: YOUR SUGGESTION */}
                    <div
                      className="hos-suggest-form-label"
                      style={{
                        fontFamily: "'Cinzel', serif",
                        fontSize: "9px",
                        letterSpacing: "0.28em",
                        textTransform: "uppercase",
                        color: "#C6A46A",
                        fontWeight: 600,
                        marginBottom: "12px",
                      }}
                    >
                      YOUR SUGGESTION
                    </div>

                    {/* Error Notice */}
                    {errorMessage && (
                      <div
                        style={{
                          padding: "8px 12px",
                          backgroundColor: "rgba(239, 68, 68, 0.12)",
                          border: "1px solid rgba(239, 68, 68, 0.35)",
                          color: "#FCA5A5",
                          fontSize: "11.5px",
                          fontFamily: "'Poppins', sans-serif",
                          lineHeight: 1.45,
                          marginBottom: "12px",
                        }}
                      >
                        {errorMessage}
                      </div>
                    )}

                    {/* Textarea */}
                    <textarea
                      className="hos-suggest-textarea"
                      required
                      rows={5}
                      value={suggestionText}
                      onChange={(e) => setSuggestionText(e.target.value)}
                      placeholder="What cultural work should exist next? Describe a tradition, instrument, period, or story that deserves archival documentation..."
                      style={{
                        width: "100%",
                        backgroundColor: "rgba(10, 19, 29, 0.55)",
                        backdropFilter: "blur(6px)",
                        border: "1px solid rgba(198, 164, 106, 0.35)",
                        borderRadius: "2px",
                        padding: "16px",
                        color: "#F6EFDE",
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: "13px",
                        lineHeight: 1.65,
                        outline: "none",
                        resize: "vertical",
                        minHeight: "140px",
                        boxSizing: "border-box",
                        transition: "border-color 0.25s ease",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#DFBA73";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "rgba(198, 164, 106, 0.35)";
                      }}
                    />

                    {/* EXAMPLES LIST */}
                    <div className="hos-suggest-examples" style={{ marginTop: "18px", marginBottom: "22px" }}>
                      <div
                        style={{
                          fontFamily: "'Cinzel', serif",
                          fontSize: "8.5px",
                          letterSpacing: "0.22em",
                          textTransform: "uppercase",
                          color: "#C6A46A",
                          marginBottom: "8px",
                          fontWeight: 600,
                        }}
                      >
                        EXAMPLES
                      </div>

                      <ul
                        style={{
                          listStyle: "none",
                          padding: 0,
                          margin: 0,
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                        }}
                      >
                        {[
                          "The cultural geography of the sarod",
                          "Lineages of the Carnatic veena",
                          "History of the tabla in North India",
                        ].map((example) => (
                          <li
                            key={example}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "9px",
                              fontFamily: "'Poppins', sans-serif",
                              fontStyle: "italic",
                              fontSize: "12px",
                              color: "#C5CEE0",
                              lineHeight: 1.5,
                            }}
                          >
                            <span
                              style={{
                                color: "#C6A46A",
                                fontSize: "8px",
                                lineHeight: 1,
                              }}
                            >
                              ◆
                            </span>
                            <span>{example}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Submit Button */}
                    <button
                      className="hos-suggest-submit"
                      type="submit"
                      disabled={isSubmitting}
                      style={{
                        width: "100%",
                        padding: "13px 24px",
                        backgroundColor: "rgba(10, 19, 29, 0.7)",
                        border: "1.5px solid #C6A46A",
                        borderRadius: "2px",
                        color: "#DFBA73",
                        fontFamily: "'Cinzel', serif",
                        fontSize: "11px",
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        cursor: isSubmitting ? "not-allowed" : "pointer",
                        transition: "all 0.3s ease",
                        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)",
                      }}
                      onMouseEnter={(e) => {
                        if (!isSubmitting) {
                          e.currentTarget.style.backgroundColor = "rgba(198, 164, 106, 0.15)";
                          e.currentTarget.style.borderColor = "#DFBA73";
                          e.currentTarget.style.color = "#F6EFDE";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSubmitting) {
                          e.currentTarget.style.backgroundColor = "rgba(10, 19, 29, 0.7)";
                          e.currentTarget.style.borderColor = "#C6A46A";
                          e.currentTarget.style.color = "#DFBA73";
                        }
                      }}
                    >
                      {isSubmitting ? "RECORDING..." : "SUBMIT SUGGESTION →"}
                    </button>
                  </motion.form>
                ) : (
                  /* ══════ 7. SUBTLE SUCCESS CONFIRMATION ══════ */
                  <motion.div
                    key="suggest-success"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    style={{
                      border: "1px solid rgba(198, 164, 106, 0.35)",
                      background: "rgba(10, 19, 29, 0.65)",
                      backdropFilter: "blur(10px)",
                      padding: "clamp(24px, 4vh, 36px) clamp(20px, 3.5vw, 32px)",
                      borderRadius: "2px",
                      textAlign: "center",
                      boxShadow: "0 14px 40px rgba(0, 0, 0, 0.5)",
                    }}
                  >
                    <div
                      style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "50%",
                        border: "1px solid #C6A46A",
                        lineHeight: "32px",
                        fontSize: "13px",
                        color: "#DFBA73",
                        margin: "0 auto 12px",
                      }}
                    >
                      ✓
                    </div>

                    <h2
                      style={{
                        fontFamily: "'Tangerine', cursive",
                        fontSize: "clamp(2.6rem, 3.8vw, 3.4rem)",
                        fontWeight: 700,
                        color: "#dfba73",
                        letterSpacing: "0.02em",
                        margin: "0 0 10px",
                        lineHeight: 1.1,
                      }}
                    >
                      Your Thought Has Been Received
                    </h2>

                    <p
                      style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontStyle: "italic",
                        fontSize: "12.5px",
                        color: "#C5CEE0",
                        lineHeight: 1.7,
                        margin: "0 auto 24px",
                        maxWidth: "420px",
                      }}
                    >
                      Thank you for contributing to the future of India&apos;s musical heritage. Every
                      suggestion helps shape the stories we choose to preserve.
                    </p>

                    <button
                      type="button"
                      onClick={handleReset}
                      style={{
                        padding: "9px 22px",
                        background: "none",
                        border: "1px solid rgba(198, 164, 106, 0.4)",
                        color: "#C6A46A",
                        fontFamily: "'Cinzel', serif",
                        fontSize: "9px",
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                        transition: "all 0.25s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "#DFBA73";
                        e.currentTarget.style.color = "#DFBA73";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "rgba(198, 164, 106, 0.4)";
                        e.currentTarget.style.color = "#C6A46A";
                      }}
                    >
                      SUBMIT ANOTHER SUGGESTION
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </main>

      {/* ── Discreet Prestigious Footer Note ── */}
      <footer
        className="hos-suggest-footer"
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
          House of Swar • Cultural Archival Board
        </span>
      </footer>

      {/* Desktop & Mobile Responsive Layout Styles */}
      <style jsx global>{`
        .hos-suggest-left {
          padding-left: clamp(88px, 10vw, 150px);
          padding-top: clamp(44px, 7vh, 74px);
        }
        .hos-suggest-right {
          padding-top: clamp(44px, 7vh, 74px);
        }
        @media (max-width: 820px) {
          .hos-suggest-grid {
            grid-template-columns: 1fr !important;
            gap: 36px !important;
          }
          .hos-suggest-left {
            padding-left: 0;
            padding-top: 0;
          }
          .hos-suggest-right {
            padding-top: 0;
          }
        }
        @media (max-width: 768px) {
          .hos-suggest-root {
            background-image: url('/images/cs.png?v=2') !important;
            background-size: cover !important;
            background-position: center bottom !important;
            background-repeat: no-repeat !important;
            background-attachment: scroll !important;
            padding-top: calc(82px + env(safe-area-inset-top, 0px)) !important;
            padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px)) !important;
            justify-content: flex-start !important;
          }
          .hos-suggest-main {
            padding-left: 20px !important;
            padding-right: 46px !important;
          }
          .hos-suggest-grid {
            gap: 24px !important;
          }
          .hos-suggest-eyebrow {
            margin-bottom: 7px !important;
          }
          .hos-suggest-heading {
            font-size: 2.38rem !important;
            margin-bottom: 9px !important;
          }
          .hos-suggest-rule {
            margin-bottom: 12px !important;
          }
          .hos-suggest-para {
            font-size: 10.6px !important;
            line-height: 1.66 !important;
            margin-bottom: 13px !important;
          }
          .hos-suggest-para--last {
            margin-bottom: 0 !important;
          }
          .hos-suggest-form-label {
            margin-bottom: 7px !important;
            font-size: 8.5px !important;
          }
          .hos-suggest-textarea {
            width: 68% !important;
            min-height: 94px !important;
            padding: 9px 11px !important;
            font-size: 10.6px !important;
            line-height: 1.54 !important;
            background-color: rgba(10, 19, 29, 0.22) !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
          }
          .hos-suggest-examples {
            margin-top: 16px !important;
            margin-bottom: 18px !important;
          }
          .hos-suggest-examples ul {
            gap: 6px !important;
          }
          .hos-suggest-examples li {
            font-size: 10.4px !important;
            line-height: 1.46 !important;
          }
          .hos-suggest-submit {
            padding: 10px 18px !important;
            font-size: 9.5px !important;
          }
          .hos-suggest-footer {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
