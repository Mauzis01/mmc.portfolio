"use client";

import { useState } from "react";

export default function CopyEmailButton({ email }: { email: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copyEmail() {
    await navigator.clipboard.writeText(email);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  }

  return (
    <button type="button" className="btn" onClick={copyEmail}>
      {isCopied ? "Copied ✓" : "Copy email"}
    </button>
  );
}
