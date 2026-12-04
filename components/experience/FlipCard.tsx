"use client";

import { useState, type ReactNode } from "react";

/** The only client piece of the workbench: a card that turns over on click and back on Escape. */
export default function FlipCard({ children }: { children: ReactNode }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <button
      type="button"
      className="wb-flip"
      aria-pressed={isFlipped}
      onClick={() => setIsFlipped(!isFlipped)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsFlipped(false);
      }}
    >
      {children}
    </button>
  );
}
