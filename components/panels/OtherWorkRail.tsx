"use client";

import { useRef, type CSSProperties, type FocusEvent } from "react";
import ImaginePanel from "./ImaginePanel";
import QluSearchPanel from "./QluSearchPanel";
import YoriPanel from "./YoriPanel";
import "./rail.css";

const CARDS = [QluSearchPanel, YoriPanel, ImaginePanel];

// Must match `animation-range: contain 8% contain 92%` in rail.css: the first and last card rest a little.
const SLIDE_STARTS_AT = 0.08;
const SLIDE_ENDS_AT = 0.92;

/**
 * "Other things I've built": the section pins and the visitor's own scroll slides the cards sideways (rail.css).
 * Nothing here moves the page on its own. The one exception is keyboard focus: tabbing into a card that is
 * still off to the side scrolls the page to the point where that card is in view.
 */
export default function OtherWorkRail() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  function bringFocusedCardIntoView(event: FocusEvent) {
    const section = sectionRef.current;
    const track = trackRef.current;
    const target = event.target as Element;
    if (!section || !track || !target.matches(":focus-visible")) return;
    const isPinned = track.getAnimations().length > 0;
    if (!isPinned) return;

    const cards = [...track.children];
    const cardIndex = cards.findIndex((card) => card.contains(target));
    if (cardIndex < 0) return;
    const cardBox = cards[cardIndex].getBoundingClientRect();
    const isCardAlreadyInView = cardBox.left >= 0 && cardBox.right <= window.innerWidth;
    if (isCardAlreadyInView) return;
    const pinLength = section.offsetHeight - window.innerHeight;
    const shareOfSlide = cardIndex / (CARDS.length - 1);
    const progress = SLIDE_STARTS_AT + (SLIDE_ENDS_AT - SLIDE_STARTS_AT) * shareOfSlide;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: sectionTop + pinLength * progress, behavior: "instant" });
  }

  return (
    <section
      ref={sectionRef}
      className="rail"
      aria-labelledby="rail-title"
      style={{ "--cards": CARDS.length } as CSSProperties}
      onFocus={bringFocusedCardIntoView}
    >
      <div className="rail-pin">
        <div className="wrap rail-head">
          <h3 id="rail-title" className="rail-title">Other things I&apos;ve built</h3>
          {/* rail.css shows the hint that matches the layout: pinned (scroll slides them) or a plain sideways scroller. */}
          <span className="rail-hint mono" data-layout="pinned">Keep scrolling, they slide past.</span>
          <span className="rail-hint mono" data-layout="scroller">Swipe or scroll sideways.</span>
          <span className="rail-progress" aria-hidden="true" />
        </div>
        <ul ref={trackRef} className="rail-track">
          {CARDS.map((Card, index) => (
            <li key={index}>
              <Card />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
