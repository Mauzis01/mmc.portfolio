"use client";

import { useEffect, useRef, useState } from "react";
import type { ActionStep } from "@/app/case-studies";
import StepGraphic from "./StepGraphic";

/**
 * Numbered steps. With graphics, wide screens get one sticky graphic that follows the step being read;
 * phones (and any browser before JavaScript runs) show each graphic above its own step, so nothing is ever hidden.
 */
export default function ActionStepper({ steps }: { steps: ActionStep[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFollowingScroll, setIsFollowingScroll] = useState(false);
  const hasGraphics = steps.some((step) => step.graphic);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !hasGraphics) return;
    setIsFollowingScroll(true);
    const stepElements = Array.from(list.children);
    // A step is "being read" while it crosses the middle band of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveIndex(stepElements.indexOf(entry.target));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [hasGraphics]);

  return (
    <div className="cs-action" data-following-scroll={isFollowingScroll}>
      <ol className="cs-steps" ref={listRef}>
        {steps.map((step, index) => (
          <li key={step.title} className="cs-step" data-active={index === activeIndex}>
            {step.graphic && (
              <div className="cs-step-graphic on-surface">
                <StepGraphic name={step.graphic} />
              </div>
            )}
            <span className="cs-step-number mono">{String(index + 1).padStart(2, "0")}</span>
            <h3>{step.title}</h3>
            <p>{step.detail}</p>
          </li>
        ))}
      </ol>

      {hasGraphics && (
        <div className="cs-sticky">
          <div className="cs-sticky-stack on-surface">
            {steps.map((step, index) => (
              <div key={step.title} className="cs-sticky-graphic" data-active={index === activeIndex} aria-hidden={index !== activeIndex}>
                {step.graphic && <StepGraphic name={step.graphic} />}
              </div>
            ))}
          </div>
          <p className="cs-sticky-progress mono">
            {String(activeIndex + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")} · {steps[activeIndex].title}
          </p>
        </div>
      )}
    </div>
  );
}
