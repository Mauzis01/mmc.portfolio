"use client";

import { useEffect } from "react";

// Pauses every CSS animation inside a section while it is off screen (globals.css › [data-offscreen]).
export default function PauseOffscreenAnimations() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting);
      },
      { rootMargin: "100px 0px" },
    );
    document.querySelectorAll("main > header, main > section").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return null;
}
