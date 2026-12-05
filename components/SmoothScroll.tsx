"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Eased wheel scrolling for the whole page: the page glides toward where the wheel asked for instead of jumping there.
 * Renders nothing, so `body > nav/main/footer` stay direct children (the case-study modal relies on that).
 * Nested scrollers opt out with `data-lenis-prevent`; Lenis itself scrolls natively when the visitor asks for reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1, autoRaf: true });

    // Lenis's own `anchors` option warns on hashes that are not sections (the case studies' #work/<slug>), so links are matched here.
    function glideToLinkedSection(event: MouseEvent) {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const section = link && document.getElementById(link.hash.slice(1));
      if (section) lenis.scrollTo(section);
    }

    // While a case study is open the page behind must hold still, including a glide already under way.
    const holdStillWhileCaseStudyOpen = new MutationObserver(() => {
      if (document.documentElement.dataset.caseStudyOpen) lenis.stop();
      else lenis.start();
    });
    holdStillWhileCaseStudyOpen.observe(document.documentElement, { attributeFilter: ["data-case-study-open"] });

    document.addEventListener("click", glideToLinkedSection);
    return () => {
      document.removeEventListener("click", glideToLinkedSection);
      holdStillWhileCaseStudyOpen.disconnect();
      lenis.destroy();
    };
  }, []);

  return null;
}
