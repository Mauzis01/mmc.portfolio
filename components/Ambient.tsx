"use client";

import { useEffect, useRef } from "react";

// One pointer listener drives the page glow and the card border glow; touch devices skip it entirely.
export default function Ambient() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    let lastEvent: PointerEvent | null = null;

    function paintPointer() {
      frame = 0;
      if (!lastEvent) return;
      const { clientX, clientY, target } = lastEvent;
      const card = (target as Element | null)?.closest?.<HTMLElement>(".card");
      const cardBox = card?.getBoundingClientRect(); // read layout before any writes

      spotlightRef.current?.style.setProperty("transform", `translate(${clientX}px, ${clientY}px)`);
      if (!card || !cardBox) return;
      card.style.setProperty("--mx", `${clientX - cardBox.left}px`);
      card.style.setProperty("--my", `${clientY - cardBox.top}px`);
    }

    function onPointerMove(event: PointerEvent) {
      lastEvent = event;
      if (!frame) frame = requestAnimationFrame(paintPointer);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={spotlightRef} className="spotlight" aria-hidden="true" />;
}
