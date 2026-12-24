"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// The word "Swar" written in various Indian scripts
const SCRIPTS = [
  { text: "स्वर",   lang: "Devanagari (Hindi)",   fontStyle: "normal" },
  { text: "ਸੁਰ",    lang: "Gurmukhi (Punjabi)",   fontStyle: "normal" },
  { text: "স্বর",   lang: "Bengali",               fontStyle: "normal" },
  { text: "સ્વર",   lang: "Gujarati",              fontStyle: "normal" },
  { text: "ಸ್ವರ",   lang: "Kannada",               fontStyle: "normal" },
  { text: "സ്വരം",  lang: "Malayalam",             fontStyle: "normal" },
  { text: "స్వరం",  lang: "Telugu",                fontStyle: "normal" },
  { text: "ஸ்வரம்", lang: "Tamil",                 fontStyle: "normal" },
  { text: "स्वर",   lang: "Sanskrit",              fontStyle: "normal" },
];

const DISPLAY_DURATION = 600; // ms per script (faster)
const TRANSITION_DURATION = 0.3; // seconds (faster)

interface Props {
  onComplete: () => void;
}

export function ScriptTransition({ onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"scripts" | "dissolve" | "done">("scripts");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (phase !== "scripts") return;

    timerRef.current = setTimeout(() => {
      if (index < SCRIPTS.length - 1) {
        setVisible(false);
        setTimeout(() => {
          setIndex((i) => i + 1);
          setVisible(true);
        }, TRANSITION_DURATION * 1000);
      } else {
        // Final script shown — begin dissolve into darkness
        setPhase("dissolve");
        setTimeout(() => {
          setPhase("done");
          onComplete();
        }, 2000);
      }
    }, DISPLAY_DURATION);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [index, phase, onComplete]);

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          key="script-container"
          className="absolute inset-0 flex flex-col items-center justify-center z-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "dissolve" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: phase === "dissolve" ? 2 : 1.2, ease: "easeInOut" }}
        >
          <AnimatePresence mode="wait">
            {visible && phase === "scripts" && (
              <motion.div
                key={`script-${index}`}
                className="flex flex-col items-center gap-7 select-none"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* The script glyph */}
                <span
                  className="block text-center"
                  style={{
                    fontSize: "clamp(3.6rem, 10vw, 7.2rem)",
                    lineHeight: 1.55,
                    paddingBottom: "0.28em",
                    transform: "translateY(-0.22em)",
                    fontFamily: "'Noto Sans', sans-serif",
                    color: "#fffbf0",
                    opacity: 0.95,
                    letterSpacing: "0.05em",
                    textShadow: "0 10px 30px rgba(0, 0, 0, 0.5), 0 0 50px rgba(197, 160, 89, 0.15)",
                    fontWeight: 300,
                  }}
                >
                  {SCRIPTS[index].text}
                </span>

                {/* Thin script name */}
                <span
                  className="block text-center tracking-[0.4em] uppercase"
                  style={{
                    fontSize: "clamp(0.6rem, 1.2vw, 0.75rem)",
                    fontFamily: "var(--font-inscribe)",
                    color: "#c5a059",
                    opacity: 0.7,
                  }}
                >
                  {SCRIPTS[index].lang}
                </span>

                {/* Thin divider line */}
                <motion.div
                  className="h-px"
                  style={{ background: "var(--brass-bright)", opacity: 0.5, boxShadow: "0 0 10px rgba(184,134,11,0.8)" }}
                  initial={{ width: 0 }}
                  animate={{ width: "80px" }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Very subtle ambient breath around text */}
          <div
            className="absolute pointer-events-none"
            style={{
              width: "40vw",
              height: "40vw",
              borderRadius: "50%",
              background: "radial-gradient(ellipse, rgba(184,134,11,0.06) 0%, transparent 70%)",
              animation: "breathe 3s ease-in-out infinite",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
