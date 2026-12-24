"use client";

import { useEffect, useRef, useState } from "react";

interface AudioTrack {
  src: string;
  volume: number;
  loop: boolean;
  label: string;
}

const TRACKS: AudioTrack[] = [
  {
    // ── PLACEHOLDER: Replace with actual ambient rain audio ──
    src: "/audio/rain-ambient.mp3",
    volume: 0.65, // Max volume exterior
    loop: true,
    label: "exterior",
  },
  {
    // ── PLACEHOLDER: Replace with actual distant birds / wind audio ──
    src: "/audio/birds-distant.mp3",
    volume: 0.25,
    loop: true,
    label: "exterior",
  },
  {
    // ── PLACEHOLDER: Replace with actual library silence/fireplace audio ──
    src: "/audio/library-ambience.mp3",
    volume: 0.5, // Max volume interior
    loop: true,
    label: "interior",
  }
];

interface Props {
  playing: boolean;
  fadeIn?: number; // seconds
  progress?: number; // global scroll progress 0 to 1
}

export function AmbientAudio({ playing, fadeIn = 3, progress = 0 }: Props) {
  const audioRefs = useRef<(HTMLAudioElement | null)[]>([]);
  const [userInteracted, setUserInteracted] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState<boolean[]>([]);

  // Detect user interaction for autoplay policy
  useEffect(() => {
    const handler = () => setUserInteracted(true);
    window.addEventListener("click", handler, { once: true });
    window.addEventListener("keydown", handler, { once: true });
    window.addEventListener("touchstart", handler, { once: true });
    window.addEventListener("wheel", handler, { once: true });
    return () => {
      window.removeEventListener("click", handler);
      window.removeEventListener("keydown", handler);
      window.removeEventListener("touchstart", handler);
      window.removeEventListener("wheel", handler);
    };
  }, []);

  // Initialize audio elements
  useEffect(() => {
    const els: HTMLAudioElement[] = [];
    const available: boolean[] = [];

    TRACKS.forEach((track, i) => {
      const audio = new Audio();
      audio.src = track.src;
      audio.loop = track.loop;
      audio.volume = 0;
      audio.preload = "none";

      // Check if audio file exists (graceful fallback)
      audio.addEventListener("error", () => {
        available[i] = false;
        setAudioAvailable([...available]);
      });
      audio.addEventListener("canplay", () => {
        available[i] = true;
        setAudioAvailable([...available]);
      });

      els.push(audio);
      audioRefs.current[i] = audio;
    });

    return () => {
      els.forEach((a) => {
        a.pause();
        a.src = "";
      });
    };
  }, []);

  // Play/pause with fade
  useEffect(() => {
    if (!userInteracted) return;

    TRACKS.forEach((track, i) => {
      const audio = audioRefs.current[i];
      if (!audio) return;

      if (playing) {
        audio.play().catch(() => {
          // Audio file not available — silent fallback
        });

        // Fade in
        const steps = 60;
        const stepDuration = (fadeIn * 1000) / steps;
        const targetVolume = track.volume;
        let step = 0;

        const fade = setInterval(() => {
          step++;
          if (audio) audio.volume = Math.min(targetVolume, (step / steps) * targetVolume);
          if (step >= steps) clearInterval(fade);
        }, stepDuration);

        return () => clearInterval(fade);
      } else {
        // Fade out
        const startVol = audio.volume;
        const steps = 30;
        const stepDuration = 50;
        let step = 0;

        const fade = setInterval(() => {
          step++;
          if (audio) audio.volume = Math.max(0, startVol * (1 - step / steps));
          if (step >= steps) {
            clearInterval(fade);
            audio?.pause();
          }
        }, stepDuration);

        return () => clearInterval(fade);
      }
    });
  }, [playing, userInteracted, fadeIn]);

  // Dynamic crossfading based on scroll progress
  useEffect(() => {
    if (!playing || !userInteracted) return;
    
    // progress > 0.2 means entering library.
    // Exterior fades out slowly, interior fades in
    const exteriorMultiplier = Math.max(0, 1 - (progress * 3)); // goes to 0 by progress 0.33
    const interiorMultiplier = progress < 0.2 ? 0 : Math.min(1, (progress - 0.2) * 5); // 1 by progress 0.4

    TRACKS.forEach((track, i) => {
      const audio = audioRefs.current[i];
      if (!audio) return;
      
      let currentTarget = track.volume;
      if (track.label === "exterior") {
        currentTarget *= exteriorMultiplier;
      } else if (track.label === "interior") {
        currentTarget *= interiorMultiplier;
      }
      
      // Smoothly adjust current volume towards target
      if (Math.abs(audio.volume - currentTarget) > 0.05) {
         audio.volume = currentTarget;
      }
    });
  }, [progress, playing, userInteracted]);

  // This component renders nothing — it's purely audio management
  // PLACEHOLDER NOTE: Add actual audio files to public/audio/
  return null;
}
