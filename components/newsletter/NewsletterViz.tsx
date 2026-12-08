"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import "@/components/live/live.css";
import "./newsletter.css";
import { Glyph } from "@/components/live/Glyph";
import { boxVars, flowClasses, moveTo, setData, showText, spotVars, usePrefersReducedMotion, useTickWhileVisible, type Box, type Spot } from "@/components/live/live";
import {
  MAIL_FLIGHT_SECONDS,
  NEWCOMER_COUNT,
  SUBSCRIBER_COUNT,
  advanceSimulation,
  atPhase,
  createSimulation,
  readFrame,
  type Frame,
  type Phase,
  type Simulation,
  type SubscriberStatus,
} from "./simulation";

/** Which part of the story to play and light up. Without it the whole issue plays start to finish. */
export type NewsletterFocus = Phase;

function spot(wideX: number, wideY: number, narrowX: number, narrowY: number): Spot {
  return { wide: { x: wideX, y: wideY }, narrow: { x: narrowX, y: narrowY } };
}

const GRID_COLUMNS = 6;
const SUBSCRIBER_SPOTS = Array.from({ length: SUBSCRIBER_COUNT }, (_, index) => {
  const column = index % GRID_COLUMNS;
  const row = Math.floor(index / GRID_COLUMNS);
  return spot(61 + column * 4.9, 9 + row * 6, 8 + column * 16.8, 122 + row * 14);
});

// Wide: left to right. Editor, schedule, Amazon SES, the list. Narrow: the same story top to bottom.
const LAYOUT = {
  height: 31,
  narrowHeight: 204,
  editor: { wide: { x: 0, y: 1, width: 33, height: 29 }, narrow: { x: 0, y: 0, width: 100, height: 62 } } satisfies Box,
  editorToSchedule: { wide: { x: 33, y: 14, width: 8.5, height: 0 }, narrow: { x: 27, y: 62, width: 0, height: 18 } } satisfies Box,
  scheduleToSender: { wide: { x: 41.5, y: 14, width: 10.5, height: 0 }, narrow: { x: 27, y: 80, width: 46, height: 0 } } satisfies Box,
  senderToList: { wide: { x: 53.5, y: 14, width: 5.5, height: 0 }, narrow: { x: 73, y: 93, width: 0, height: 14 } } satisfies Box,
  issueStart: spot(33, 14, 27, 62),
  schedule: spot(41.5, 14, 27, 80),
  sender: spot(52, 14, 73, 80),
  senderLabel: spot(52, 19.5, 73, 89),
  subscribersLabel: spot(59, 3, 0, 113),
  suppressionLabel: spot(59, 28, 0, 165),
  suppressionSlots: [spot(74, 28, 45, 165), spot(78.9, 28, 57, 165)],
  everyChannelLabel: spot(82.5, 28, 40, 173.5),
  optInLabel: spot(99, 3, 0, 192),
  doors: [spot(95.5, 9, 54, 192), spot(95.5, 15, 67, 192)],
};

const CODE_LINES = ["<h1>March news</h1>", "<p>3 updates</p>", "<a>Read more</a>"];

const INITIAL_SIMULATION = atPhase(createSimulation(), "preview");
const INITIAL_FRAME = readFrame(INITIAL_SIMULATION);
// Reduced motion shows one telling moment instead: the issue sent, opens and clicks lit, two people suppressed.
const STILL_SIMULATION = atPhase(createSimulation(), "suppression", 2);

const ISSUE_SPOTS: Record<Frame["issueIs"], Spot> = {
  inEditor: LAYOUT.issueStart,
  scheduled: LAYOUT.schedule,
  atSender: LAYOUT.sender,
  sent: LAYOUT.sender,
};

type DiagramElements = {
  root: HTMLElement;
  issueNumber: HTMLElement;
  issueStatus: HTMLElement;
  issue: HTMLElement;
  mails: HTMLElement[];
  subscribers: HTMLElement[];
  newcomers: HTMLElement[];
  confirmations: HTMLElement[];
  counters: Record<keyof Frame["counters"], HTMLElement>;
};

