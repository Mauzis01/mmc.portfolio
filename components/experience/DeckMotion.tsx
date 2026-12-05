"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

const MAX_TILT_DEGREES = 12;

/**
 * The deck's list element plus its two bits of behaviour:
 * the tilt card leans toward the mouse, and on phones the card snapped to the centre is marked `data-active`
 * so deck.css can play its effect without a hover.
 */
export default function DeckMotion({ children }: { children: ReactNode }) {
  const deckRef = useRef<HTMLOListElement>(null);
  const tilt = useRef<{ card: HTMLElement | null; frame: number; x: number; y: number }>({ card: null, frame: 0, x: 0, y: 0 });

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // deck.css turns the deck into a scroll-snap carousel on narrow screens; only then does "centred" mean anything.
        const isCarousel = getComputedStyle(deck).scrollSnapType !== "none";
        for (const entry of entries) entry.target.toggleAttribute("data-active", isCarousel && entry.intersectionRatio >= 0.6);
      },
      { root: deck, threshold: 0.6 },
    );
    for (const slot of deck.children) observer.observe(slot);
    // Widening past the carousel crosses no threshold, so the centred card would keep its effect forever.
    const carouselQuery = matchMedia("(max-width: 900px)");
    const clearCentredCard = () => {
      if (!carouselQuery.matches) for (const slot of deck.children) slot.removeAttribute("data-active");
    };
    carouselQuery.addEventListener("change", clearCentredCard);
    return () => {
      observer.disconnect();
      carouselQuery.removeEventListener("change", clearCentredCard);
      cancelAnimationFrame(tilt.current.frame);
    };
  }, []);

  function leanTowardPointer() {
    const { card, x, y } = tilt.current;
    tilt.current.frame = 0;
    if (!card?.parentElement) return;
    // Measure the slot, not the card: the slot does not move while the card leans.
    const slot = card.parentElement.getBoundingClientRect();
    const across = (x - slot.left) / slot.width - 0.5;
    const down = (y - slot.top) / slot.height - 0.5;
    card.style.transform = `rotateX(${(-down * MAX_TILT_DEGREES).toFixed(2)}deg) rotateY(${(across * MAX_TILT_DEGREES).toFixed(2)}deg)`;
  }

  function standUpright() {
    cancelAnimationFrame(tilt.current.frame);
    tilt.current.card?.style.removeProperty("transform");
    tilt.current = { card: null, frame: 0, x: 0, y: 0 };
  }

  function onPointerMove(event: PointerEvent<HTMLOListElement>) {
    if (event.pointerType !== "mouse") return;
    const card = (event.target as HTMLElement).closest<HTMLElement>('.deck-slot')?.querySelector<HTMLElement>('[data-effect="tilt"]');
    if (!card) return standUpright();
    tilt.current = { ...tilt.current, card, x: event.clientX, y: event.clientY };
    if (!tilt.current.frame) tilt.current.frame = requestAnimationFrame(leanTowardPointer);
  }

  return (
    <ol ref={deckRef} className="deck reveal" data-lenis-prevent-horizontal onPointerMove={onPointerMove} onPointerLeave={standUpright}>
      {children}
    </ol>
  );
}
