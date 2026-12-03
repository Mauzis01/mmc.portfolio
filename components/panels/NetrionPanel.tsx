"use client";

import type { CSSProperties } from "react";
import { useBelt } from "@/components/belt/useBelt";
import { PanelFrame, SceneStack, riseOrder, type BeltStep } from "./PanelFrame";

type SeatActivity = { text: string; tone: "accent" | "success" | "warning" };

// budgetInFocus names the daily budget this step spends from, if any.
const STEPS: (BeltStep & { budgetInFocus?: string; activity: SeatActivity[] })[] = [
  {
    pill: "Connect",
    caption: "Connection requests go out with a personal note, and never more than the seat's budget for the day.",
    budgetInFocus: "Connection requests",
    activity: [
      { text: "Connection request sent to Daniel R., with a note", tone: "accent" },
      { text: "Priya M. accepted", tone: "success" },
      { text: "7 more requests wait for tomorrow's budget", tone: "warning" },
    ],
  },
  {
    pill: "InMail",
    caption: "Messages and InMail go out from the rep's own account, so every conversation stays with them.",
    budgetInFocus: "Messages & InMail",
    activity: [
      { text: "InMail sent to a Head of Talent", tone: "accent" },
      { text: "Follow-up message sent to Priya M.", tone: "accent" },
      { text: "Omar T. replied", tone: "success" },
    ],
  },
  {
    pill: "Engage",
    caption: "Likes, comments and posts keep each account active and human between messages.",
    budgetInFocus: "Likes & comments",
    activity: [
      { text: "Liked Maya's post about hiring", tone: "accent" },
      { text: "Commented on Daniel's launch post", tone: "accent" },
      { text: "Published this week's post", tone: "success" },
    ],
  },
  {
    pill: "Warm leads",
    caption: "Find everyone who engaged with a post, or search and export a list. The warmest people come first.",
    budgetInFocus: "Profile views",
    activity: [
      { text: "Found 37 people who engaged with your post", tone: "success" },
      { text: "Exported 120 people from a search", tone: "accent" },
      { text: "Viewed 14 of their profiles", tone: "accent" },
    ],
  },
  {
    pill: "Sequencer sync",
    caption: "The moment someone connects or replies, Sequencer knows and takes the right next step.",
    activity: [
      { text: "Priya M. connected → Sequencer sends her next step", tone: "success" },
      { text: "Omar T. replied → Sequencer stops his plan", tone: "success" },
      { text: "Seat disconnected → Sequencer is told right away", tone: "warning" },
    ],
  },
];

const DAILY_BUDGETS = [
  { action: "Connection requests", used: 18, limit: 25 },
  { action: "Messages & InMail", used: 11, limit: 25 },
  { action: "Profile views", used: 42, limit: 60 },
  { action: "Likes & comments", used: 9, limit: 45 },
];

const ACTIONS = [
  "Connection requests with notes",
  "Messages & InMail",
  "Profile views",
  "People search & export",
  "Likes & comments",
  "People who engaged with a post",
  "Publishing posts",
];

const ACTIVITY_SCENES = STEPS.map((step) => (
  <div key={step.pill} className="pn-feed">
    {step.activity.map((activity, index) => (
      <div key={activity.text} className="pn-rise" data-tone={activity.tone} style={riseOrder(index * 3)}>
        {activity.text}
      </div>
    ))}
  </div>
));

export default function NetrionPanel() {
  const belt = useBelt(STEPS.length);
  const budgetInFocus = STEPS[belt.activeIndex].budgetInFocus;
  return (
    <PanelFrame
      accent="secondary"
      company="Netrion Labs · Outbound that books meetings"
      title="Every Sales Navigator seat, run from one place"
      pitch="I built Netrion so a team can run every LinkedIn Sales Navigator seat it pays for from one place, plugged straight into Sequencer. Each seat has daily safety limits and a warm-up ramp, so accounts don't get restricted."
      visitUrl="https://netrionlabs.com"
      pointsLabel="What each seat can do"
      points={ACTIONS}
      steps={STEPS}
      belt={belt}
    >
      <div className="pn-row">
        <span className="pn-avatar">SK</span>
        <span className="pn-grow">
          Sarah K.
          <small>Sales Navigator seat</small>
        </span>
        <span className="pn-tag" data-tone="warning">
          Warming up · 60%
        </span>
      </div>
      <div className="pn-budgets">
        {DAILY_BUDGETS.map((budget) => (
          <div
            key={budget.action}
            className="pn-budget"
            data-dimmed={budgetInFocus !== undefined && budgetInFocus !== budget.action}
          >
            <span>
              {budget.action}
              <small>
                {budget.used} of {budget.limit} today
              </small>
            </span>
            <span className="pn-meter">
              <i style={{ "--fill": budget.used / budget.limit } as CSSProperties} />
            </span>
          </div>
        ))}
      </div>
      <SceneStack activeIndex={belt.activeIndex} scenes={ACTIVITY_SCENES} />
    </PanelFrame>
  );
}
