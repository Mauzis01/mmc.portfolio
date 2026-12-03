"use client";

import { useEffect, useRef, useState } from "react";

type CopyState = "idle" | "copied" | "failed";

export default function CopyEmailButton({ email }: { email: string }) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  async function copyEmail() {
    clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(email);
      setCopyState("copied");
    } catch {
      // Clipboard is blocked (http or denied permission): show the address so it can be copied by hand.
      setCopyState("failed");
    }
    resetTimer.current = setTimeout(() => setCopyState("idle"), 2500);
  }

  const labels: Record<CopyState, string> = { idle: "Copy email", copied: "Copied ✓", failed: email };

  return (
    <button type="button" className="btn" onClick={copyEmail}>
      {labels[copyState]}
    </button>
  );
}
