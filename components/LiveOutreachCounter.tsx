"use client";

import { useEffect, useState } from "react";

// Peak month: about 3.5M a day.
const OUTREACHES_PER_MONTH = 105_000_000;
const SECONDS_PER_MONTH = 30 * 24 * 60 * 60;
const OUTREACHES_PER_SECOND = OUTREACHES_PER_MONTH / SECONDS_PER_MONTH; // ≈ 40.5

function outreachesSoFarThisMonth(now: Date) {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const secondsElapsed = (now.getTime() - monthStart.getTime()) / 1000;
  return Math.floor(secondsElapsed * OUTREACHES_PER_SECOND);
}

// What 105M a month looks like in real time: the number keeps climbing while you read.
export default function LiveOutreachCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    setCount(outreachesSoFarThisMonth(new Date()));
    const timer = setInterval(() => setCount(outreachesSoFarThisMonth(new Date())), 250);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="live-counter">
      {count === null ? "—" : count.toLocaleString("en-US")}
    </span>
  );
}
