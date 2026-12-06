import type { ReactNode } from "react";
import "./stat-icon.css";

// One line drawing per kind of number, in a 24-unit box. The part marked `si-move` is what moves when the icon is animated.
const DRAWINGS = {
  // A paper plane: messages sent.
  outreaches: (
    <g className="si-move">
      <path d="M21 3 3 10.5l7 2.5 2.5 7L21 3zM10 13l5-5" />
    </g>
  ),
  // Two office buildings with lit windows: organizations.
  organizations: (
    <>
      <path d="M3 21h18M5 21V5l8-2v18M13 9l6 2v10" />
      <path className="si-move" d="M8 8h2M8 12h2M8 16h2M16 14h0.01M16 17h0.01" />
    </>
  ),
  // A profile card under a magnifying glass: profiles searched.
  profiles: (
    <>
      <rect x="2.5" y="4" width="13" height="16" rx="2" />
      <circle cx="9" cy="10" r="2.5" />
      <path d="M5.5 16.5c.8-1.6 2-2.5 3.5-2.5s2.7.9 3.5 2.5" />
      <g className="si-move">
        <circle cx="17" cy="15" r="3.5" />
        <path d="m19.5 17.5 2.5 2.5" />
      </g>
    </>
  ),
  // A group of people: users, a team.
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.6-3.6 3.2-6 6.5-6s5.9 2.4 6.5 6" />
      <g className="si-move">
        <circle cx="17" cy="9" r="2.5" />
        <path d="M17 14c2.4 0 4.1 1.7 4.5 4.5" />
      </g>
    </>
  ),
  // A lightning bolt: events handled.
  events: <path className="si-move" d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />,
  // One source fanning out to three ends: channels from one plan.
  channels: (
    <>
      <circle cx="5" cy="12" r="2" />
      <path d="M7 12h4M11 12l6-6M11 12h6M11 12l6 6" />
      <g className="si-move">
        <circle cx="19" cy="6" r="1.6" />
        <circle cx="19" cy="12" r="1.6" />
        <circle cx="19" cy="18" r="1.6" />
      </g>
    </>
  ),
  // One person and a spark: built solo, end to end.
  solo: (
    <>
      <circle cx="10" cy="8" r="3.5" />
      <path d="M3.5 20c.6-3.6 3.2-6 6.5-6s5.9 2.4 6.5 6" />
      <path className="si-move" d="M19 3v5M16.5 5.5h5" />
    </>
  ),
  // A shield with a stroke through it: who is never contacted again.
  suppression: (
    <>
      <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3z" />
      <path className="si-move" d="m9 9 6 6" />
    </>
  ),
  // A pointer clicking: actions.
  actions: (
    <>
      <path className="si-move" d="M5 3l14 7-6 2-2 6L5 3z" />
      <path d="M16 16l4 4" />
    </>
  ),
  // A plug: ways to connect.
  integrations: (
    <>
      <g className="si-move">
        <path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0V7z" />
      </g>
      <path d="M12 17v5" />
    </>
  ),
  // A shield with a tick: safety limits.
  limits: (
    <>
      <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3z" />
      <path className="si-move" d="m9 12 2 2 4-4" />
    </>
  ),
  // A stopwatch: how long it takes.
  time: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M10 2h4M12 2v3" />
      <path className="si-move si-hand" d="M12 13V8" />
    </>
  ),
  // An envelope: contact details.
  contacts: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path className="si-move" d="m3 7 9 6 9-6" />
    </>
  ),
  // A line climbing: signups grew.
  signups: (
    <>
      <path d="M3 20h18" />
      <g className="si-move">
        <path d="m4 16 5-5 4 3 7-7M15 7h5v5" />
      </g>
    </>
  ),
  // A briefcase: business customers.
  customers: (
    <g className="si-move">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
    </g>
  ),
  // A speedometer: how much faster.
  speed: (
    <>
      <path d="M3.5 17a8.5 8.5 0 1 1 17 0" />
      <path className="si-move si-needle" d="M12 17l4-5" />
      <circle cx="12" cy="17" r="1.2" />
    </>
  ),
  // A bug: time spent debugging.
  debugging: (
    <g className="si-move">
      <rect x="8" y="7" width="8" height="12" rx="4" />
      <path d="M12 7V5M9 4l1.5 2M15 4l-1.5 2M8 11H4M8 15H4M16 11h4M16 15h4" />
    </g>
  ),
  // A tray with something arriving: one inbox.
  inbox: (
    <>
      <path d="M3 13l3-8h12l3 8v6H3v-6zM3 13h5l1 3h6l1-3h5" />
      <path className="si-move" d="M12 3v7M9.5 7.5 12 10l2.5-2.5" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type StatKind = keyof typeof DRAWINGS;

// How the marked part moves; stat-icon.css holds one keyframe per motion.
const MOTION: Record<StatKind, string> = {
  outreaches: "drift",
  organizations: "blink",
  profiles: "scan",
  users: "pop",
  events: "pulse",
  channels: "pulse",
  solo: "pulse",
  suppression: "blink",
  actions: "pop",
  integrations: "drift",
  limits: "blink",
  time: "spin",
  contacts: "blink",
  signups: "rise",
  customers: "pop",
  speed: "swing",
  debugging: "drift",
  inbox: "drop",
};

/** The icon for a number. Animated only where there is room to look at it: the hero and the case studies. */
export default function StatIcon({ kind, isAnimated = false }: { kind: StatKind; isAnimated?: boolean }) {
  return (
    <svg
      className="stat-icon"
      data-motion={isAnimated ? MOTION[kind] : undefined}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {DRAWINGS[kind]}
    </svg>
  );
}
