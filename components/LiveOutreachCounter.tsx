"use client";

import { useEffect, useState } from "react";

const OUTREACHES_PER_MONTH = 100_000_000;
const SECONDS_PER_MONTH = 30 * 24 * 60 * 60;
const OUTREACHES_PER_SECOND = OUTREACHES_PER_MONTH / SECONDS_PER_MONTH; // ≈ 38.6

function outreachesSoFarThisMonth(now: Date) {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const secondsElapsed = (now.getTime() - monthStart.getTime()) / 1000;
  return Math.floor(secondsElapsed * OUTREACHES_PER_SECOND);
}

// What 100M a month looks like in real time: the number keeps climbing while you read.
export default function LiveOutreachCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    setCount(outreachesSoFarThisMonth(new Date()));
    const timer = setInterval(() => setCount(outreachesSoFarThisMonth(new Date())), 250);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="live-counter" aria-label="Simulated outreaches at 100 million per month">
      {count === null ? "—" : count.toLocaleString("en-US")}
    </span>
  );
}
