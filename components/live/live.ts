"use client";

import { useEffect, useSyncExternalStore, type CSSProperties, type RefObject } from "react";

// Shared by the Newsletter and Netrion graphics.
// Every position is in hundredths of the graphic's width (CSS `cqw`). Each element carries a wide and a narrow
// position, and live.css picks one from the graphic's own width, so layout needs no script and never flashes.
export type Point = { x: number; y: number };
export type Spot = { wide: Point; narrow: Point };
export type Size = { width: number; height: number };
export type Box = { wide: Point & Size; narrow: Point & Size };

export function spotVars(spot: Spot): CSSProperties {
  return { "--x": spot.wide.x, "--y": spot.wide.y, "--nx": spot.narrow.x, "--ny": spot.narrow.y } as CSSProperties;
}

export function boxVars(box: Box): CSSProperties {
  return {
    ...spotVars(box),
    "--w": box.wide.width,
    "--h": box.wide.height,
    "--nw": box.narrow.width,
    "--nh": box.narrow.height,
  } as CSSProperties;
}

/** Classes that make a line carry travelling dashes along its length (live.css). `backOnWide` flows right to left on the wide layout. */
export function flowClasses(line: Box, backOnWide = false): string {
  const wideAxis = line.wide.height === 0 ? "lv-fx" : "lv-fy";
  const narrowAxis = line.narrow.width === 0 ? "lv-nfy" : "lv-nfx";
  return `lv-flow ${wideAxis} ${narrowAxis}${backOnWide ? " lv-back" : ""}`;
}

/** Sends an element to a new spot. The CSS transition on the element does the travelling. */
export function moveTo(element: HTMLElement, spot: Spot): void {
  const spotKey = `${spot.wide.x} ${spot.wide.y} ${spot.narrow.x} ${spot.narrow.y}`;
  if (element.dataset.spot === spotKey) return;
  element.dataset.spot = spotKey;
  element.style.setProperty("--x", String(spot.wide.x));
  element.style.setProperty("--y", String(spot.wide.y));
  element.style.setProperty("--nx", String(spot.narrow.x));
  element.style.setProperty("--ny", String(spot.narrow.y));
}

export function setData(element: HTMLElement, name: string, value: string | number | boolean): void {
  if (element.dataset[name] !== String(value)) element.dataset[name] = String(value);
}

export function showText(element: Element, text: string | number): void {
  if (element.textContent !== String(text)) element.textContent = String(text);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mediaQueryList = window.matchMedia("(prefers-reduced-motion: reduce)");
      mediaQueryList.addEventListener("change", onChange);
      return () => mediaQueryList.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const MIN_FRAME_MS = 1000 / 30;
const LONGEST_FRAME_SECONDS = 0.1;

function setMovesRunning(root: HTMLElement, isRunning: boolean): void {
  for (const move of root.getAnimations({ subtree: true })) {
    if (isRunning && move.playState === "paused") move.play();
    if (!isRunning && move.playState === "running") move.pause();
  }
}

/**
 * Calls `onTick(elapsedSeconds)` at most 30 times a second, and only while the graphic is on screen in a visible tab.
 * Moves already under way are frozen with it, so nothing animates while nobody is looking.
 * `onTick` must keep its identity between renders (define it outside the component or with useCallback).
 */
export function useTickWhileVisible(rootRef: RefObject<HTMLElement | null>, isEnabled: boolean, onTick: (elapsedSeconds: number) => void): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !isEnabled) return;
    let frameRequest = 0;
    let lastFrameAt = 0;
    let isOnScreen = false;

    const drawFrame = (now: number) => {
      frameRequest = requestAnimationFrame(drawFrame);
      if (now - lastFrameAt < MIN_FRAME_MS) return;
      const elapsedSeconds = Math.min(Math.max(0, now - lastFrameAt) / 1000, LONGEST_FRAME_SECONDS);
      lastFrameAt = now;
      onTick(elapsedSeconds);
    };

    const runOnlyWhileVisible = () => {
      cancelAnimationFrame(frameRequest);
      const isVisible = isOnScreen && !document.hidden;
      setMovesRunning(root, isVisible);
      if (!isVisible) return;
      lastFrameAt = performance.now();
      frameRequest = requestAnimationFrame(drawFrame);
    };

    const observer = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting;
      runOnlyWhileVisible();
    });
    observer.observe(root);
    document.addEventListener("visibilitychange", runOnlyWhileVisible);

    return () => {
      cancelAnimationFrame(frameRequest);
      observer.disconnect();
      document.removeEventListener("visibilitychange", runOnlyWhileVisible);
    };
  }, [rootRef, isEnabled, onTick]);
}
