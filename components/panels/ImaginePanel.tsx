"use client";

import type { CSSProperties, ReactNode } from "react";
import StatIcon, { type StatKind } from "@/components/StatIcon";
import { useBelt } from "@/components/belt/useBelt";
import { PanelFrame, SceneStack, riseOrder, type BeltStep } from "./PanelFrame";

const STEPS: (BeltStep & { result: string; resultLabel: string; icon: StatKind })[] = [
  {
    pill: "SDKs",
    caption: "SDKs reworked, with new commercial APIs.",
    result: "1,000+",
    icon: "customers",
    resultLabel: "enterprise customers",
  },
  {
    pill: "Payments",
    caption: "A dashboard that settles disputes 4x faster.",
    result: "4x",
    icon: "speed",
    resultLabel: "faster dispute resolution",
  },
  {
    pill: "Tracing",
    caption: "One request, followed across every service.",
    result: "30%",
    icon: "debugging",
    resultLabel: "less time spent debugging",
  },
  {
    pill: "Flags",
    caption: "Every user gets the right version.",
    result: "34M",
    icon: "users",
    resultLabel: "users kept in sync",
  },
];

const SDK_LINES = ["const image = await client.generate({", '  prompt: "a lighthouse at dawn",', "});"];

const DISPUTES = [
  { customer: "Order 4821", status: "Resolved", tone: "success" },
  { customer: "Order 4907", status: "Needs a reply", tone: "warning" },
];

// Each service's slice of one request, as a share of the total time.
const TRACE_SPANS = [
  { service: "API", startsAt: 0, share: 1 },
  { service: "Auth", startsAt: 0.04, share: 0.14 },
  { service: "Image model", startsAt: 0.2, share: 0.62 },
  { service: "Storage", startsAt: 0.84, share: 0.14 },
];

const FLAGS = ["New image styles", "Faster generation"];

const VISUALS: ReactNode[] = [
  <div key="sdk" className="pn-code pn-rise">
    {SDK_LINES.map((line) => (
      <span key={line}>{line}</span>
    ))}
  </div>,
  <div key="payments">
    {DISPUTES.map((dispute, index) => (
      <div key={dispute.customer} className="pn-row pn-rise" style={riseOrder(index * 2)}>
        <span className="pn-grow">{dispute.customer}</span>
        <span className="pn-tag" data-tone={dispute.tone}>
          {dispute.status}
        </span>
      </div>
    ))}
  </div>,
  <div key="tracing" className="pn-trace">
    {TRACE_SPANS.map((span, index) => (
      <div key={span.service} className="pn-rise" style={riseOrder(index * 2)}>
        <small>{span.service}</small>
        <span>
          <i style={{ "--starts-at": span.startsAt, "--share": span.share } as CSSProperties} />
        </span>
      </div>
    ))}
  </div>,
  <div key="flags">
    {FLAGS.map((flag, index) => (
      <div key={flag} className="pn-row pn-rise" style={riseOrder(index * 2)}>
        <span className="pn-grow">{flag}</span>
        <span className="pn-switch" />
        <span className="pn-tag" data-tone="success">
          Synced
        </span>
      </div>
    ))}
  </div>,
];

const SCENES = STEPS.map((step, index) => (
  <div key={step.pill} className="pn-result">
    <div className="pn-result-number">
      <strong>
        <StatIcon kind={step.icon} />
        {step.result}
      </strong>
      <span>{step.resultLabel}</span>
    </div>
    {VISUALS[index]}
  </div>
));

export default function ImaginePanel() {
  const belt = useBelt(STEPS.length);
  return (
    <PanelFrame
      accent="brand"
      isCompact
      name="Enterprise AI platform"
      title="Consumer GenAI, made ready to sell to enterprises"
      pitch="Reworked the SDKs with new commercial APIs, and built the tools the team runs on."
      slug="imagine"
      steps={STEPS}
      belt={belt}
    >
      <SceneStack activeIndex={belt.activeIndex} scenes={SCENES} />
    </PanelFrame>
  );
}
