"use client";

import { useBelt } from "@/components/belt/useBelt";
import NewsletterViz, { type NewsletterFocus } from "@/components/newsletter/NewsletterViz";
import { PanelFrame, type BeltStep, type Highlight } from "./PanelFrame";

const STEPS: (BeltStep & { focus: NewsletterFocus })[] = [
  { pill: "Write", focus: "write", caption: "HTML on the left, the email on the right, live." },
  { pill: "Preview", focus: "preview", caption: "Phone and desktop, before anyone receives it." },
  { pill: "Schedule", focus: "schedule", caption: "Pick a time. It waits." },
  { pill: "Send", focus: "send", caption: "One send reaches every subscriber at once, through Amazon SES." },
  { pill: "Opens", focus: "engagement", caption: "Opens and clicks come back for every issue." },
  { pill: "Suppression", focus: "suppression", caption: "A bounce or unsubscribe is never contacted again, on any channel." },
  { pill: "Opt-in", focus: "optIn", caption: "New subscribers confirm by email before they join." },
];

const HIGHLIGHTS: Highlight[] = [
  { value: "118", label: "organizations send with it", icon: "organizations" },
  { value: "Solo", label: "built end to end", icon: "solo" },
];

export default function NewsletterPanel() {
  const belt = useBelt(STEPS.length);
  return (
    <PanelFrame
      name="Newsletter"
      title="Your own digest. Visualize, write and edit or let agents do what you like"
      pitch="Send your updates to everyone. All in your control: try out different styles, visualize what you want, and manage who sees it."
      slug="newsletter"
      highlights={HIGHLIGHTS}
      steps={STEPS}
      belt={belt}
      isLiveDiagram
    >
      <NewsletterViz focus={STEPS[belt.activeIndex].focus} />
    </PanelFrame>
  );
}
