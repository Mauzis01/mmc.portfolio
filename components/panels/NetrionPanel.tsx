"use client";

import { useBelt } from "@/components/belt/useBelt";
import NetrionViz, { type NetrionFocus } from "@/components/netrion/NetrionViz";
import { PanelFrame, type BeltStep, type Highlight } from "./PanelFrame";

const STEPS: (BeltStep & { focus: NetrionFocus })[] = [
  { pill: "Seats", focus: "seats", caption: "Every LinkedIn and Sales Navigator seat, each inside its own daily limit." },
  { pill: "Actions", focus: "actions", caption: "Connect, message, InMail, like." },
  { pill: "Events", focus: "events", caption: "Accepted and replied come back as webhooks." },
  { pill: "Plug in", focus: "integrations", caption: "API keys, OAuth, webhooks or MCP: Sequencer, a CRM, an AI agent." },
  { pill: "Inbox", focus: "inbox", caption: "Or work Sales Navigator by hand, from one inbox." },
];

const HIGHLIGHTS: Highlight[] = [
  { value: "4", label: "ways to plug in: API keys, OAuth, webhooks, MCP", icon: "integrations" },
  { value: "1", label: "inbox for every seat", icon: "inbox" },
];

export default function NetrionPanel() {
  const belt = useBelt(STEPS.length);
  return (
    <PanelFrame
      name="Netrion Labs"
      title="Integrate LinkedIn into your system?"
      pitch="Connection requests, follows, writing a post, or the best outreach tool, Sales Navigator, all in your control through APIs and webhooks. Automate how you want."
      slug="netrion"
      highlights={HIGHLIGHTS}
      steps={STEPS}
      belt={belt}
      isLiveDiagram
    >
      <NetrionViz focus={STEPS[belt.activeIndex].focus} />
    </PanelFrame>
  );
}
