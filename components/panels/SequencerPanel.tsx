"use client";

import { useBelt } from "@/components/belt/useBelt";
import SequencerViz, { type SequencerFocus } from "@/components/sequencer/SequencerViz";
import { PanelFrame, type BeltStep, type Highlight } from "./PanelFrame";

const STEPS: (BeltStep & { focus: SequencerFocus })[] = [
  { pill: "Email", focus: "email", caption: "Many inboxes, a few emails at a time." },
  { pill: "LinkedIn", focus: "linkedin", caption: "From each rep's own account, at a safe pace." },
  { pill: "AI calls", focus: "voice", caption: "An AI voice agent calls mid-plan." },
  { pill: "Dialer", focus: "dialer", caption: "A personal call lands in a rep's list." },
  { pill: "Replies", focus: "reply", caption: "Someone replies, their plan stops." },
];

const HIGHLIGHTS: Highlight[] = [
  { value: "100M", label: "outreaches a month it is built for" },
  { value: "100K+", label: "events a week" },
  { value: "4", label: "channels, one plan" },
];

type ReplacedTool = { name: string; logo: string };

const REPLACED_STACK: { job: string; tools: ReplacedTool[] }[] = [
  {
    job: "Email",
    tools: [
      { name: "Smartlead", logo: "smartlead.png" },
      { name: "Instantly", logo: "instantly.png" },
      { name: "lemlist", logo: "lemlist.png" },
    ],
  },
  {
    job: "LinkedIn",
    tools: [
      { name: "HeyReach", logo: "heyreach.png" },
      { name: "Expandi", logo: "expandi.png" },
      { name: "Dripify", logo: "dripify.png" },
      { name: "Waalaxy", logo: "waalaxy.png" },
    ],
  },
  {
    job: "Calls",
    tools: [
      { name: "Orum", logo: "orum.png" },
      { name: "Aircall", logo: "aircall.png" },
      { name: "Gong", logo: "gong.png" },
    ],
  },
  {
    job: "Sequencing",
    tools: [
      { name: "Outreach", logo: "outreach.png" },
      { name: "Salesloft", logo: "salesloft.png" },
      { name: "Apollo", logo: "apollo.png" },
    ],
  },
  {
    job: "CRM & data",
    tools: [
      { name: "HubSpot", logo: "hubspot.png" },
      { name: "Salesforce", logo: "salesforce.svg" },
      { name: "Pipedrive", logo: "pipedrive.png" },
      { name: "Clay", logo: "clay.png" },
    ],
  },
];

const REPLACED_TOOL_COUNT = REPLACED_STACK.reduce((count, group) => count + group.tools.length, 0);

// One line per job group, all ending at the Sequencer mark. The grid has five equal columns, so the lines start at their centres.
const GROUP_CENTRES = [10, 30, 50, 70, 90];

const REPLACES_ROW = (
  <div className="pn-replaces">
    <ul className="pn-stack" aria-label="Tools Sequencer replaces">
      {REPLACED_STACK.map((group) => (
        <li key={group.job}>
          <span className="pn-stack-job">{group.job}</span>
          <span className="pn-logos">
            {group.tools.map((tool) => (
              <img key={tool.name} className="pn-logo" src={`/logos/${tool.logo}`} alt={tool.name} title={tool.name} width={40} height={40} loading="lazy" />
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
      company="Graph8 · Sequencer"
      title="One plan, every channel, thousands of people"
      pitch="Email, LinkedIn and calls from one plan. It stops when someone replies."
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
