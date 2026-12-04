"use client";

import type { CSSProperties, ReactNode } from "react";
import { useBelt } from "@/components/belt/useBelt";
import { PanelFrame, SceneStack, riseOrder, type BeltStep, type Highlight } from "./PanelFrame";

const STEPS: BeltStep[] = [
  { pill: "Ask", caption: "Type it the way you would say it." },
  { pill: "Filter", caption: "It becomes filters a recruiter can adjust." },
  { pill: "Rank", caption: "LLMs score every match. The best rise." },
  { pill: "Enrich", caption: "The top 200 get contact details." },
  { pill: "Collaborate", caption: "Save the shortlist, work it as a team." },
];

const HIGHLIGHTS: Highlight[] = [
  { value: "60M+", label: "profiles, searched in plain English" },
  { value: "< 60s", label: "to a ranked shortlist" },
  { value: "3", label: "engineers, led by me" },
];

const QUERY = "VP Engineering, fintech, New York, ex-Stripe";
// The reply appears once the query has finished typing (1.8s; one rise step is 90ms).
const AFTER_TYPING = 20;

const FILTERS = [
  { field: "Title", value: "VP Engineering" },
  { field: "Industry", value: "Fintech" },
  { field: "Location", value: "New York" },
  { field: "Past company", value: "Stripe" },
];

const SHORTLIST = [
  { initials: "AO", name: "Amara O.", role: "VP Engineering · Ledgerline", match: 96 },
  { initials: "JW", name: "Jonas W.", role: "SVP Engineering · Paywell", match: 93 },
  { initials: "ML", name: "Mei L.", role: "VP Platform · Coinstack", match: 89 },
];

const ENRICHED_FACTS = [
  { field: "Work email", value: "a•••@ledgerline.com" },
  { field: "Company health", value: "Revenue growing · Yahoo Finance" },
  { field: "Enriched", value: "Top 200 matches · 100 more on demand" },
];

const TEAM_ACTIVITY = [
  { text: "Sana added Amara O. to the shortlist", tone: "accent" },
  { text: "Bilal left a note on Jonas W.", tone: "accent" },
  { text: "Shortlist shared with the hiring team", tone: "success" },
];

const SCENES: ReactNode[] = [
  <>
    <div className="pn-bubble pn-rise" style={riseOrder(AFTER_TYPING)}>
      Got it: a <b>VP of Engineering</b> in <b>fintech</b>, based in <b>New York</b>, who used to work at <b>Stripe</b>.
    </div>
    <div className="pn-note pn-rise" style={riseOrder(AFTER_TYPING + 3)}>
      Searching 60M+ profiles
    </div>
    <div className="pn-lines pn-rise" style={riseOrder(AFTER_TYPING + 4)}>
      <i />
      <i style={{ "--width": "72%" } as CSSProperties} />
      <i style={{ "--width": "46%" } as CSSProperties} />
    </div>
  </>,
  <>
    <div className="pn-filters">
      {FILTERS.map((filter, index) => (
        <span key={filter.field} className="pn-filter pn-rise" style={riseOrder(index * 2)}>
          <small>{filter.field}</small>
          {filter.value}
        </span>
      ))}
      <span className="pn-filter pn-filter-add pn-rise" style={riseOrder(FILTERS.length * 2)}>
        + Add filter
      </span>
    </div>
    <div className="pn-note pn-rise" style={riseOrder(FILTERS.length * 2 + 2)}>
      Narrowed from 60M+ profiles to the people who fit
    </div>
  </>,
  <>
    {SHORTLIST.map((person, index) => (
      <div key={person.name} className="pn-row pn-rise" style={riseOrder(index * 2)}>
        <span className="pn-avatar">{person.initials}</span>
        <span className="pn-grow">
          {person.name}
          <small>{person.role}</small>
        </span>
        <span className="pn-score">
          <b>{person.match}% match</b>
          <span className="pn-meter">
            <i style={{ "--fill": person.match / 100 } as CSSProperties} />
          </span>
        </span>
      </div>
    ))}
    <div className="pn-note pn-rise" style={riseOrder(7)}>
      <span className="pn-tag" data-tone="success">
        Shortlist ready in 41 seconds
      </span>
    </div>
  </>,
  <>
    <div className="pn-row pn-rise">
      <span className="pn-avatar">{SHORTLIST[0].initials}</span>
      <span className="pn-grow">
        {SHORTLIST[0].name}
        <small>{SHORTLIST[0].role}</small>
      </span>
      <span className="pn-tag" data-tone="success">
        Contact found
      </span>
    </div>
    <div className="pn-facts">
      {ENRICHED_FACTS.map((fact, index) => (
        <div key={fact.field} className="pn-rise" style={riseOrder(index * 2 + 2)}>
          <small>{fact.field}</small>
          <span>{fact.value}</span>
        </div>
      ))}
    </div>
  </>,
  <>
    <div className="pn-row pn-rise">
      <span className="pn-grow">
        Assignment · VP Engineering, NYC fintech
        <small>12 people shortlisted · 3 teammates</small>
      </span>
      <span className="pn-avatars">
        <span className="pn-avatar">SA</span>
        <span className="pn-avatar">BK</span>
        <span className="pn-avatar">MC</span>
      </span>
    </div>
    <div className="pn-feed">
      {TEAM_ACTIVITY.map((activity, index) => (
        <div key={activity.text} className="pn-rise" data-tone={activity.tone} style={riseOrder(index * 3 + 2)}>
          {activity.text}
        </div>
      ))}
    </div>
  </>,
];

export default function QluSearchPanel() {
  const belt = useBelt(STEPS.length);
  return (
    <PanelFrame
      accent="voice"
      isHeadline
      company="Qlu.ai · AI executive search"
      title="Describe the person. Get a ranked shortlist."
      pitch="Recruiter research that took days now takes under a minute."
      slug="qlu-search"
      highlights={HIGHLIGHTS}
      steps={STEPS}
      belt={belt}
    >
      <div className="pn-search" data-typing={belt.activeIndex === 0}>
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5 14 14" strokeLinecap="round" />
        </svg>
        <span className="pn-typed" style={{ "--characters": QUERY.length } as CSSProperties}>
          {QUERY}
          <i />
        </span>
      </div>
      <SceneStack activeIndex={belt.activeIndex} scenes={SCENES} />
    </PanelFrame>
  );
}
