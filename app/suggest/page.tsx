"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Navigation, NavSection } from "@/components/ui/Navigation";
import SuggestPage from "@/components/suggest/SuggestPage";
import { CinematicCursor } from "@/components/ui/CinematicCursor";
import { AudioControl } from "@/components/audio/BackgroundAudio";

export default function SuggestRoute() {
  const router = useRouter();

  const handleNavigate = (section: NavSection | string) => {
    if (section === "suggest") return;
    if (section === "contact") {
      router.push("/contact");
      return;
    }
    router.push(`/?section=${section}`);
  };

  return (
    <>
      <CinematicCursor />
      <Navigation
        currentSection="suggest"
        onNavigate={handleNavigate}
        visible={true}
      />
      <SuggestPage onNavigate={handleNavigate} />
      <AudioControl variant="corner" visible={true} />
    </>
  );
}
