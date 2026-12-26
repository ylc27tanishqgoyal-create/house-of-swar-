"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type ArchiveId = "journey-of-sitar" | "mayuri-veena";
type JourneyType = "community" | "archive";
type ScreenStep =
  | "intro"
  | "intent"
  | "details"
  | "community-q1"
  | "community-q2"
  | "community-confirmed"
  | "archive-confirmed";

export interface CollectibleArchive {
  id: ArchiveId;
  number: string;
  name: string;
  edition: string;
}

export const COLLECTIBLE_ARCHIVES: Record<ArchiveId, CollectibleArchive> = {
  "journey-of-sitar": {
    id: "journey-of-sitar",
    number: "Archive 001",
    name: "Journey of Sitar",
    edition: "Edition of 5",
  },
  "mayuri-veena": {
    id: "mayuri-veena",
    number: "Archive 002",
    name: "Mayuri Veena",
    edition: "Edition of 5",
  },
};

interface Props {
  initialArchive?: ArchiveId;
  onNavigate?: (section: string) => void;
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function isValidMobile(val: string): boolean {
  const trimmed = val.trim();
  const indianCore = trimmed
    .replace(/[\s\-\(\)]/g, "")
    .replace(/^(\+91|91|0)/, "");
  if (/^[6-9]\d{9}$/.test(indianCore)) return true;
  const digitsOnly = trimmed.replace(/[\s\-\(\)\.+]/g, "");
  return /^\d{7,15}$/.test(digitsOnly);
}

export default function ReserveArchivePage({ initialArchive }: Props) {
  // Multi-screen flow state
  const [step, setStep] = useState<ScreenStep>("intro");
  const [journey, setJourney] = useState<JourneyType | null>(
    initialArchive ? "archive" : null
  );

  // Shared personal details (preserved across back navigation)
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  // Journey A — Community responses
  const [musicConnection, setMusicConnection] = useState("");
  const [reasonForJoining, setReasonForJoining] = useState("");

  // Journey B — Archive selection (auto-captured when arriving from an archive page, defaults to Mayuri Veena / archive_002)
  const selectedArchiveId: "archive_001" | "archive_002" =
    initialArchive === "journey-of-sitar" ? "archive_001" : "archive_002";

  // UI & submission states
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const transitionStep = (next: ScreenStep) => {
    setErrorMessage(null);
    setStep(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Back navigation preserving all entered data & selected journey
  const handleBack = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    if (step === "intent") transitionStep("intro");
    else if (step === "details") transitionStep("intent");
    else if (step === "community-q1") transitionStep("details");
    else if (step === "community-q2") transitionStep("community-q1");
  };

  // Screen 2 -> Screen 3
  const handleContinueFromIntent = () => {
    if (!journey) {
      setErrorMessage("Please select how you would like to be part of the House.");
      return;
    }
    transitionStep("details");
  };

  // Screen 3 -> Branch to Journey A (Q1) or directly submit Journey B (Archive Enquiry)
  const handleContinueFromDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || submitLockRef.current) return;

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (!isValidMobile(mobileNumber)) {
      setErrorMessage("Please enter a valid mobile number.");
      return;
    }

    if (journey === "archive") {
      setErrorMessage(null);
      setIsSubmitting(true);
      submitLockRef.current = true;

      try {
        const response = await fetch("/api/swar-beloved/archive-enquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            mobileNumber: mobileNumber.trim(),
            archiveId: selectedArchiveId,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            data.error || "Could not submit your enquiry. Please try again."
          );
        }

        transitionStep("archive-confirmed");
      } catch (err: unknown) {
        console.error("[House of Swar] Archive enquiry submission failed:", err);
        const raw = err instanceof Error ? err.message : "";
        const isTechnical = !raw || raw.toLowerCase().includes("fetch");
        setErrorMessage(
          isTechnical
            ? "We could not record your enquiry right now. Please try again shortly."
            : raw
        );
      } finally {
        setIsSubmitting(false);
        submitLockRef.current = false;
      }
      return;
    }

