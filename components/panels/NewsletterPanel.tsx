"use client";

import type { CSSProperties, ReactNode } from "react";
import { useBelt } from "@/components/belt/useBelt";
import { PanelFrame, SceneStack, riseOrder, type BeltStep, type Highlight } from "./PanelFrame";

const STEPS: BeltStep[] = [
  { pill: "Write", caption: "Write visually or straight in HTML. The preview updates as you type." },
  { pill: "Preview", caption: "See exactly how it looks on a desktop and on a phone before anyone receives it." },
  { pill: "AI edit", caption: "Ask for a change in plain words, or let AI rewrite a section. Every version is kept." },
  { pill: "Schedule", caption: "Pick a time and it goes out to the whole list, delivered at scale through Amazon SES." },
  { pill: "Subscribers", caption: "New subscribers confirm by email first, so the list stays clean and keeps landing in inboxes." },
];

const HIGHLIGHTS: Highlight[] = [
  { value: "900+", label: "organizations send with it" },
  { value: "End to end", label: "editor, sending and subscribers, built by me" },
];

const FEATURES = ["Live preview", "Editable HTML", "AI rewrite and chat-to-edit", "Double opt-in", "Version history"];

const HEADLINE = "What's new in March";
const HTML_LINES = [`<h1>${HEADLINE}</h1>`, "<p>Three updates worth", "your two minutes.</p>", '<a class="button">Read more</a>'];

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SEND_DAY = "Thu";

const SUBSCRIBERS = [
  { email: "dana@northwind.co", status: "Confirmed", tone: "success" },
  { email: "lee@harbor.io", status: "Confirmed", tone: "success" },
  { email: "sam@finch.dev", status: "Waiting to confirm", tone: "warning" },
];

function EmailPreview() {
  return (
    <div className="pn-email">
      <b>{HEADLINE}</b>
      <div className="pn-lines">
        <i />
        <i style={{ "--width": "70%" } as CSSProperties} />
      </div>
      <span className="pn-button">Read more</span>
    </div>
  );
}

const SCENES: ReactNode[] = [
  <div key="write" className="pn-split">
    <div className="pn-code pn-rise">
      {HTML_LINES.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </div>
    <div className="pn-rise" style={riseOrder(3)}>
      <EmailPreview />
    </div>
  </div>,
  <div key="preview">
    <div className="pn-toggle pn-rise">
      <span>Desktop</span>
      <span data-on="true">Phone</span>
    </div>
    <div className="pn-devices">
      <div className="pn-device pn-rise" style={riseOrder(2)}>
        <EmailPreview />
      </div>
      <div className="pn-device pn-device-phone pn-rise" style={riseOrder(4)}>
        <EmailPreview />
      </div>
    </div>
  </div>,
  <div key="ai-edit">
    <div className="pn-bubble pn-rise">Make the intro shorter and friendlier.</div>
    <div className="pn-diff pn-rise" style={riseOrder(5)}>
      <span data-change="removed">We are pleased to announce three product updates this month.</span>
      <span data-change="added">Three updates worth your two minutes.</span>
    </div>
    <div className="pn-note pn-rise" style={riseOrder(9)}>
      <span className="pn-button">Keep change</span>
      <span>Version 4 saved</span>
    </div>
  </div>,
  <div key="schedule">
    <div className="pn-week">
      {WEEK.map((day, index) => (
        <span key={day} className="pn-rise" data-on={day === SEND_DAY} style={riseOrder(index)}>
          {day}
        </span>
      ))}
    </div>
    <div className="pn-row pn-rise" style={riseOrder(8)}>
      <span className="pn-grow">
        Thursday, 9:00 AM
        <small>To 12,400 subscribers · Amazon SES</small>
      </span>
      <span className="pn-tag" data-tone="success">
        Scheduled
      </span>
    </div>
  </div>,
  <div key="subscribers">
    {SUBSCRIBERS.map((subscriber, index) => (
      <div key={subscriber.email} className="pn-row pn-rise" style={riseOrder(index * 2)}>
        <span className="pn-grow">{subscriber.email}</span>
        <span className="pn-tag" data-tone={subscriber.tone}>
          {subscriber.status}
        </span>
      </div>
    ))}
    <div className="pn-note pn-rise" style={riseOrder(7)}>
      Confirmation email sent to sam@finch.dev
    </div>
  </div>,
];

export default function NewsletterPanel() {
  const belt = useBelt(STEPS.length);
  return (
    <PanelFrame
      accent="secondary"
      company="Graph8 · Newsletter"
      title="Write it, check it, send it to everyone"
      pitch="A complete newsletter product I built end to end: an editor with live preview, AI that rewrites on request, scheduling, sending at scale and a subscriber list that stays clean."
      visitUrl="https://graph8.com"
      highlights={HIGHLIGHTS}
      pointsLabel="In the box"
      points={FEATURES}
      steps={STEPS}
      belt={belt}
    >
      <div className="pn-window-bar">
        <span className="pn-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="pn-address">March product update</span>
      </div>
      <SceneStack activeIndex={belt.activeIndex} scenes={SCENES} />
    </PanelFrame>
  );
}
