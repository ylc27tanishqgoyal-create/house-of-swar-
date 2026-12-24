"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Navigation, NavSection } from "@/components/ui/Navigation";
import ReserveArchivePage from "@/components/reserve/ReserveArchivePage";
import { CinematicCursor } from "@/components/ui/CinematicCursor";
import { AudioControl } from "@/components/audio/BackgroundAudio";

function ReserveRouteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const archiveParam = searchParams.get("archive");
  const initialArchive: "journey-of-sitar" | "mayuri-veena" | undefined =
    archiveParam === "mayuri-veena"
      ? "mayuri-veena"
      : archiveParam === "journey-of-sitar"
        ? "journey-of-sitar"
        : undefined;

  const handleNavigate = (section: NavSection | string) => {
    if (section === "archive") return;
    if (section === "contact") {
      router.push("/contact");
      return;
    }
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
        currentSection="archive"
        onNavigate={handleNavigate}
        visible={true}
      />
      <ReserveArchivePage
        initialArchive={initialArchive}
        onNavigate={handleNavigate}
      />
      <AudioControl variant="corner" visible={true} />
    </>
  );
}

export default function ReserveRoute() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", backgroundColor: "#0A131D" }} />
      }
    >
      <ReserveRouteInner />
    </Suspense>
  );
}
