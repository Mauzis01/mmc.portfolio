"use client";

import { useBelt } from "@/components/belt/useBelt";
import SequencerViz, { type SequencerFocus } from "@/components/sequencer/SequencerViz";
import { PanelFrame, type BeltStep, type Highlight } from "./PanelFrame";

const STEPS: (BeltStep & { focus: SequencerFocus })[] = [
  {
    pill: "Email",
    focus: "email",
    caption: "Emails go out from many inboxes, a few at a time, so they land in the inbox and not in spam.",
  },
  {
    pill: "LinkedIn",
    focus: "linkedin",
    caption: "Connection requests and messages go out from each rep's own account, at a pace LinkedIn is comfortable with.",
  },
  {
    pill: "AI calls",
    focus: "voice",
    caption: "An AI voice agent can make a call as one step in the plan, right between the emails.",
  },
  {
    pill: "Dialer",
    focus: "dialer",
    caption: "When a personal call is the right next step, it lands in a rep's call list.",
  },
  {
    pill: "Replies",
    focus: "reply",
    caption: "The moment someone replies, their plan stops. Nobody gets a follow-up after they have already answered.",
  },
];

const HIGHLIGHTS: Highlight[] = [
  { value: "100M", label: "outreaches a month it is built for" },
  { value: "100K+", label: "events handled every week" },
  { value: "4 channels", label: "run from one plan" },
];

const REPLACED_TOOLS: { tone: string; job: string; tools: string[] }[] = [
  { tone: "email", job: "Email", tools: ["Smartlead", "Instantly", "lemlist"] },
  { tone: "linkedin", job: "LinkedIn", tools: ["HeyReach", "Expandi"] },
  { tone: "voice", job: "Calls", tools: ["Orum", "Aircall"] },
  { tone: "brand", job: "Running the plan", tools: ["Outreach", "Apollo"] },
];

const REPLACED_TOOL_COUNT = REPLACED_TOOLS.reduce((count, group) => count + group.tools.length, 0);

const REPLACES_ROW = (
  <div className="pn-replaces">
    <span className="pn-points-label">Replaces</span>
    <div className="pn-replaces-title">One plan instead of {REPLACED_TOOL_COUNT} subscriptions</div>
    <ul className="pn-replaces-groups">
      {REPLACED_TOOLS.map((group) => (
        <li key={group.job} data-tone={group.tone}>
          <span className="pn-replaces-job">{group.job}</span>
          <span className="chips">
            {group.tools.map((tool) => (
              <span key={tool} className="chip pn-replaced">
                {tool}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

export default function SequencerPanel() {
  const belt = useBelt(STEPS.length);
  return (
    <PanelFrame
      accent="brand"
      company="Graph8 · Sequencer"
      title="One plan, every channel, thousands of people"
      pitch="Write the plan once - email, LinkedIn, a call, a follow-up - and Sequencer runs it for thousands of people at a safe pace, and stops the moment someone replies."
      visitUrl="https://graph8.com"
      highlights={HIGHLIGHTS}
      steps={STEPS}
      belt={belt}
      isLiveDiagram
      footer={REPLACES_ROW}
    >
      <SequencerViz focus={STEPS[belt.activeIndex].focus} />
    </PanelFrame>
  );
}
