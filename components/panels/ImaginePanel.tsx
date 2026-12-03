"use client";

import type { CSSProperties, ReactNode } from "react";
import { useBelt } from "@/components/belt/useBelt";
import { PanelFrame, SceneStack, riseOrder, type BeltStep } from "./PanelFrame";

const STEPS: (BeltStep & { result: string; resultLabel: string })[] = [
  {
    pill: "SDKs",
    caption: "I rebuilt the TypeScript and Python SDKs so companies could buy and build on Imagine's GenAI.",
    result: "1,000+",
    resultLabel: "enterprise customers",
  },
  {
    pill: "Payments",
    caption: "A payments dashboard that made resolving customer disputes four times faster.",
    result: "4x",
    resultLabel: "faster dispute resolution",
  },
  {
    pill: "Tracing",
    caption: "Tracing follows a request across every service, which cut the time spent debugging by 30%.",
    result: "30%",
    resultLabel: "less time spent debugging",
  },
  {
    pill: "Flags",
    caption: "Feature flags stay in sync for more than 20 million users, so everyone gets the right version of the app.",
    result: "20M+",
    resultLabel: "users kept in sync",
  },
];

const SDK_LINES = ["const image = await imagine.generate({", '  prompt: "a lighthouse at dawn",', "});"];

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
      <strong>{step.result}</strong>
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
      company="Vyro.ai · Imagine"
      title="Consumer GenAI, made ready to sell to enterprises"
      pitch="Imagine is a consumer GenAI app with tens of millions of users. I rebuilt its SDKs so the same GenAI could be sold commercially, and built the tools the team needed to run it."
      steps={STEPS}
      belt={belt}
    >
      <SceneStack activeIndex={belt.activeIndex} scenes={SCENES} />
    </PanelFrame>
  );
}
