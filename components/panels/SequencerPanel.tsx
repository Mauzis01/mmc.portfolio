"use client";

import { useBelt } from "@/components/belt/useBelt";
import SequencerViz, { type SequencerFocus } from "@/components/sequencer/SequencerViz";
import { PanelFrame, type BeltStep, type Highlight } from "./PanelFrame";

const STEPS: (BeltStep & { focus: SequencerFocus })[] = [
  { pill: "Email", focus: "email", caption: "Sent from many Gmail and SMTP inboxes, a few at a time." },
  { pill: "LinkedIn", focus: "linkedin", caption: "Connect, message, InMail or like, from each rep's own account." },
  { pill: "WhatsApp", focus: "whatsapp", caption: "A WhatsApp message when email and LinkedIn stay quiet." },
  { pill: "SMS", focus: "sms", caption: "A short text, only inside the send window." },
  { pill: "AI calls", focus: "voice", caption: "An AI voice agent calls and books the meeting." },
  { pill: "Dialer", focus: "dialer", caption: "A personal call lands in a rep's call list." },
  { pill: "Replies", focus: "reply", caption: "Any reply stops the plan; a positive one becomes a deal." },
];

const HIGHLIGHTS: Highlight[] = [
  { value: "105M", label: "outreaches in its peak month", icon: "outreaches" },
  { value: "100K+", label: "events a week", icon: "events" },
  { value: "6", label: "channels, one plan", icon: "channels" },
];

type ReplacedTool = { name: string; logo: string };

const REPLACED_STACK: { job: string; tools: ReplacedTool[] }[] = [
  {
    job: "Email",
    tools: [
      { name: "Instantly", logo: "instantly.png" },
      { name: "lemlist", logo: "lemlist.png" },
    ],
  },
  {
    job: "LinkedIn",
    tools: [
      { name: "HeyReach", logo: "heyreach.png" },
      { name: "Waalaxy", logo: "waalaxy.png" },
    ],
  },
  {
    job: "WhatsApp & SMS",
    tools: [{ name: "Twilio", logo: "twilio.svg" }],
  },
  {
    job: "Calls",
    tools: [
      { name: "Aircall", logo: "aircall.png" },
      { name: "Orum", logo: "orum.png" },
    ],
  },
  {
    job: "Sequencing",
    tools: [
      { name: "Outreach", logo: "outreach.png" },
      { name: "Salesloft", logo: "salesloft.png" },
    ],
  },
  {
    job: "CRM",
    tools: [
      { name: "HubSpot", logo: "hubspot.png" },
      { name: "Salesforce", logo: "salesforce.svg" },
    ],
  },
];

const REPLACED_TOOL_COUNT = REPLACED_STACK.reduce((count, group) => count + group.tools.length, 0);

// One line per job group, all ending at the Sequencer mark. The grid has equal columns, so the lines start at their centres.
const GROUP_CENTRES = REPLACED_STACK.map((_, groupIndex) => ((groupIndex + 0.5) * 100) / REPLACED_STACK.length);

const REPLACES_ROW = (
  <div className="pn-replaces">
    <ul className="pn-stack" aria-label="Tools Sequencer replaces">
      {REPLACED_STACK.map((group) => (
        <li key={group.job}>
          <span className="pn-stack-job">{group.job}</span>
          <span className="pn-logos">
            {group.tools.map((tool) => (
              <span key={tool.name} className="pn-stack-tool">
                <img className="pn-logo" src={`/logos/${tool.logo}`} alt="" width={40} height={40} loading="lazy" />
                {tool.name}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
    <svg className="pn-funnel" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      {GROUP_CENTRES.map((centre) => (
        <path key={centre} d={`M${centre} 0 C${centre} 26 50 14 50 40`} />
      ))}
    </svg>
    <div className="pn-one-plan">
      <span className="pn-sequencer-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
          <rect x="3" y="5" width="11" height="3.2" rx="1.6" />
          <rect x="6.5" y="10.4" width="11" height="3.2" rx="1.6" />
          <rect x="10" y="15.8" width="11" height="3.2" rx="1.6" />
        </svg>
      </span>
      <p className="pn-punchline">
        Their whole stack. <span className="mark">One plan.</span>
      </p>
      <p className="pn-stack-count">{REPLACED_TOOL_COUNT} tools → 1 Sequencer</p>
    </div>
  </div>
);

export default function SequencerPanel() {
  const belt = useBelt(STEPS.length);
  return (
    <PanelFrame
      accent="brand"
      name="Sequencer"
      title="One plan, every channel, thousands of people"
      pitch="One plan reaches each person by email, LinkedIn, WhatsApp, SMS and calls, then stops the moment they reply."
      slug="sequencer"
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
