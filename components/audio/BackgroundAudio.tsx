"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const AUDIO_SRC = "/audio/swar-background.mp3"; // Trimmed losslessly to ZOOM0005.MP3 [06:07 – 11:09]
const TARGET_VOLUME = 0.9;

interface BackgroundAudioContextValue {
  isPlaying: boolean;
  hasEnded: boolean;
  startFromIntro: () => void;
  toggle: () => void;
}

const BackgroundAudioContext = createContext<BackgroundAudioContextValue | null>(null);

export function useBackgroundAudio(): BackgroundAudioContextValue {
  const ctx = useContext(BackgroundAudioContext);
  if (!ctx) {
    throw new Error("useBackgroundAudio must be used within BackgroundAudioProvider");
  }
  return ctx;
}

export function BackgroundAudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoStartRequestedRef = useRef(false);
  const pendingAutoplayRef = useRef(false);
  const userPausedRef = useRef(false);
  const hasEndedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);

  // Create a single persistent audio element for the entire site lifecycle
  // Uses autoStartRequestedRef so React Strict Mode mount -> unmount -> remount never drops autoplay
  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.volume = TARGET_VOLUME;
    audio.loop = false;
    audio.preload = "auto";

    let cancelled = false;

    const tryAutoPlay = () => {
      if (
        cancelled ||
        !autoStartRequestedRef.current ||
        userPausedRef.current ||
        hasEndedRef.current ||
        !audio.paused
      ) {
        return;
      }
      audio.volume = TARGET_VOLUME;
      audio
        .play()
        .then(() => {
          if (cancelled) return;
          pendingAutoplayRef.current = false;
          setIsPlaying(true);
        })
        .catch(() => {
          if (cancelled) return;
          // Browser blocked autoplay before user gesture — accurately show Play Audio
          pendingAutoplayRef.current = true;
          setIsPlaying(false);
        });
    };

    const onPlay = () => {
      if (cancelled) return;
      setIsPlaying(true);
      setHasEnded(false);
      hasEndedRef.current = false;
      pendingAutoplayRef.current = false;
    };

    const onPause = () => {
      if (cancelled) return;
      setIsPlaying(false);
    };

    const onEnded = () => {
      if (cancelled) return;
      setIsPlaying(false);
      setHasEnded(true);
      hasEndedRef.current = true;
      pendingAutoplayRef.current = false;
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("canplay", tryAutoPlay, { once: true });

    audioRef.current = audio;
    audio.load();

    // Attempt autoplay immediately if startFromIntro() already ran
    if (autoStartRequestedRef.current && !userPausedRef.current && !hasEndedRef.current) {
      tryAutoPlay();
    }

    return () => {
      cancelled = true;
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("canplay", tryAutoPlay);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
      // Intentionally preserve autoStartRequestedRef across Strict Mode remounts
    };
  }, []);

  // Retry playback on the first permitted user interaction if browser blocked autoplay
  useEffect(() => {
    const handleFirstInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-audio-control="true"]')) {
        return;
      }
      if (!pendingAutoplayRef.current || userPausedRef.current || hasEndedRef.current) {
        return;
      }
      const audio = audioRef.current;
      if (!audio) return;

      audio.volume = TARGET_VOLUME;
      audio
        .play()
        .then(() => {
          pendingAutoplayRef.current = false;
          setIsPlaying(true);
        })
        .catch(() => {
          // Browser still blocked autoplay — accurately reflect paused state
          setIsPlaying(false);
        });
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { passive: true });
    window.addEventListener("click", handleFirstInteraction, { passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { passive: true });
    window.addEventListener("touchstart", handleFirstInteraction, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
    };
  }, []);

  // Called immediately when the website opens / intro begins
  const startFromIntro = useCallback(() => {
    autoStartRequestedRef.current = true;
    if (userPausedRef.current || hasEndedRef.current) {
      return;
    }

    const audio = audioRef.current;
    if (!audio) {
      pendingAutoplayRef.current = true;
      return;
    }

    audio.volume = TARGET_VOLUME;
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          pendingAutoplayRef.current = false;
          setIsPlaying(true);
        })
        .catch(() => {
          // Browser blocked autoplay before user interaction — do not falsely show playing
          pendingAutoplayRef.current = true;
          setIsPlaying(false);
        });
    }
  }, []);

  // Instant one-tap toggle from any control across the site
  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userPausedRef.current = true;
      pendingAutoplayRef.current = false;
      audio.pause();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      pendingAutoplayRef.current = false;
      autoStartRequestedRef.current = true;
      if (hasEndedRef.current || audio.ended) {
        audio.currentTime = 0;
        hasEndedRef.current = false;
        setHasEnded(false);
      }
      audio.volume = TARGET_VOLUME;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, []);

  return (
    <BackgroundAudioContext.Provider
      value={{
        isPlaying,
        hasEnded,
        startFromIntro,
        toggle,
      }}
    >
      {children}
    </BackgroundAudioContext.Provider>
  );
}

function PlayIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M3 1.75L10 6L3 10.25V1.75Z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2.5" y="1.75" width="2.4" height="8.5" rx="0.5" fill="currentColor" />
      <rect x="7.1" y="1.75" width="2.4" height="8.5" rx="0.5" fill="currentColor" />
    </svg>
  );
}

interface AudioControlProps {
  variant: "intro-top" | "corner";
  visible?: boolean;
}

export function AudioControl({ variant, visible = true }: AudioControlProps) {
  const { isPlaying, toggle } = useBackgroundAudio();

  const handleToggle = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      toggle();
    },
    [toggle]
  );

  if (!visible) return null;

  if (variant === "intro-top") {
    return (
      <button
        type="button"
        data-audio-control="true"
        onClick={handleToggle}
        aria-label={isPlaying ? "Pause audio" : "Play audio"}
        aria-pressed={isPlaying}
        style={{
          position: "fixed",
          top: "36px",
          right: "32px",
          zIndex: 9990,
          display: "inline-flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          whiteSpace: "nowrap",
          cursor: "pointer",
          userSelect: "none",
          pointerEvents: "auto",
          fontFamily: "'Poppins', sans-serif",
          fontStyle: "italic",
          fontSize: "10.5px",
          fontWeight: 500,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          lineHeight: 1,
          color: isPlaying ? "#dfba73" : "#f5e6c8",
          backgroundColor: "rgba(10, 19, 29, 0.82)",
          border: isPlaying
            ? "1px solid rgba(223, 186, 115, 0.58)"
            : "1px solid rgba(245, 230, 200, 0.4)",
          borderRadius: "9999px",
          padding: "9px 16px",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.5)",
          opacity: 1,
          visibility: "visible",
          transition: "color 0.25s ease, border-color 0.25s ease, background-color 0.25s ease",
        }}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
        <span>{isPlaying ? "PAUSE AUDIO" : "PLAY AUDIO"}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        className="hos-audio-btn--corner"
        data-audio-control="true"
        onClick={handleToggle}
        aria-label={isPlaying ? "Pause audio" : "Play audio"}
        aria-pressed={isPlaying}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "28px",
          zIndex: 9990,
          display: "inline-flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          whiteSpace: "nowrap",
          cursor: "pointer",
          userSelect: "none",
          pointerEvents: "auto",
          fontFamily: "'Poppins', sans-serif",
          fontStyle: "italic",
          fontSize: "10px",
          fontWeight: 500,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          lineHeight: 1,
          color: isPlaying ? "#dfba73" : "#f5e6c8",
          backgroundColor: "rgba(10, 19, 29, 0.84)",
          border: isPlaying
            ? "1px solid rgba(223, 186, 115, 0.58)"
            : "1px solid rgba(245, 230, 200, 0.4)",
          borderRadius: "9999px",
          padding: "9px 15px",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.5)",
          opacity: 1,
          visibility: "visible",
          transition: "color 0.25s ease, border-color 0.25s ease, background-color 0.25s ease",
        }}
      >
        <span className="hos-audio-icon" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </span>
        <span className="hos-audio-label">{isPlaying ? "PAUSE AUDIO" : "PLAY AUDIO"}</span>
      </button>
      <style jsx>{`
        @media (max-width: 768px) {
          .hos-audio-btn--corner {
            width: 36px !important;
            height: 36px !important;
            padding: 0 !important;
            gap: 0 !important;
            border-radius: 9999px !important;
            bottom: calc(16px + env(safe-area-inset-bottom, 0px)) !important;
            right: calc(16px + env(safe-area-inset-right, 0px)) !important;
            box-shadow: 0 5px 16px rgba(0, 0, 0, 0.58) !important;
          }
          .hos-audio-label {
            display: none !important;
          }
          .hos-audio-icon {
            transform: scale(0.96);
          }
        }
      `}</style>
    </>
  );
}
