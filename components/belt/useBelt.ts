"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type Belt = {
  activeIndex: number;
  select: (index: number) => void;
  advance: () => void;
  pillsRef: RefObject<HTMLDivElement | null>;
};

/**
 * A row of pills that steps through `stepCount` steps on its own.
 * The timer is the active pill's CSS fill animation (belt.css): when it ends, the belt advances.
 * That makes pausing exact and free - off screen, hidden tab, hover, keyboard focus and reduced
 * motion all just stop the animation, so no step can fire while nobody is looking.
 */
export function useBelt(stepCount: number): Belt {
  const [activeIndex, setActiveIndex] = useState(0);
  const pillsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pills = pillsRef.current;
    if (!pills) return;
    let isOnScreen = false;

    const runOnlyWhileVisible = () => {
      pills.dataset.beltRunning = String(isOnScreen && !document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting;
      runOnlyWhileVisible();
    });
    observer.observe(pills);
    document.addEventListener("visibilitychange", runOnlyWhileVisible);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", runOnlyWhileVisible);
    };
  }, []);

  return {
    activeIndex,
    select: setActiveIndex,
    advance: () => setActiveIndex((index) => (index + 1) % stepCount),
    pillsRef,
  };
}
