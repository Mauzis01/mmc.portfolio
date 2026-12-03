"use client";

import { useEffect } from "react";

// One listener drives every pointer effect on the page, so we pay for it once.
export default function Ambient() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let lastEvent: PointerEvent | null = null;

    function paintPointer() {
      frame = 0;
      if (!lastEvent) return;
      root.style.setProperty("--x", `${lastEvent.clientX}px`);
      root.style.setProperty("--y", `${lastEvent.clientY}px`);

      const card = (lastEvent.target as Element | null)?.closest?.<HTMLElement>(".card");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${lastEvent.clientX - box.left}px`);
      card.style.setProperty("--my", `${lastEvent.clientY - box.top}px`);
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

  return <div className="spotlight" aria-hidden="true" />;
}
