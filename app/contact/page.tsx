"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Navigation, NavSection } from "@/components/ui/Navigation";
import ContactPage from "@/components/contact/ContactPage";
import { CinematicCursor } from "@/components/ui/CinematicCursor";
import { AudioControl } from "@/components/audio/BackgroundAudio";

export default function ContactRoute() {
  const router = useRouter();

  const handleNavigate = (section: NavSection | string) => {
    if (section === "contact") return;
    if (section === "suggest") {
      router.push("/suggest");
      return;
    }
    router.push(`/?section=${section}`);
  };

  return (
    <>
      <CinematicCursor />
      <Navigation
        currentSection="contact"
        onNavigate={handleNavigate}
        visible={true}
      />
      <ContactPage onNavigate={handleNavigate} />
      <AudioControl variant="corner" visible={true} />
    </>
  );
}
