"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

// Everything inside the modal loads on first open, so the home page does not pay for it.
const CaseStudyDialog = dynamic(() => import("./CaseStudyDialog"), { ssr: false });

const HASH_PREFIX = "#work/";

function slugInAddressBar(): string | null {
  const hash = window.location.hash;
  return hash.startsWith(HASH_PREFIX) ? hash.slice(HASH_PREFIX.length) : null;
}

/** The full-screen case study over the home page. Which study is open lives in the address bar: `#work/<slug>`. */
export default function CaseStudyModal() {
  const [slug, setSlug] = useState<string | null>(null);
  const [wasEverRequested, setWasEverRequested] = useState(false);
  // True when the modal was opened by a link on this page, so "back" lands on the home page and not outside the site.
  const hasHomeBehindInHistory = useRef(false);

  useEffect(() => {
    setSlug(slugInAddressBar());
    function followAddressBar() {
      const requestedSlug = slugInAddressBar();
      hasHomeBehindInHistory.current = requestedSlug !== null;
      setSlug(requestedSlug);
    }
    window.addEventListener("hashchange", followAddressBar);
    return () => window.removeEventListener("hashchange", followAddressBar);
  }, []);

  const close = useCallback(() => {
    if (hasHomeBehindInHistory.current) {
      hasHomeBehindInHistory.current = false;
      window.history.back();
      return;
    }
    // Opened from a deep link: there is nothing to go back to, so only the hash is cleared.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setSlug(null);
  }, []);

  // Moving on to the next product replaces the entry, so one "back" still closes the modal.
  const showStudy = useCallback((nextSlug: string) => {
    window.history.replaceState(null, "", HASH_PREFIX + nextSlug);
    setSlug(nextSlug);
  }, []);

  if (slug !== null && !wasEverRequested) setWasEverRequested(true);
  if (!wasEverRequested) return null;
  return <CaseStudyDialog slug={slug} onClose={close} onShowStudy={showStudy} />;
}