function collectElements(root: HTMLElement): DiagramElements {
  const all = (name: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-nl="${name}"]`));
  return {
    root,
    issueNumber: all("issue-number")[0],
    issueStatus: all("issue-status")[0],
    issue: all("issue")[0],
    mails: all("mail"),
    subscribers: all("subscriber"),
    newcomers: all("newcomer"),
    confirmations: all("confirmation"),
    counters: {
      subscribers: all("count-subscribers")[0],
      delivered: all("count-delivered")[0],
      opens: all("count-opens")[0],
      clicks: all("count-clicks")[0],
    },
  };
}

function paintIssue(elements: DiagramElements, frame: Frame): void {
  setData(elements.root, "typed", frame.typedLines);
  setData(elements.root, "device", frame.device);
  showText(elements.issueNumber, frame.issueNumber);
  showText(elements.issueStatus, frame.issueStatus);
  setData(elements.issueStatus, "status", frame.issueStatus);
  setData(elements.issue, "is", frame.issueIs);
  moveTo(elements.issue, ISSUE_SPOTS[frame.issueIs]);
  showText(elements.counters.subscribers, frame.counters.subscribers);
  showText(elements.counters.delivered, frame.counters.delivered);
  showText(elements.counters.opens, frame.counters.opens);
  showText(elements.counters.clicks, frame.counters.clicks);
}

function paintList(elements: DiagramElements, frame: Frame): void {
  frame.subscribers.forEach((subscriber, index) => {
    const mail = elements.mails[index];
    setData(mail, "flight", subscriber.mailFlight);
    moveTo(mail, subscriber.mailFlight === "waiting" ? LAYOUT.sender : SUBSCRIBER_SPOTS[index]);

    const person = elements.subscribers[index];
    setData(person, "status", subscriber.status);
    setData(person, "suppressed", subscriber.isSuppressed);
    setData(person, "part", subscriber.isSuppressed ? "suppression" : "send engagement");
    moveTo(person, subscriber.isSuppressed ? LAYOUT.suppressionSlots[subscriber.suppressionSlot] : SUBSCRIBER_SPOTS[index]);
  });
}

function paintNewcomers(elements: DiagramElements, frame: Frame): void {
  frame.newcomers.forEach((newcomer, index) => {
    const person = elements.newcomers[index];
    setData(person, "stage", newcomer.stage);
    moveTo(person, newcomer.stage === "joined" ? SUBSCRIBER_SPOTS[newcomer.takesPlaceOf] : LAYOUT.doors[index]);

    const confirmation = elements.confirmations[index];
    setData(confirmation, "flight", newcomer.confirmationFlight);
    moveTo(confirmation, newcomer.confirmationFlight === "waiting" ? LAYOUT.sender : LAYOUT.doors[index]);
  });
}

function paintFrame(elements: DiagramElements, frame: Frame): void {
  paintIssue(elements, frame);
  paintList(elements, frame);
  paintNewcomers(elements, frame);
}

const MARK_GLYPHS = ["pointer", "cross", "minus", "tick"] as const;

/** A subscriber. `data-status` (or `data-stage` for someone still confirming) on an ancestor decides the look. */
function PersonToken() {
  return (
    <span className="lv-token nl-token">
      <span className="lv-face">
        <Glyph name="person" />
      </span>
      <span className="lv-mark">
        {MARK_GLYPHS.map((name) => (
          <Glyph key={name} name={name} />
        ))}
      </span>
    </span>
  );
}

function MailToken() {
  return (
    <span className="nl-mail-body">
      <Glyph name="mail" />
    </span>
  );
}

function EmailPreview({ device }: { device: Frame["device"] }) {
  return (
    <div className="nl-screen" data-shows={device}>
      <b className="nl-block">March news</b>
      <span className="nl-block nl-text-lines">
        <i />
        <i />
      </span>
      <span className="nl-block nl-read-more">Read more</span>
    </div>
  );
}

const LEGEND: { label: string; status?: SubscriberStatus; stage?: "signedUp" }[] = [
  { label: "Opened", status: "opened" },
  { label: "Clicked", status: "clicked" },
  { label: "Bounced", status: "bounced" },
  { label: "Unsubscribed", status: "unsubscribed" },
  { label: "Confirming", stage: "signedUp" },
];

const DIAGRAM_DESCRIPTION =
  "Animated diagram of a newsletter issue. It is written in an HTML editor with a live preview that flips between " +
  "desktop and phone, then scheduled. At send time Amazon SES delivers it to every subscriber at once. Opens and " +
  "clicks light up. An address that bounces and a person who unsubscribes move to the suppression list, which " +
  "applies on every channel. New subscribers join only after confirming by email.";

export default function NewsletterViz({ focus }: { focus?: NewsletterFocus }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const elementsRef = useRef<DiagramElements | null>(null);
  const simulationRef = useRef<Simulation>(INITIAL_SIMULATION);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!rootRef.current) return;
    elementsRef.current = collectElements(rootRef.current);
    // A still picture shows the focused phase finished, or one telling moment when nothing is focused.
    if (prefersReducedMotion) {
      const stillSimulation = focus ? advanceSimulation(atPhase(createSimulation(), focus), 60, focus) : STILL_SIMULATION;
      paintFrame(elementsRef.current, readFrame(stillSimulation));
    }
  }, [prefersReducedMotion, focus]);

  const playOn = useCallback(
    (elapsedSeconds: number) => {
      if (!elementsRef.current) return;
      simulationRef.current = advanceSimulation(simulationRef.current, elapsedSeconds, focus);
      paintFrame(elementsRef.current, readFrame(simulationRef.current));
    },
    [focus],
  );
  useTickWhileVisible(rootRef, !prefersReducedMotion, playOn);

  const stageStyle = { "--height": LAYOUT.height, "--narrow-height": LAYOUT.narrowHeight, "--nl-mail-flight": `${MAIL_FLIGHT_SECONDS}s` } as CSSProperties;

  return (
    <div className="lv-root nl-root on-surface" ref={rootRef} data-focus={focus} data-typed={INITIAL_FRAME.typedLines} data-device={INITIAL_FRAME.device}>
      <div className="nl-issue">
        <div className="nl-issue-name">
          <span className="lv-heading">
            Issue <span data-nl="issue-number">{INITIAL_FRAME.issueNumber}</span>
          </span>
          <span className="nl-status" data-nl="issue-status" data-status={INITIAL_FRAME.issueStatus}>
            {INITIAL_FRAME.issueStatus}
          </span>
        </div>
        <dl className="nl-counters">
          <div>
            <dt>Subscribers</dt>
            <dd data-nl="count-subscribers">{INITIAL_FRAME.counters.subscribers}</dd>
          </div>
          <div>
            <dt>Delivered</dt>
            <dd data-nl="count-delivered">{INITIAL_FRAME.counters.delivered}</dd>
          </div>
          <div data-tone="opened">
            <dt>Opens</dt>
            <dd data-nl="count-opens">{INITIAL_FRAME.counters.opens}</dd>
          </div>
          <div data-tone="clicked">
            <dt>Clicks</dt>
            <dd data-nl="count-clicks">{INITIAL_FRAME.counters.clicks}</dd>
          </div>
        </dl>
      </div>

      <div className="lv-stage" style={stageStyle} role="img" aria-label={DIAGRAM_DESCRIPTION}>
        <div className="nl-editor lv-at lv-box" style={boxVars(LAYOUT.editor)}>
          <div className="nl-editor-bar">
            <span className="lv-heading" data-part="write">
              Editor
            </span>
            <span className="nl-devices" data-part="preview">
              <span data-shows="desktop">Desktop</span>
              <span data-shows="phone">Phone</span>
            </span>
          </div>
          <div className="nl-editor-panes">
            <div className="nl-code" data-part="write">
              {CODE_LINES.map((line) => (
                <span key={line} className="nl-code-line">
                  {line}
                  <i />
                </span>
              ))}
            </div>
            <div className="nl-preview" data-part="preview">
              <EmailPreview device="desktop" />
              <EmailPreview device="phone" />
            </div>
          </div>
        </div>

        <span className={`lv-at lv-box lv-line ${flowClasses(LAYOUT.editorToSchedule)}`} data-part="schedule" style={boxVars(LAYOUT.editorToSchedule)} />
        <span className={`lv-at lv-box lv-line ${flowClasses(LAYOUT.scheduleToSender)}`} data-part="schedule send" style={boxVars(LAYOUT.scheduleToSender)} />
        <span className={`lv-at lv-box lv-line ${flowClasses(LAYOUT.senderToList)}`} data-part="send engagement" style={boxVars(LAYOUT.senderToList)} />
        <span className="nl-schedule lv-at" data-part="schedule" style={spotVars(LAYOUT.schedule)}>
          <Glyph name="clock" />
          Thu 09:00
        </span>
        <span className="nl-sender lv-at" data-part="send optIn" style={spotVars(LAYOUT.sender)}>
          <Glyph name="mail" />
        </span>
        <span className="nl-sender-name lv-at" data-part="send optIn" style={spotVars(LAYOUT.senderLabel)}>
          Amazon SES
        </span>

        <span className="lv-heading lv-label lv-at" data-part="send engagement" style={spotVars(LAYOUT.subscribersLabel)}>
          Subscribers
        </span>
        {SUBSCRIBER_SPOTS.map((subscriberSpot, index) => (
          <span key={index} className="lv-place lv-at" data-part="send engagement optIn" style={spotVars(subscriberSpot)} />
        ))}

        <span className="lv-heading lv-label lv-at" data-part="suppression" style={spotVars(LAYOUT.suppressionLabel)}>
          Suppression
        </span>
        {LAYOUT.suppressionSlots.map((slot, index) => (
          <span key={index} className="lv-place nl-suppression-slot lv-at" data-part="suppression" style={spotVars(slot)} />
        ))}
        <span className="lv-label lv-at" data-part="suppression" style={spotVars(LAYOUT.everyChannelLabel)}>
          every channel
        </span>

        <span className="lv-heading lv-label nl-opt-in-label lv-at" data-part="optIn" style={spotVars(LAYOUT.optInLabel)}>
          Double opt-in
        </span>
        {LAYOUT.doors.map((door, index) => (
          <span key={index} className="lv-place lv-at" data-part="optIn" style={spotVars(door)} />
        ))}

        {INITIAL_FRAME.subscribers.map((subscriber, index) => (
          <div
            key={index}
            className="lv-mover nl-subscriber"
            data-nl="subscriber"
            data-status={subscriber.status}
            data-suppressed="false"
            data-part="send engagement"
            style={spotVars(SUBSCRIBER_SPOTS[index])}
          >
            <PersonToken />
          </div>
        ))}
        {Array.from({ length: NEWCOMER_COUNT }, (_, index) => (
          <div key={index} className="lv-mover nl-newcomer" data-nl="newcomer" data-stage="away" style={spotVars(LAYOUT.doors[index])}>
            <PersonToken />
          </div>
        ))}

        <div className="lv-mover nl-issue-token" data-nl="issue" data-is={INITIAL_FRAME.issueIs} style={spotVars(ISSUE_SPOTS[INITIAL_FRAME.issueIs])}>
          <span className="nl-issue-body">
            <Glyph name="page" />
          </span>
        </div>
        {SUBSCRIBER_SPOTS.map((_, index) => (
          <div key={index} className="lv-mover nl-mail" data-nl="mail" data-flight="waiting" style={spotVars(LAYOUT.sender)}>
            <MailToken />
          </div>
        ))}
        {LAYOUT.doors.map((_, index) => (
          <div key={index} className="lv-mover nl-mail" data-nl="confirmation" data-flight="waiting" style={spotVars(LAYOUT.sender)}>
            <MailToken />
          </div>
        ))}
      </div>

      <ul className="nl-legend">
        {LEGEND.map((entry) => (
          <li key={entry.label} data-status={entry.status} data-stage={entry.stage}>
            <PersonToken />
            {entry.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
