"use client";

import type { CSSProperties, ReactNode } from "react";
import { useBelt } from "@/components/belt/useBelt";
import { PanelFrame, SceneStack, riseOrder, type BeltStep, type Highlight } from "./PanelFrame";

const STEPS: BeltStep[] = [
  { pill: "Summarize", caption: "One click, one readable summary." },
  { pill: "Share", caption: "Every shared summary introduces Yori." },
  { pill: "Refer", caption: "Every new user gets an invite link." },
  { pill: "Reward", caption: "Friends who join unlock a reward." },
  { pill: "Grow", caption: "Signups up 400%, feeding Qlu." },
];

const HIGHLIGHTS: Highlight[] = [
  { value: "+400%", label: "signups from the referral loop" },
  { value: "250", label: "users, funnelled into Qlu" },
];

const STRENGTHS = [
  { name: "Engineering leadership", level: 0.92 },
  { name: "Payments", level: 0.78 },
  { name: "Platform", level: 0.64 },
];

const INVITED_FRIENDS = ["DR", "PM"];

// Weekly signups, as a share of the best week: flat before the referral loop, five times higher after.
const SIGNUPS_BY_WEEK = [0.18, 0.2, 0.19, 0.2, 0.62, 1];
const REFERRALS_LAUNCHED_AT_WEEK = 4;

const SCENES: ReactNode[] = [
  <>
    <div className="pn-popup-head pn-rise">
      <span className="pn-avatar">AO</span>
      <span className="pn-grow">
        Amara O.
        <small>VP Engineering · 12 years · New York</small>
      </span>
    </div>
    {STRENGTHS.map((strength, index) => (
      <div key={strength.name} className="pn-budget pn-rise" style={riseOrder(index * 2 + 1)}>
        <span>{strength.name}</span>
        <span className="pn-meter">
          <i style={{ "--fill": strength.level } as CSSProperties} />
        </span>
      </div>
    ))}
    <div className="pn-filters pn-rise" style={riseOrder(7)}>
      <span className="pn-filter">Stripe · 5 yrs</span>
      <span className="pn-filter">Ledgerline · 4 yrs</span>
    </div>
  </>,
  <>
    <div className="pn-popup-title pn-rise">Share this summary</div>
    <div className="pn-field pn-rise" style={riseOrder(2)}>
      <span className="pn-grow">yori.ai / summary / amara-o</span>
      <span className="pn-button">Copy link</span>
    </div>
    <div className="pn-note pn-rise" style={riseOrder(8)}>
      <span className="pn-tag" data-tone="success">
        Link copied
      </span>
    </div>
  </>,
  <>
    <div className="pn-popup-title pn-rise">Invite 3 friends, unlock a reward</div>
    <div className="pn-field pn-rise" style={riseOrder(2)}>
      <span className="pn-grow">yori.ai / invite / your-link</span>
      <span className="pn-button">Copy</span>
    </div>
    <div className="pn-invites pn-rise" style={riseOrder(5)}>
      {INVITED_FRIENDS.map((initials) => (
        <span key={initials} className="pn-avatar">
          {initials}
        </span>
      ))}
      <span className="pn-avatar pn-avatar-empty">+</span>
      <small>2 of 3 joined</small>
    </div>
  </>,
  <>
    <div className="pn-reward pn-rise">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4">
        <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
    <div className="pn-popup-title pn-rise" style={riseOrder(2)}>
      Reward unlocked
    </div>
    <div className="pn-budget pn-rise" style={riseOrder(4)}>
      <span>3 of 3 friends joined</span>
      <span className="pn-meter">
        <i style={{ "--fill": 1 } as CSSProperties} />
      </span>
    </div>
  </>,
  <>
    <div className="pn-popup-title pn-rise">
      Signups per week <b className="pn-lift">+400%</b>
    </div>
    <div className="pn-bars">
      {SIGNUPS_BY_WEEK.map((share, week) => (
        <i
          key={week}
          data-after-launch={week >= REFERRALS_LAUNCHED_AT_WEEK}
          style={{ "--height": share, ...riseOrder(week) } as CSSProperties}
        />
      ))}
    </div>
    <div className="pn-bars-axis">
      <span>before</span>
      <span>referral loop live</span>
    </div>
  </>,
];

export default function YoriPanel() {
  const belt = useBelt(STEPS.length);
  return (
    <PanelFrame
      accent="dialer"
      company="Qlu.ai · Yori.ai Chrome extension"
      title="Any LinkedIn profile, summed up in one click"
      pitch="A Chrome extension that grew through its own referral loop."
      slug="yori"
      highlights={HIGHLIGHTS}
      steps={STEPS}
      belt={belt}
    >
      <div className="pn-window-bar">
        <span className="pn-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="pn-address">linkedin.com/in/amara-o</span>
      </div>
      <div className="pn-browser">
        <div className="pn-profile">
          <span className="pn-avatar pn-avatar-large" />
          <div className="pn-lines">
            <i style={{ "--width": "60%" } as CSSProperties} />
            <i style={{ "--width": "85%" } as CSSProperties} />
            <i />
            <i style={{ "--width": "40%" } as CSSProperties} />
            <i style={{ "--width": "75%" } as CSSProperties} />
          </div>
        </div>
        <div className="pn-popup">
          <div className="pn-popup-brand">Yori</div>
          <SceneStack activeIndex={belt.activeIndex} scenes={SCENES} />
        </div>
      </div>
    </PanelFrame>
  );
}
