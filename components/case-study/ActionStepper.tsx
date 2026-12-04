"use client";

import { useEffect, useRef, useState } from "react";
import type { ActionStep } from "@/app/case-studies";
import StepGraphic from "./StepGraphic";

function twoDigits(count: number): string {
  return String(count).padStart(2, "0");
}

/** Steps with nothing to draw: a compact grid of numbered cards, all visible at once. */
function StepCards({ steps }: { steps: ActionStep[] }) {
  return (
    <ol className="cs-step-cards">
      {steps.map((step, index) => (
        <li key={step.title} className="on-surface">
          <span className="cs-step-number mono">{twoDigits(index + 1)}</span>
          <h3>{step.title}</h3>
          <p>{step.detail}</p>
        </li>
      ))}
    </ol>
  );
}

type QueueState = "done" | "reading" | "upcoming";

function queueStateOf(index: number, readingIndex: number): QueueState {
  if (index < readingIndex) return "done";
  if (index === readingIndex) return "reading";
  return "upcoming";
}

/**
 * Steps with graphics. A queue of every step follows the one being read and jumps to any step on click.
 * Wide screens get one sticky graphic that changes with the step; phones show each graphic above its own step.
 */
function ScrollingSteps({ steps }: { steps: ActionStep[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const queueListRef = useRef<HTMLOListElement>(null);
  const [readingIndex, setReadingIndex] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const stepElements = Array.from(list.children);
    // A step is "being read" while it crosses the middle band of the modal panel, which is what scrolls.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setReadingIndex(stepElements.indexOf(entry.target));
        }
      },
      { root: list.closest(".cs-panel"), rootMargin: "-45% 0px -45% 0px" },
    );
    stepElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  // On phones the queue is one sideways-scrolling row; keep the step being read in the middle of it.
  useEffect(() => {
    const queueList = queueListRef.current;
    const readingItem = queueList?.children[readingIndex];
    if (!queueList || !(readingItem instanceof HTMLElement)) return;
    queueList.scrollTo({ left: readingItem.offsetLeft - (queueList.clientWidth - readingItem.offsetWidth) / 2 });
  }, [readingIndex]);

  // Smooth or instant is decided in CSS (.cs-panel scroll-behavior), so reduced motion is respected.
  function scrollToStep(index: number) {
    listRef.current?.children[index]?.scrollIntoView({ block: "center" });
  }

  return (
    <div className="cs-action">
      <nav className="cs-queue on-surface" aria-label="Steps">
        <p className="cs-queue-heading mono">
          <span>Queue</span>
          <span>{twoDigits(readingIndex + 1)} / {twoDigits(steps.length)}</span>
        </p>
        <span className="cs-queue-meter" aria-hidden="true">
          <i style={{ transform: `scaleX(${(readingIndex + 1) / steps.length})` }} />
        </span>
        <ol ref={queueListRef}>
          {steps.map((step, index) => (
            <li key={step.title}>
              <button
                type="button"
                data-state={queueStateOf(index, readingIndex)}
                aria-current={index === readingIndex ? "step" : undefined}
                onClick={() => scrollToStep(index)}
              >
                <span className="mono">{twoDigits(index + 1)}</span>
                {step.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <ol className="cs-steps" ref={listRef}>
        {steps.map((step, index) => (
          <li key={step.title} className="cs-step" data-reading={index === readingIndex}>
            {step.graphic && (
              <div className="cs-step-graphic on-surface">
                <StepGraphic name={step.graphic} />
              </div>
            )}
            <span className="cs-step-number mono">{twoDigits(index + 1)}</span>
            <h3>{step.title}</h3>
            <p>{step.detail}</p>
          </li>
        ))}
      </ol>

      <div className="cs-sticky on-surface">
        {steps.map((step, index) => (
          <div key={step.title} className="cs-sticky-graphic" data-reading={index === readingIndex} aria-hidden={index !== readingIndex}>
            {step.graphic && <StepGraphic name={step.graphic} />}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ActionStepper({ steps }: { steps: ActionStep[] }) {
  const hasGraphics = steps.some((step) => step.graphic);
  if (!hasGraphics) return <StepCards steps={steps} />;
  return <ScrollingSteps steps={steps} />;
}
