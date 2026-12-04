"use client";

import { useEffect, useRef, useState } from "react";
import { findCaseStudy } from "@/app/case-studies";
import CaseStudyContent from "./CaseStudyContent";
import "./case-study.css";

const PAGE_BEHIND = "body > nav, body > main, body > footer";
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex="0"]';
const TITLE_ID = "case-study-title";

type CaseStudyDialogProps = {
  /** The study asked for in the address bar; null or an unknown slug means closed. */
  slug: string | null;
  onClose: () => void;
  onShowStudy: (slug: string) => void;
};

export default function CaseStudyDialog({ slug, onClose, onShowStudy }: CaseStudyDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const requestedStudy = slug === null ? undefined : findCaseStudy(slug);
  const isOpen = requestedStudy !== undefined;
  // The last study stays on screen while the modal fades out.
  const [shownStudy, setShownStudy] = useState(requestedStudy);
  if (requestedStudy && requestedStudy !== shownStudy) setShownStudy(requestedStudy);

  // While open, the page behind cannot be reached, scrolled or seen (case-study.css › [data-case-study-open]).
  useEffect(() => {
    if (!isOpen) return;
    const trigger = document.activeElement;
    const pageBehind = Array.from(document.querySelectorAll<HTMLElement>(PAGE_BEHIND));
    pageBehind.forEach((element) => { element.inert = true; });
    document.documentElement.dataset.caseStudyOpen = "true";
    return () => {
      delete document.documentElement.dataset.caseStudyOpen;
      pageBehind.forEach((element) => { element.inert = false; });
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [isOpen]);

  // Each study starts at its top, with focus on the dialog so a screen reader announces its name.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    dialog.scrollTop = 0;
    dialog.focus({ preventScroll: true });
  }, [isOpen, shownStudy]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const closeOrKeepFocusInside = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const focused = document.activeElement;
      const isOutside = !dialog.contains(focused);
      const isLeavingForwards = !event.shiftKey && focused === last;
      const isLeavingBackwards = event.shiftKey && (focused === first || focused === dialog);
      if (!isOutside && !isLeavingForwards && !isLeavingBackwards) return;
      event.preventDefault();
      const landing = isLeavingBackwards ? last : first;
      landing.focus();
    };

    document.addEventListener("keydown", closeOrKeepFocusInside);
    return () => document.removeEventListener("keydown", closeOrKeepFocusInside);
  }, [isOpen, onClose]);

  if (!shownStudy) return null;

  return (
    <div ref={dialogRef} className="cs-modal" role="dialog" aria-modal="true" aria-labelledby={TITLE_ID} tabIndex={-1} data-open={isOpen}>
      <div className="cs-modal-bar">
        <div className="wrap">
          <span className="mono">Case study / {shownStudy.company}</span>
          <button type="button" className="btn cs-close" onClick={onClose}>
            Close <kbd className="mono">Esc</kbd>
          </button>
        </div>
      </div>
      <CaseStudyContent key={shownStudy.slug} study={shownStudy} titleId={TITLE_ID} onClose={onClose} onShowStudy={onShowStudy} />
    </div>
  );
}
