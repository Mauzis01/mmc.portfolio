"use client";

import { useEffect, useRef } from "react";

// Pauses every CSS animation inside a section while it is off screen (globals.css › [data-offscreen]).
function usePauseOffscreenSections() {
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
}

// The page glow follows the pointer with a transform only; touch devices skip it entirely.
export default function Ambient() {
  const spotlightRef = useRef<HTMLDivElement>(null);
  usePauseOffscreenSections();

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    let pointer = { x: 0, y: 0 };

    function moveSpotlight() {
      frame = 0;
      spotlightRef.current?.style.setProperty("transform", `translate(${pointer.x}px, ${pointer.y}px)`);
    }

    function onPointerMove(event: PointerEvent) {
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(moveSpotlight);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={spotlightRef} className="spotlight" aria-hidden="true" />;
}