    transitionStep("community-q1");
  };

  // Journey A: Screen 4 -> Screen 5
  const handleContinueFromQ1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!musicConnection.trim() || musicConnection.trim().length < 3) {
      setErrorMessage(
        "Please share a few words about your connection with Indian classical music."
      );
      return;
    }
    transitionStep("community-q2");
  };

  // Journey A: Screen 5 -> Supabase -> Screen 6
  const handleSubmitCommunityApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || submitLockRef.current) return;

    if (!reasonForJoining.trim() || reasonForJoining.trim().length < 3) {
      setErrorMessage(
        "Please share why you would like to be part of Swar Beloved."
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    submitLockRef.current = true;

    try {
      const response = await fetch("/api/swar-beloved/application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          mobileNumber: mobileNumber.trim(),
          musicConnection: musicConnection.trim(),
          reasonForJoining: reasonForJoining.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || "Could not submit your application. Please try again."
        );
      }

      transitionStep("community-confirmed");
    } catch (err: unknown) {
      console.error("[House of Swar] Community application submission failed:", err);
      const raw = err instanceof Error ? err.message : "";
      const isTechnical = !raw || raw.toLowerCase().includes("fetch");
      setErrorMessage(
        isTechnical
          ? "We could not record your application right now. Please try again shortly."
          : raw
      );
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  // Dynamic progress indicator reflecting the selected journey
  const getProgress = (): { current: number; total: number } | null => {
    if (
      step === "intro" ||
      step === "community-confirmed" ||
      step === "archive-confirmed"
    ) {
      return null;
    }
    const total = journey === "archive" ? 2 : 4;
    if (step === "intent") return { current: 1, total };
    if (step === "details") return { current: 2, total };
    if (step === "community-q1") return { current: 3, total: 4 };
    if (step === "community-q2") return { current: 4, total: 4 };
    return null;
  };

  const progress = getProgress();

  return (
    <div className="sb-root">
      <div className="sb-stage">
        {/* Subtle Top Bar: BACK + Progress Indicator (on interactive steps only) */}
        {progress && (
          <div className="sb-topbar">
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="sb-back-btn"
            >
              ← BACK
            </button>

            <div className="sb-progress" aria-label={`Step ${progress.current} of ${progress.total}`}>
              <span className="sb-progress-label">
                0{progress.current} / 0{progress.total}
              </span>
              <div className="sb-progress-track">
                <div
                  className="sb-progress-fill"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* ═══════════════════════════════════════════════════════════════
              SCREEN 1 — INTRODUCTION TO SWAR BELOVED
              ═══════════════════════════════════════════════════════════════ */}
          {step === "intro" && (
            <motion.div
              key="screen-intro"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "100%" }}
            >
              <section
                className="sb-screen sb-screen--centered sb-screen--intro"
                aria-label="Introduction to Swar Beloved"
              >
              <div className="sb-eyebrow-row">
                <span className="sb-eyebrow-rule" />
                <span className="sb-eyebrow">THE HOUSE OF SWAR COMMUNITY</span>
                <span className="sb-eyebrow-rule" />
              </div>

              <h1 className="sb-main-heading">Swar Beloved</h1>

              <div className="sb-intro-copy">
                <p className="sb-body-lead">
                  Swar Beloved is the community of House of Swar, bringing together those who share an appreciation for Indian classical music and the many worlds within it.
                </p>

                <p className="sb-body">
                  Indian classical music brings people together - through a melody that stays with you, a story that deserves to be heard, or a performance that leaves you moved.
                </p>

                <p className="sb-body">
                  Swar Beloved is a community for those who find meaning in this music and wish to experience more of the world around it.
                </p>

                <p className="sb-body sb-body--gold">
                  Whether you have spent a lifetime with Indian classical music or are only beginning to discover it, there is a place for you here.
                </p>
              </div>

              <div className="sb-divider" />

              <div className="sb-cta-block">
                <h2 className="sb-sub-heading">Join Swar Beloved</h2>
                <p className="sb-cta-supporting">
                  A place among those who share a love for{" "}
                  <br className="sb-mobile-br" />
                  the world of Indian classical music.
                </p>

                <button
                  type="button"
                  onClick={() => transitionStep("intent")}
                  className="sb-primary-btn"
                >
                  JOIN SWAR BELOVED →
                </button>
              </div>
              </section>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              SCREEN 2 — CHOOSE YOUR REASON FOR JOINING
              ═══════════════════════════════════════════════════════════════ */}
          {step === "intent" && (
            <motion.div
              key="screen-intent"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "100%" }}
            >
              <section
                className="sb-screen sb-screen--centered"
                aria-label="Choose your reason for joining"
              >
              <div className="sb-eyebrow-row">
                <span className="sb-eyebrow-rule" />
                <span className="sb-eyebrow">SWAR BELOVED</span>
                <span className="sb-eyebrow-rule" />
              </div>

              <h1 className="sb-main-heading sb-main-heading--md">
                What brings you to the House?
              </h1>

              <p className="sb-supporting">
                Tell us how you would like to be part of the House of Swar.
              </p>

              {errorMessage && (
                <div className="sb-error" role="alert">
                  {errorMessage}
                </div>
              )}

              <div className="sb-option-grid" role="radiogroup" aria-label="Reason for joining">
                <button
                  type="button"
                  role="radio"
                  aria-checked={journey === "community"}
                  onClick={() => {
                    setJourney("community");
                    setErrorMessage(null);
                  }}
                  className={`sb-option ${journey === "community" ? "sb-option--selected" : ""}`}
                >
                  <span className="sb-option-title">BE PART OF THE COMMUNITY</span>
                  <span className="sb-option-desc">
                    I wish to join Swar Beloved and be closer to the world of Indian classical music.
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={journey === "archive"}
                  onClick={() => {
                    setJourney("archive");
                    setErrorMessage(null);
                  }}
                  className={`sb-option ${journey === "archive" ? "sb-option--selected" : ""}`}
                >
                  <span className="sb-option-title">RESERVE AN ARCHIVE</span>
                  <span className="sb-option-desc">
                    I would like to know more about a House of Swar collectible and its acquisition.
                  </span>
                </button>
              </div>

              <div className="sb-actions">
                <button
                  type="button"
                  onClick={handleContinueFromIntent}
                  className="sb-primary-btn"
                >
                  CONTINUE →
                </button>
              </div>
              </section>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              SCREEN 3 — PERSONAL DETAILS (SHARED)
              ═══════════════════════════════════════════════════════════════ */}
          {step === "details" && (
            <motion.div
              key="screen-details"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "100%" }}
            >
              <section
                className="sb-screen sb-screen--form"
                aria-label="Personal details"
              >
              <div className="sb-eyebrow-row">
                <span className="sb-eyebrow-rule" />
                <span className="sb-eyebrow">
                  {journey === "archive" ? "RESERVE AN ARCHIVE" : "BE PART OF THE COMMUNITY"}
                </span>
                <span className="sb-eyebrow-rule" />
              </div>

              <h1 className="sb-main-heading sb-main-heading--md">
                A Little About You
              </h1>

              <p className="sb-supporting">
                Let us know who we are welcoming into the House.
              </p>

              <form onSubmit={handleContinueFromDetails} className="sb-form" noValidate>
                {errorMessage && (
                  <div className="sb-error" role="alert">
                    {errorMessage}
                  </div>
                )}

                <div className="sb-field">
                  <label htmlFor="sb-full-name" className="sb-label">
                    Full Name *
                  </label>
                  <input
                    id="sb-full-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    onFocus={() => setFocusedField("fullName")}
                    onBlur={() => setFocusedField(null)}
                    className={`sb-input ${focusedField === "fullName" ? "sb-input--focused" : ""}`}
                  />
                </div>

                <div className="sb-field-row">
                  <div className="sb-field">
                    <label htmlFor="sb-email" className="sb-label">
                      Email Address *
                    </label>
                    <input
                      id="sb-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      onFocus={() => setFocusedField("email")}
                      onBlur={() => setFocusedField(null)}
                      className={`sb-input ${focusedField === "email" ? "sb-input--focused" : ""}`}
                    />
                  </div>

                  <div className="sb-field">
                    <label htmlFor="sb-mobile" className="sb-label">
                      Mobile Number *
                    </label>
                    <input
                      id="sb-mobile"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      onFocus={() => setFocusedField("mobile")}
                      onBlur={() => setFocusedField(null)}
                      className={`sb-input ${focusedField === "mobile" ? "sb-input--focused" : ""}`}
                    />
                  </div>
                </div>

                <div className="sb-actions">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="sb-primary-btn"
                  >
                    {journey === "archive"
                      ? isSubmitting
                        ? "SUBMITTING..."
                        : "SUBMIT ENQUIRY →"
                      : "CONTINUE →"}
                  </button>
                </div>
              </form>
              </section>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              JOURNEY A · SCREEN 4 — QUESTION 1 (YOUR CONNECTION)
              ═══════════════════════════════════════════════════════════════ */}
          {step === "community-q1" && (
            <motion.div
              key="screen-community-q1"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "100%" }}
            >
              <section
                className="sb-screen sb-screen--form"
                aria-label="Your connection with Indian classical music"
              >
              <div className="sb-eyebrow-row">
                <span className="sb-eyebrow-rule" />
                <span className="sb-eyebrow">YOUR CONNECTION</span>
                <span className="sb-eyebrow-rule" />
              </div>

              <h1 className="sb-question-heading">
                Tell us about your connection with the world of Indian classical music.
              </h1>

              <p className="sb-supporting">
                It could be a lifelong relationship, a moment of discovery or an instant connection.
              </p>

              <form onSubmit={handleContinueFromQ1} className="sb-form" noValidate>
                {errorMessage && (
                  <div className="sb-error" role="alert">
                    {errorMessage}
                  </div>
                )}

                <div className="sb-field">
                  <label htmlFor="sb-music-connection" className="sb-sr-only">
                    Tell us about your connection with the world of Indian classical music.
                  </label>
                  <textarea
                    id="sb-music-connection"
                    required
                    rows={5}
                    placeholder="Share your reflection here..."
                    value={musicConnection}
                    onChange={(e) => {
                      setMusicConnection(e.target.value);
                      e.currentTarget.style.height = "auto";
                      e.currentTarget.style.height = `${Math.min(e.currentTarget.scrollHeight, 420)}px`;
                      if (errorMessage) setErrorMessage(null);
                    }}
                    onFocus={() => setFocusedField("musicConnection")}
                    onBlur={() => setFocusedField(null)}
                    className={`sb-textarea ${
                      focusedField === "musicConnection" ? "sb-input--focused" : ""
                    }`}
                  />
                </div>

                <div className="sb-actions">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="sb-primary-btn"
                  >
                    {journey === "archive"
                      ? isSubmitting
                        ? "SUBMITTING..."
                        : "SUBMIT ENQUIRY →"
                      : "CONTINUE →"}
                  </button>
                </div>
              </form>
              </section>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              JOURNEY A · SCREEN 5 — QUESTION 2 (YOUR PLACE IN THE HOUSE)
              ═══════════════════════════════════════════════════════════════ */}
          {step === "community-q2" && (
            <motion.div
              key="screen-community-q2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "100%" }}
            >
              <section
                className="sb-screen sb-screen--form"
                aria-label="Why you would like to be part of Swar Beloved"
              >
              <div className="sb-eyebrow-row">
                <span className="sb-eyebrow-rule" />
                <span className="sb-eyebrow">YOUR PLACE IN THE HOUSE</span>
                <span className="sb-eyebrow-rule" />
              </div>

              <h1 className="sb-question-heading">
                Why would you like to be part of Swar Beloved?
              </h1>

              <p className="sb-supporting">
                What would you hope to discover, experience or take away from being part of this community?
              </p>

              <form
                onSubmit={handleSubmitCommunityApplication}
                className="sb-form"
                noValidate
              >
                {errorMessage && (
                  <div className="sb-error" role="alert">
                    {errorMessage}
                  </div>
                )}

                <div className="sb-field">
                  <label htmlFor="sb-reason-joining" className="sb-sr-only">
                    Why would you like to be part of Swar Beloved?
                  </label>
                  <textarea
                    id="sb-reason-joining"
                    required
                    rows={5}
                    placeholder="Share your thoughts here..."
                    value={reasonForJoining}
                    onChange={(e) => {
                      setReasonForJoining(e.target.value);
                      e.currentTarget.style.height = "auto";
                      e.currentTarget.style.height = `${Math.min(e.currentTarget.scrollHeight, 420)}px`;
                      if (errorMessage) setErrorMessage(null);
                    }}
                    onFocus={() => setFocusedField("reasonForJoining")}
                    onBlur={() => setFocusedField(null)}
                    className={`sb-textarea ${
                      focusedField === "reasonForJoining" ? "sb-input--focused" : ""
                    }`}
                  />
                </div>

                <div className="sb-actions">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="sb-primary-btn"
                  >
                    {isSubmitting ? "SUBMITTING..." : "SUBMIT APPLICATION →"}
                  </button>
                </div>
              </form>
              </section>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              JOURNEY A · SCREEN 6 — COMMUNITY APPLICATION CONFIRMATION
              ═══════════════════════════════════════════════════════════════ */}
          {step === "community-confirmed" && (
            <motion.div
              key="screen-community-confirmed"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "100%" }}
            >
              <section
                className="sb-screen sb-screen--confirm"
                aria-label="Community application confirmation"
              >
              <div className="sb-eyebrow-row">
                <span className="sb-eyebrow-rule" />
                <span className="sb-eyebrow">SWAR BELOVED</span>
                <span className="sb-eyebrow-rule" />
              </div>

              <h1 className="sb-main-heading sb-main-heading--confirm">
                Thank You
                <br />
                for
                <br />
                Finding Your Way to Us
              </h1>

              <div className="sb-confirm-copy">
                <p className="sb-body-lead">
                  Thank you for expressing your interest in becoming part of Swar Beloved.
                </p>

                <p className="sb-body">
                  Our team will take the time to read your responses. Those selected for Swar Beloved, we will write to them by email with the outcome.
                </p>

                <div className="sb-divider sb-divider--sm" />

                <p className="sb-body sb-body--gold sb-confirm-closing">
                  We look forward to welcoming
                  <br className="sb-mobile-br" /> you into the House.
                </p>
              </div>
              </section>
            </motion.div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              JOURNEY B · ARCHIVE ENQUIRY CONFIRMATION
              ═══════════════════════════════════════════════════════════════ */}
          {step === "archive-confirmed" && (
            <motion.div
              key="screen-archive-confirmed"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "100%" }}
            >
              <section
                className="sb-screen sb-screen--confirm"
                aria-label="Archive enquiry confirmation"
              >
              <div className="sb-eyebrow-row">
                <span className="sb-eyebrow-rule" />
                <span className="sb-eyebrow">RESERVE AN ARCHIVE</span>
                <span className="sb-eyebrow-rule" />
              </div>

              <h1 className="sb-main-heading sb-main-heading--md">
                Thank You for Your Interest
              </h1>

              <div className="sb-confirm-copy">
                <p className="sb-body-lead">
                  Your enquiry has found its way to us.
                </p>

                <p className="sb-body">
                  A member of House of Swar will be in touch within 24 hours to share more about the collectible and guide you through the acquisition process.
                </p>

                <div className="sb-divider sb-divider--sm" />

                <p className="sb-body sb-body--gold sb-confirm-closing">
                  We look forward to continuing
                  <br className="sb-mobile-br" /> the conversation.
                </p>
              </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .sb-root {
          position: relative;
          min-height: 100vh;
          width: 100%;
          background-color: #0A131D;
          background-image: url('/images/ra.png?v=clean_final');
          background-size: cover;
          background-position: center top;
          background-repeat: no-repeat;
          background-attachment: fixed;
          color: #F6EFDE;
          padding-top: 80px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          overflow-x: clip;
        }
        .sb-mobile-br {
          display: none;
        }
        @media (max-width: 768px) {
          .sb-mobile-br {
            display: inline;
          }
          .sb-root {
            background-image: url('/images/sb.png?v=2') !important;
            background-size: cover !important;
            background-position: center bottom !important;
            background-repeat: no-repeat !important;
            background-attachment: scroll !important;
            padding-top: calc(74px + env(safe-area-inset-top, 0px)) !important;
            justify-content: flex-start !important;
          }
          .sb-stage {
            min-height: auto !important;
            justify-content: flex-start !important;
            padding: 18px 26px calc(38px + env(safe-area-inset-bottom, 0px)) !important;
          }
          .sb-eyebrow-row {
            margin-bottom: 14px !important;
          }
          .sb-main-heading {
            font-size: 2.5rem !important;
            margin-bottom: 16px !important;
          }
          .sb-intro-copy {
            gap: 13px !important;
            max-width: 318px !important;
          }
          .sb-body-lead {
            font-size: 0.73rem !important;
            line-height: 1.7 !important;
          }
          .sb-body {
            font-size: 0.69rem !important;
            line-height: 1.7 !important;
          }
          .sb-divider {
            margin: 22px auto 20px !important;
          }
          .sb-sub-heading {
            font-size: 1.9rem !important;
            margin-bottom: 8px !important;
          }
          .sb-cta-supporting {
            font-size: 0.74rem !important;
            line-height: 1.65 !important;
            max-width: 280px !important;
            margin: 0 auto 18px !important;
          }
          .sb-primary-btn {
            margin-bottom: 8px !important;
            font-size: 9.5px !important;
            padding: 12px 24px !important;
          }
          /* Consistent subtle ~6–9% reduction across all mobile questionnaire screens */
          .sb-main-heading--md {
            font-size: 2.2rem !important;
            margin-bottom: 10px !important;
          }
          .sb-main-heading--confirm {
            font-size: 1.92rem !important;
          }
          .sb-question-heading {
            font-size: 1.88rem !important;
            margin-bottom: 10px !important;
          }
          .sb-option-title {
            font-size: 10px !important;
            letter-spacing: 0.19em !important;
          }
          .sb-option-desc {
            font-size: 0.78rem !important;
            line-height: 1.62 !important;
          }
          .sb-archive-meta {
            font-size: 9px !important;
          }
          .sb-archive-name {
            font-size: 1.9rem !important;
          }
          .sb-supporting {
            font-size: 0.76rem !important;
            line-height: 1.65 !important;
            margin-bottom: 18px !important;
          }
          .sb-label {
            font-size: 9.2px !important;
          }
          .sb-input,
          .sb-textarea {
            font-size: 12px !important;
          }
          .sb-back-btn {
            font-size: 9.5px !important;
          }
          .sb-progress-label {
            font-size: 9px !important;
          }
          /* Thank-you confirmation screens — centered & clear of bottom-right painting */
          .sb-screen--confirm {
            align-items: center !important;
            justify-content: center !important;
            text-align: center !important;
            max-width: 318px !important;
            min-height: calc(100dvh - 140px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)) !important;
            margin: 0 auto !important;
            padding: 40px 0 calc(64px + env(safe-area-inset-bottom, 0px)) !important;
          }
          .sb-screen--confirm .sb-eyebrow-row {
            justify-content: center !important;
            margin-left: auto !important;
            margin-right: auto !important;
            margin-bottom: 18px !important;
          }
          .sb-screen--confirm .sb-main-heading--confirm {
            font-size: 2.05rem !important;
            line-height: 1.24 !important;
            text-align: center !important;
            margin: 0 auto 20px !important;
          }
          .sb-screen--confirm .sb-main-heading--md {
            font-size: 2.2rem !important;
            text-align: center !important;
            margin: 0 auto 20px !important;
          }
          .sb-screen--confirm .sb-confirm-copy {
            width: 100% !important;
            max-width: 296px !important;
            align-items: center !important;
            text-align: center !important;
            margin: 0 auto !important;
            gap: 16px !important;
          }
          .sb-screen--confirm .sb-confirm-copy .sb-body-lead,
          .sb-screen--confirm .sb-confirm-copy .sb-body {
            text-align: center !important;
            margin-left: auto !important;
            margin-right: auto !important;
          }
          .sb-screen--confirm .sb-divider--sm {
            margin: 8px auto !important;
          }
          .sb-screen--confirm .sb-confirm-closing {
            max-width: 250px !important;
            text-align: center !important;
            margin-left: auto !important;
            margin-right: auto !important;
            line-height: 1.75 !important;
          }
        }
        .sb-stage {
          width: 100%;
          max-width: 780px;
          min-height: calc(100vh - 80px);
          margin: 0 auto;
          padding: clamp(28px, 4.5vh, 52px) clamp(20px, 4vw, 40px) clamp(40px, 6vh, 64px);
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
        }
        .sb-topbar {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: clamp(28px, 4.5vh, 44px);
        }
        .sb-back-btn {
          background: transparent;
          border: none;
          padding: 6px 0;
          color: rgba(246, 239, 222, 0.72);
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 10.5px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          cursor: pointer;
          transition: color 0.25s ease, transform 0.25s ease;
        }
        .sb-back-btn:hover:not(:disabled) {
          color: #dfba73;
          transform: translateX(-3px);
        }
        .sb-back-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .sb-progress {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .sb-progress-label {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 10px;
          letter-spacing: 0.22em;
          color: rgba(246, 239, 222, 0.72);
        }
        .sb-progress-track {
          width: 68px;
          height: 1px;
          background: rgba(223, 186, 115, 0.22);
          overflow: hidden;
        }
        .sb-progress-fill {
          height: 100%;
          background: #dfba73;
          transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .sb-screen {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .sb-screen--confirm {
          max-width: 660px;
          margin: 0 auto;
          padding: 0 0 clamp(64px, 11vh, 110px);
        }
        @media (min-width: 769px) {
          .sb-screen--confirm {
            padding: 0;
          }
        }
        .sb-screen--confirm .sb-eyebrow-row {
          margin-bottom: clamp(28px, 4.2vh, 42px);
        }
        .sb-screen--confirm .sb-main-heading--md {
          font-size: clamp(2.85rem, 4.4vw, 3.85rem);
          margin-bottom: clamp(26px, 4vh, 38px);
        }
        .sb-screen--confirm .sb-main-heading--confirm {
          font-size: clamp(2.55rem, 3.7vw, 3.3rem);
          line-height: 1.24;
          margin-bottom: clamp(30px, 4.4vh, 42px);
        }
        .sb-screen--confirm .sb-confirm-copy {
          max-width: 570px;
          gap: clamp(26px, 3.8vh, 36px);
          margin-top: 12px;
        }
        .sb-screen--confirm .sb-body-lead {
          font-size: clamp(0.98rem, 1.12vw, 1.08rem);
          line-height: 1.88;
        }
        .sb-screen--confirm .sb-body {
          font-size: clamp(0.94rem, 1.06vw, 1.02rem);
          line-height: 1.9;
        }
        .sb-screen--confirm .sb-divider--sm {
          margin: clamp(12px, 1.8vh, 18px) auto;
        }
        .sb-eyebrow-row {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin-bottom: clamp(14px, 2vh, 20px);
        }
        .sb-eyebrow-rule {
          width: 30px;
          height: 1px;
          background: rgba(223, 186, 115, 0.45);
        }
        .sb-eyebrow {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 10px;
          letter-spacing: 0.26em;
          text-transform: uppercase;
          color: #F6EFDE;
          font-weight: 500;
        }
        .sb-main-heading {
          font-family: 'Tangerine', cursive;
          font-weight: 700;
          font-size: clamp(2.9rem, 4.8vw, 4.2rem);
          line-height: 1.04;
          color: #dfba73;
          margin: 0 0 clamp(16px, 2.4vh, 24px);
          text-shadow: 0 4px 24px rgba(0, 0, 0, 0.65), 0 0 36px rgba(223, 186, 115, 0.14);
        }
        .sb-main-heading--md {
          font-size: clamp(2.45rem, 3.9vw, 3.4rem);
          margin-bottom: clamp(10px, 1.8vh, 16px);
        }
        .sb-main-heading--confirm {
          font-size: clamp(2.1rem, 3.1vw, 2.75rem);
          line-height: 1.22;
          margin-bottom: clamp(18px, 2.6vh, 26px);
        }
        .sb-question-heading {
          font-family: 'Tangerine', cursive;
          font-weight: 700;
          font-size: clamp(2.1rem, 3.2vw, 2.85rem);
          line-height: 1.12;
          color: #dfba73;
          margin: 0 0 clamp(12px, 2vh, 18px);
          max-width: 640px;
          text-shadow: 0 4px 24px rgba(0, 0, 0, 0.65), 0 0 36px rgba(223, 186, 115, 0.14);
        }
        .sb-sub-heading {
          font-family: 'Tangerine', cursive;
          font-weight: 700;
          font-size: clamp(1.95rem, 2.9vw, 2.55rem);
          line-height: 1.06;
          color: #dfba73;
          margin: 0 0 6px;
          text-shadow: 0 2px 18px rgba(0, 0, 0, 0.6);
        }
        .sb-intro-copy {
          max-width: 580px;
          display: flex;
          flex-direction: column;
          gap: clamp(11px, 1.6vh, 16px);
        }
        .sb-confirm-copy {
          max-width: 510px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: clamp(14px, 2.1vh, 19px);
          margin-top: 8px;
        }
        .sb-body-lead {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.86rem, 0.96vw, 0.94rem);
          line-height: 1.82;
          color: #F6EFDE;
          font-weight: 300;
          margin: 0;
        }
        .sb-body {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.82rem, 0.92vw, 0.9rem);
          line-height: 1.84;
          color: #C2CBD6;
          font-weight: 300;
          margin: 0;
        }
        .sb-body--gold {
          color: #dfba73;
        }
        .sb-supporting {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.82rem, 0.94vw, 0.9rem);
          line-height: 1.75;
          color: #C2CBD6;
          font-weight: 300;
          margin: 0 auto clamp(24px, 3.6vh, 36px);
          max-width: 520px;
        }
        .sb-divider {
          width: 64px;
          height: 1px;
          background: linear-gradient(to right, transparent, rgba(223, 186, 115, 0.5), transparent);
          margin: clamp(22px, 3.2vh, 32px) auto;
        }
        .sb-divider--sm {
          width: 48px;
          margin: 4px auto;
        }
        .sb-cta-block {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .sb-cta-supporting {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.88rem, 1vw, 0.96rem);
          line-height: 1.7;
          color: #C2CBD6;
          font-weight: 300;
          margin: 0 0 clamp(20px, 3vh, 28px);
          max-width: 500px;
        }
        .sb-screen--intro .sb-main-heading {
          font-size: clamp(3.25rem, 5.2vw, 4.55rem);
        }
        .sb-screen--intro .sb-intro-copy {
          max-width: 630px;
        }
        .sb-screen--intro .sb-body-lead {
          font-size: clamp(0.95rem, 1.06vw, 1.03rem);
        }
        .sb-screen--intro .sb-body {
          font-size: clamp(0.91rem, 1.01vw, 0.99rem);
        }
        .sb-screen--intro .sb-sub-heading {
          font-size: clamp(2.15rem, 3.2vw, 2.8rem);
        }
        .sb-screen--intro .sb-cta-supporting {
          font-size: clamp(0.92rem, 1.02vw, 1rem);
          max-width: 540px;
        }
        .sb-option-grid {
          width: 100%;
          max-width: 680px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(16px, 2.5vw, 24px);
          margin: 0 auto;
        }
        .sb-option {
          background: rgba(10, 19, 29, 0.52);
          border: 1px solid rgba(223, 186, 115, 0.26);
          border-radius: 2px;
          padding: clamp(22px, 3.2vh, 30px) clamp(18px, 2.4vw, 26px);
          text-align: left;
          cursor: pointer;
          outline: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
          transition: border-color 0.25s ease, background 0.25s ease, box-shadow 0.25s ease;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
        }
        .sb-option:hover {
          border-color: rgba(223, 186, 115, 0.58);
          background: rgba(13, 27, 42, 0.68);
        }
        .sb-option--selected {
          border: 1.5px solid #dfba73;
          background: linear-gradient(
            180deg,
            rgba(223, 186, 115, 0.15) 0%,
            rgba(10, 19, 29, 0.72) 100%
          );
          box-shadow: 0 0 32px rgba(223, 186, 115, 0.16), inset 0 0 18px rgba(223, 186, 115, 0.05);
        }
        .sb-option--archive {
          text-align: center;
          align-items: center;
          gap: 6px;
          padding: clamp(20px, 3vh, 28px) clamp(16px, 2vw, 24px);
        }
        .sb-option-title {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 11px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #dfba73;
          font-weight: 500;
        }
        .sb-option-desc {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.86rem, 0.98vw, 0.94rem);
          line-height: 1.72;
          color: #F6EFDE;
          font-weight: 300;
        }
        .sb-archive-meta {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 10px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #F6EFDE;
          font-weight: 500;
        }
        .sb-archive-name {
          font-family: 'Tangerine', cursive;
          font-weight: 700;
          font-size: clamp(2.1rem, 3vw, 2.75rem);
          line-height: 1.08;
          color: #dfba73;
        }
        .sb-form,
        .sb-archive-form {
          width: 100%;
          max-width: 640px;
          display: flex;
          flex-direction: column;
          gap: clamp(22px, 3vh, 30px);
          text-align: left;
        }
        .sb-archive-form {
          max-width: 680px;
        }
        .sb-field-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(20px, 3vw, 32px);
        }
        .sb-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .sb-label {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 10px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(246, 239, 222, 0.8);
          font-weight: 500;
        }
        .sb-input,
        .sb-textarea {
          width: 100%;
          background: rgba(10, 19, 29, 0.42);
          border: none;
          border-bottom: 1px solid rgba(223, 186, 115, 0.34);
          color: #F6EFDE;
          padding: 10px 4px;
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 13px;
          font-weight: 300;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.25s ease, background 0.25s ease;
        }
        .sb-input:-webkit-autofill,
        .sb-input:-webkit-autofill:hover,
        .sb-input:-webkit-autofill:focus,
        .sb-input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 1000px #0A131D inset !important;
          box-shadow: 0 0 0 1000px #0A131D inset !important;
          -webkit-text-fill-color: #F6EFDE !important;
          caret-color: #F6EFDE !important;
          font-family: 'Poppins', sans-serif !important;
          font-style: italic !important;
          border-bottom: 1px solid rgba(223, 186, 115, 0.34) !important;
          transition: background-color 9999s ease-in-out 0s;
        }
        .sb-input:autofill,
        .sb-input:autofill:hover,
        .sb-input:autofill:focus {
          box-shadow: 0 0 0 1000px #0A131D inset !important;
          -webkit-text-fill-color: #F6EFDE !important;
          font-family: 'Poppins', sans-serif !important;
          font-style: italic !important;
          border-bottom: 1px solid rgba(223, 186, 115, 0.34) !important;
        }
        .sb-textarea {
          background: rgba(10, 19, 29, 0.55);
          border: 1px solid rgba(223, 186, 115, 0.28);
          border-radius: 2px;
          padding: 16px 18px;
          line-height: 1.78;
          resize: vertical;
          min-height: 148px;
          max-height: 420px;
          overflow-y: auto;
        }
        .sb-input::placeholder,
        .sb-textarea::placeholder {
          color: rgba(194, 203, 214, 0.48);
        }
        .sb-input--focused {
          border-color: #dfba73;
          background: rgba(13, 27, 42, 0.62);
        }
        .sb-actions {
          display: flex;
          justify-content: center;
          margin-top: clamp(24px, 3.6vh, 36px);
          width: 100%;
        }
        .sb-primary-btn {
          padding: 14px 40px;
          background: rgba(10, 19, 29, 0.78);
          border: 1.5px solid #dfba73;
          border-radius: 2px;
          color: #F6EFDE;
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.28s ease, color 0.28s ease, border-color 0.28s ease;
          box-shadow: 0 8px 28px rgba(0, 0, 0, 0.5);
        }
        .sb-primary-btn:hover:not(:disabled) {
          background: #dfba73;
          color: #0A131D;
        }
        .sb-primary-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .sb-error {
          width: 100%;
          max-width: 640px;
          margin: 0 auto 12px;
          padding: 11px 16px;
          background: rgba(127, 29, 29, 0.28);
          border: 1px solid rgba(248, 113, 113, 0.42);
          border-radius: 2px;
          color: #FECACA;
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 12.5px;
          line-height: 1.55;
          text-align: center;
        }
        .sb-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }

        @media (max-width: 720px) {
          .sb-option-grid,
          .sb-field-row {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .sb-primary-btn {
            width: 100%;
            padding: 14px 24px;
          }
        }
      `}</style>
    </div>
  );
}
