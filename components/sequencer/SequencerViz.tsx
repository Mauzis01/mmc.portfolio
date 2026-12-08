"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import "./sequencer.css";
import {
  CHANNELS,
  DAY_SECONDS,
  PERSONAS,
  PHONE_QUEUE_SLOTS,
  SIGNAL_SECONDS,
  STAGE_SECONDS,
  advanceSimulation,
  channelOf,
  createSimulation,
  dayOfStep,
  fastForward,
  isSendWindowOpen,
  journeyOfFeatured,
  type ChannelId,
  type Journey,
  type Person,
  type Signal,
  type Simulation,
  type Stage,
} from "./simulation";

// Every position is in hundredths of the stage width (CSS `cqw`), so the whole graphic scales with its box.
type Point = { x: number; y: number };

type Station = "qualified" | "meeting" | "deal" | "stopped";

type Layout = {
  height: number;
  audienceLabel: Point;
  channelsLabel: Point;
  outcomesLabel: Point;
  poolSpots: Point[];
  workerCard: { x: number; y: number; width: number; height: number };
  workerLabel: Point;
  queueLabel: Point;
  queueSpots: Point[];
  // Where a person leaves the Sequencer for a channel, and the line they follow to reach that channel's row.
  laneGates: Point[];
  rail: { from: Point; to: Point } | null;
  laneStarts: Point[];
  laneHeads: Point[];
  signalStarts: Point[];
  signalEnds: Point[];
  seats: Point[];
  outcomeWords: Point[];
  stations: Record<Station, Point>;
  stationLabels: Record<Station, Point>;
  // People from different channels stand side by side at a station instead of on top of each other.
  stationStackStep: number;
};

function gridSpots(columns: number, rows: number, first: Point, step: Point): Point[] {
  return Array.from({ length: columns * rows }, (_, index) => {
    const row = Math.floor(index / columns);
    const isShiftedRow = row % 2 === 1;
    return {
      x: first.x + (index % columns) * step.x + (isShiftedRow ? step.x / 2 : 0),
      y: first.y + row * step.y,
    };
  });
}

// Desktop: left to right. Audience, Sequencer, one row per channel, outcomes. Every column shares the six channel rows.
function createWideLayout(): Layout {
  const laneYs = [11, 18, 25, 32, 39, 46];
  const onEachLane = (x: number) => laneYs.map((y) => ({ x, y }));
  const stationAt = (laneIndex: number, x: number) => ({ x, y: laneYs[laneIndex] });
  return {
    height: 51,
    audienceLabel: { x: 0, y: 3 },
    channelsLabel: { x: 42.5, y: 3 },
    outcomesLabel: { x: 78.5, y: 3 },
    poolSpots: gridSpots(2, 6, { x: 3.5, y: 11 }, { x: 6, y: 7 }),
    workerCard: { x: 19, y: 0, width: 19, height: 51 },
    workerLabel: { x: 20.8, y: 3 },
    queueLabel: { x: 20.8, y: 11 },
    queueSpots: gridSpots(2, 4, { x: 24, y: 18 }, { x: 6, y: 7 }),
    laneGates: onEachLane(38),
    rail: null,
    laneStarts: onEachLane(38),
    laneHeads: onEachLane(42.5),
    signalStarts: onEachLane(39.6),
    signalEnds: onEachLane(68.2),
    seats: onEachLane(72),
    outcomeWords: onEachLane(68),
    stations: { qualified: stationAt(0, 81), meeting: stationAt(1, 81), deal: stationAt(2, 81), stopped: stationAt(4, 81) },
    stationLabels: { qualified: stationAt(0, 89), meeting: stationAt(1, 89), deal: stationAt(2, 89), stopped: stationAt(4, 89) },
    stationStackStep: 1.4,
  };
}

// Phone: top to bottom. Audience, the Sequencer, a rail down the left that feeds one row per channel, then outcomes.
// Rows leave room above each line for its label, so a person walking the line never covers the text.
// The audience stands in one row and the queue holds only a few people, so there is little to take in at once.
function createNarrowLayout(): Layout {
  const laneYs = [58, 73.5, 89, 104.5, 120, 135.5];
  const railX = 3;
  const cardTop = 18;
  const cardBottom = 37;
  const onEachLane = (x: number) => laneYs.map((y) => ({ x, y }));
  const stationXs = { qualified: 8, meeting: 34, deal: 60, stopped: 87 };
  const onEachStation = (xOffset: number, y: number) => ({
    qualified: { x: stationXs.qualified + xOffset, y },
    meeting: { x: stationXs.meeting + xOffset, y },
    deal: { x: stationXs.deal + xOffset, y },
    stopped: { x: stationXs.stopped + xOffset, y },
  });
  return {
    height: 184,
    audienceLabel: { x: 0, y: 2 },
    channelsLabel: { x: 11, y: 43 },
    outcomesLabel: { x: 0, y: 148 },
    poolSpots: gridSpots(12, 1, { x: 5.4, y: 10.5 }, { x: 8.1, y: 0 }),
    workerCard: { x: 0, y: cardTop, width: 100, height: cardBottom - cardTop },
    workerLabel: { x: 3, y: 22.5 },
    queueLabel: { x: 3, y: 30 },
    queueSpots: gridSpots(PHONE_QUEUE_SLOTS, 1, { x: 62, y: 27.5 }, { x: 12, y: 0 }),
    laneGates: laneYs.map(() => ({ x: railX, y: cardBottom })),
    rail: { from: { x: railX, y: cardBottom }, to: { x: railX, y: laneYs[laneYs.length - 1] } },
    laneStarts: onEachLane(railX),
    laneHeads: onEachLane(11),
    signalStarts: onEachLane(7),
    signalEnds: onEachLane(85.5),
    seats: onEachLane(93.5),
    outcomeWords: onEachLane(86.5),
    stations: onEachStation(0, 168),
    stationLabels: onEachStation(2.4, 158),
    stationStackStep: 2,
  };
}

const WIDE_LAYOUT = createWideLayout();
const NARROW_LAYOUT = createNarrowLayout();
const INITIAL_SIMULATION = createSimulation();

// Start from a busy mid-day frame so the first view (and the reduced-motion still) already tells the story.
const WARM_START_SECONDS = 34;
const LONGEST_WAIT_FOR_A_STORY_SECONDS = 30;
// People who reached the same station stand side by side, a few abreast.
const PEOPLE_ABREAST_AT_STATION = 4;
const NOT_YET_SENT_STAGES: Stage[] = ["audience", "toQueue", "queued"];
const LONGEST_FRAME_SECONDS = 0.1;
const MIN_FRAME_MS = 1000 / 30;
const FADE_SECONDS = 0.5;
const ARRIVE_SECONDS = 0.7;
// The phone plays the campaign at half speed: a touch crosses the screen slowly enough to follow.
const NARROW_PACE = 0.5;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const STATIONS: { id: Station; label: string }[] = [
  { id: "qualified", label: "Qualified" },
  { id: "meeting", label: "Meeting" },
  { id: "deal", label: "Deal" },
  { id: "stopped", label: "Stopped" },
];

// Which part of the story each stage belongs to, so a focus can light up the right people.
const PART_BY_STAGE: Record<Stage, string | null> = {
  audience: "audience",
  toQueue: "audience worker",
  queued: "worker",
  toSeat: null,
  seated: null,
  backToQueue: null,
  qualified: "deal",
  meeting: "deal",
  deal: "deal",
  stopped: "reply",
  unanswered: "reply",
};

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener("change", onChange);
      return () => mediaQueryList.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

// The phone layout is chosen by the graphic's own width, so it also fits a narrow column on a wide screen.
const NARROW_BELOW_PIXELS = 680;

function useIsNarrow(rootRef: RefObject<HTMLElement | null>): boolean {
  const [isNarrow, setIsNarrow] = useState(false);
  useLayoutEffect(() => {
    // The column around the graphic, not the graphic: the phone layout caps its own width.
    const column = rootRef.current?.parentElement;
    if (!column) return;
    const measure = () => setIsNarrow(column.getBoundingClientRect().width < NARROW_BELOW_PIXELS);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(column);
    return () => observer.disconnect();
  }, [rootRef]);
  return isNarrow;
}

function placeAt(point: Point): CSSProperties {
  return { left: `${point.x}cqw`, top: `${point.y}cqw` };
}

function moveTo(point: Point): string {
  return `translate(${point.x}cqw, ${point.y}cqw)`;
}

// Lanes are straight: either across (desktop) or down (phone).
function lineBetween(from: Point, to: Point): CSSProperties {
  if (from.y === to.y) return { ...placeAt(from), width: `${to.x - from.x}cqw` };
  return { ...placeAt(from), height: `${to.y - from.y}cqw` };
}

type Stop = { point: Point; opacity: number; at: number };

type Motion = { key: string; stops: Stop[]; seconds: number; secondsIn: number };

function fadeAt(point: Point, fromOpacity: number, toOpacity: number): Stop[] {
  return [
    { point, opacity: fromOpacity, at: 0 },
    { point, opacity: toOpacity, at: 1 },
  ];
}

// Two stops even when standing still: with one, the browser would drift back to where the token was first drawn.
function restAt(point: Point): Stop[] {
  return fadeAt(point, 1, 1);
}

// Spreads the stops by distance so the token keeps one speed around a corner.
function travelAlong(points: Point[]): Stop[] {
  const distances = points.map((point, index) => {
    if (index === 0) return 0;
    return Math.hypot(point.x - points[index - 1].x, point.y - points[index - 1].y);
  });
  const totalDistance = distances.reduce((total, distance) => total + distance, 0);
  let travelled = 0;
  return points.map((point, index) => {
    travelled += distances[index];
    return { point, opacity: 1, at: totalDistance === 0 ? index : travelled / totalDistance };
  });
}

// Walk to a station, stand there, and fade away if this is as far as the person goes.
function arriveAt(from: Point, station: Point, stageSeconds: number, leavesAfter: boolean): Stop[] {
  const arrived = { point: station, opacity: 1, at: ARRIVE_SECONDS / stageSeconds };
  if (!leavesAfter) return [{ point: from, opacity: 1, at: 0 }, arrived, { ...arrived, at: 1 }];
  return [
    { point: from, opacity: 1, at: 0 },
    arrived,
    { ...arrived, at: 1 - FADE_SECONDS / stageSeconds },
    { point: station, opacity: 0, at: 1 },
  ];
}

function stopsOfPerson(person: Person, personIndex: number, layout: Layout): Stop[] {
  const laneIndex = CHANNELS.findIndex((channel) => channel.id === channelOf(person));
  const pool = layout.poolSpots[personIndex];
  const queue = layout.queueSpots[person.queueSlot];
  const laneGate = layout.laneGates[laneIndex];
  const laneStart = layout.laneStarts[laneIndex];
  const seat = layout.seats[laneIndex];
  const stationSpot = (station: Station) => ({
    x: layout.stations[station].x + (personIndex % PEOPLE_ABREAST_AT_STATION) * layout.stationStackStep,
    y: layout.stations[station].y,
  });
  const stageSeconds = STAGE_SECONDS[person.stage] ?? 0;
  const isFurthestStage = person.furthestDealStage === person.stage;

  if (person.stage === "audience") return fadeAt(pool, 0, 1);
  if (person.stage === "toQueue") return travelAlong([pool, queue]);
  if (person.stage === "queued") return restAt(queue);
  if (person.stage === "toSeat") return travelAlong([queue, laneGate, laneStart, seat]);
  if (person.stage === "seated") return restAt(seat);
  if (person.stage === "backToQueue") return travelAlong([seat, laneStart, laneGate, queue]);
  if (person.stage === "qualified") return arriveAt(seat, stationSpot("qualified"), stageSeconds, isFurthestStage);
  if (person.stage === "meeting") return arriveAt(stationSpot("qualified"), stationSpot("meeting"), stageSeconds, isFurthestStage);
  if (person.stage === "deal") return arriveAt(stationSpot("meeting"), stationSpot("deal"), stageSeconds, true);
  if (person.stage === "stopped") return arriveAt(seat, stationSpot("stopped"), stageSeconds, true);
  return fadeAt(seat, 1, 0);
}

function motionOfPerson(simulation: Simulation, personIndex: number, layout: Layout): Motion {
  const person = simulation.people[personIndex];
  return {
    key: `${person.stage} ${person.stageStartedAt}`,
    stops: stopsOfPerson(person, personIndex, layout),
    seconds: person.stage === "audience" ? FADE_SECONDS : (STAGE_SECONDS[person.stage] ?? 0),
    secondsIn: simulation.clockSeconds - person.stageStartedAt,
  };
}

function hasDeparted(signal: Signal | undefined): signal is Signal {
  return signal !== undefined && signal.secondsTravelled >= 0;
}

function motionOfSignal(signal: Signal | undefined, laneIndex: number, layout: Layout): Motion {
  const start = layout.signalStarts[laneIndex];
  const end = layout.signalEnds[laneIndex];
  if (!hasDeparted(signal)) return { key: "hidden", stops: fadeAt(start, 0, 0), seconds: 0, secondsIn: 0 };
  return {
    key: `signal ${signal.id}`,
    stops: travelAlong(signal.leg === "toPerson" ? [start, end] : [end, start]),
    seconds: SIGNAL_SECONDS,
    secondsIn: signal.secondsTravelled,
  };
}

type Playing = Map<Element, string>;

type Painter = { playing: Playing; isStill: boolean; pace: number };

// The browser runs each move on its own; we only speak up when something starts a new move.
function playOnce(
  painter: Painter,
  element: HTMLElement,
  key: string,
  keyframes: Keyframe[],
  seconds: number,
  secondsIn: number,
): void {
  if (painter.playing.get(element) === key) return;
  painter.playing.set(element, key);
  for (const previous of element.getAnimations()) previous.cancel();
  const animation = element.animate(keyframes, { duration: Math.max(seconds, 0.001) * 1000, fill: "both" });
  animation.currentTime = Math.min(Math.max(secondsIn, 0), seconds) * 1000;
  animation.playbackRate = painter.pace;
  if (painter.isStill) animation.pause();
}

function playMotion(painter: Painter, element: HTMLElement, motion: Motion): void {
  const keyframes = motion.stops.map((stop) => ({
    transform: moveTo(stop.point),
    opacity: stop.opacity,
    offset: Math.min(1, stop.at),
    easing: "ease-in-out",
  }));
  playOnce(painter, element, motion.key, keyframes, motion.seconds, motion.secondsIn);
}

function setData(element: HTMLElement, name: string, value: string): void {
  if (element.dataset[name] !== value) element.dataset[name] = value;
}

function showText(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

type DiagramElements = {
  people: HTMLElement[];
  nameTags: HTMLElement[];
  journeyName: HTMLElement;
  journeyLine: HTMLElement;
  journeySteps: HTMLElement[];
  journeyChannels: HTMLElement[];
  journeyWords: HTMLElement[];
  journeyMeeting: HTMLElement;
  journeyDeal: HTMLElement;
  signals: HTMLElement[];
  outcomeWords: HTMLElement[];
  laneHeads: HTMLElement[];
  weekdays: HTMLElement[];
  needle: HTMLElement;
  sendingStatus: HTMLElement;
  counters: Record<"sent" | "replies" | "positive" | "meetings", HTMLElement>;
};

function collectElements(root: HTMLElement): DiagramElements {
  const all = (name: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-sq="${name}"]`));
  return {
    people: all("person"),
    nameTags: all("name-tag"),
    journeyName: all("journey-name")[0],
    journeyLine: all("journey-line")[0],
    journeySteps: all("journey-step"),
    journeyChannels: all("journey-channel"),
    journeyWords: all("journey-word"),
    journeyMeeting: all("journey-meeting")[0],
    journeyDeal: all("journey-deal")[0],
    signals: all("signal"),
    outcomeWords: all("outcome-word"),
    laneHeads: all("lane-head"),
    weekdays: all("weekday"),
    needle: all("needle")[0],
    sendingStatus: all("sending-status")[0],
    counters: {
      sent: all("count-sent")[0],
      replies: all("count-replies")[0],
      positive: all("count-positive")[0],
      meetings: all("count-meetings")[0],
    },
  };
}

// How many plan steps have gone out to this person; the dots under their token fill to match.
function touchesStarted(person: Person): number {
  return NOT_YET_SENT_STAGES.includes(person.stage) ? person.planStep : person.planStep + 1;
}

function paintPeople(
  painter: Painter,
  elements: DiagramElements,
  simulation: Simulation,
  journey: Journey | null,
  layout: Layout,
): void {
  simulation.people.forEach((person, personIndex) => {
    const element = elements.people[personIndex];
    const isFeatured = journey !== null && simulation.featured?.personIndex === personIndex;
    playMotion(painter, element, motionOfPerson(simulation, personIndex, layout));
    setData(element, "stage", person.stage);
    setData(element, "part", PART_BY_STAGE[person.stage] ?? channelOf(person));
    setData(element, "touches", String(touchesStarted(person)));
    setData(element, "featured", String(isFeatured));
    if (isFeatured) showText(elements.nameTags[personIndex], journey.firstName);
  });
}

// Between two stories the finished one stays on screen, so there is always a story to read.
function paintJourney(elements: DiagramElements, journey: Journey | null): void {
  if (journey === null) return;
  showText(elements.journeyName, `${journey.firstName} · ${journey.role}`);
  showText(elements.journeyLine, journey.line);
  journey.steps.forEach((step, stepIndex) => {
    setData(elements.journeySteps[stepIndex], "state", step.state);
    setData(elements.journeySteps[stepIndex], "tone", step.channelId);
    showText(elements.journeyChannels[stepIndex], step.channelName);
    showText(elements.journeyWords[stepIndex], step.word);
  });
  setData(elements.journeyMeeting, "state", journey.meeting);
  setData(elements.journeyDeal, "state", journey.deal);
}

function paintLanes(painter: Painter, elements: DiagramElements, simulation: Simulation, layout: Layout): void {
  CHANNELS.forEach((channel, laneIndex) => {
    const signal = simulation.signals.find((candidate) => candidate.channelId === channel.id);
    const signalElement = elements.signals[laneIndex];
    playMotion(painter, signalElement, motionOfSignal(signal, laneIndex, layout));
    const outcome = hasDeparted(signal) ? signal.outcome : null;
    setData(signalElement, "kind", outcome ?? "sent");
    setData(signalElement, "part", outcome ? `reply ${channel.id}` : channel.id);
    setData(signalElement, "featured", String(hasDeparted(signal) && signal.personIndex === simulation.featured?.personIndex));

    const word = elements.outcomeWords[laneIndex];
    setData(word, "shown", String(outcome !== null));
    if (outcome) {
      showText(word, channel.outcomeWords[outcome]);
      setData(word, "kind", outcome);
    }

    const sentToday = simulation.sentTodayByChannel[channel.id];
    const head = elements.laneHeads[laneIndex];
    setData(head, "sent", String(sentToday));
    setData(head, "full", String(sentToday >= channel.dailyLimit));
  });
}

function paintCampaign(painter: Painter, elements: DiagramElements, simulation: Simulation): void {
  const acrossTheDay = [{ transform: "translateX(0%)" }, { transform: "translateX(100%)" }];
  playOnce(painter, elements.needle, `day ${simulation.dayIndex}`, acrossTheDay, DAY_SECONDS, simulation.secondsIntoDay);
  const today = simulation.dayIndex % WEEKDAYS.length;
  elements.weekdays.forEach((weekday, index) => setData(weekday, "today", String(index === today)));
  const isSending = isSendWindowOpen(simulation);
  showText(elements.sendingStatus, isSending ? "Sending" : "After hours");
  setData(elements.sendingStatus, "sending", String(isSending));
  showText(elements.counters.sent, String(simulation.totals.sent));
  showText(elements.counters.replies, String(simulation.totals.replies));
  showText(elements.counters.positive, String(simulation.totals.positive));
  showText(elements.counters.meetings, String(simulation.totals.meetings));
}

function paintSimulation(painter: Painter, elements: DiagramElements, simulation: Simulation, layout: Layout): void {
  const journey = journeyOfFeatured(simulation);
  paintPeople(painter, elements, simulation, journey, layout);
  paintLanes(painter, elements, simulation, layout);
  paintCampaign(painter, elements, simulation);
  paintJourney(elements, journey);
}

// Runs ahead until the featured person is a few steps into their plan, so the opening frame has a story in it.
function createBusySimulation(queueSlots: number): Simulation {
  const stepSeconds = 0.05;
  let simulation = fastForward(createSimulation(queueSlots), WARM_START_SECONDS, Math.random);
  for (let waited = 0; waited < LONGEST_WAIT_FOR_A_STORY_SECONDS; waited += stepSeconds) {
    const featuredPerson = simulation.featured ? simulation.people[simulation.featured.personIndex] : null;
    if (featuredPerson?.stage === "seated" && featuredPerson.planStep >= 1) break;
    simulation = advanceSimulation(simulation, stepSeconds, Math.random);
  }
  return simulation;
}

// Moves already handed to the browser keep running on their own, so freeze and thaw them with the loop.
function freezeMoves(root: HTMLElement): void {
  for (const animation of root.getAnimations({ subtree: true })) {
    if (animation.playState === "running") animation.pause();
  }
}

function thawMoves(root: HTMLElement): void {
  for (const animation of root.getAnimations({ subtree: true })) {
    if (animation.playState === "paused") animation.play();
  }
}

type GlyphName = ChannelId | "person" | "positive" | "negative" | "noReply";

const GLYPH_PATHS: Record<GlyphName, string> = {
  person: "M8 8.2a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8ZM2.6 14.6c.5-3 2.6-4.6 5.4-4.6s4.9 1.6 5.4 4.6Z",
  email: "M2 4h12v8.5H2zM2.3 4.4 8 9l5.7-4.6",
  linkedin: "M3.6 7v6M3.6 3.6v.4M7.4 13V7M7.4 9.6a2.6 2.6 0 0 1 5.2 0V13",
  whatsapp: "M8 2.2a5.8 5.8 0 0 0-5 8.8l-.8 2.8 2.9-.8A5.8 5.8 0 1 0 8 2.2ZM6.1 6.2c.2 2 1.7 3.5 3.7 3.7",
  sms: "M2.5 3.5h11v7.2H7.6l-3 2.4v-2.4H2.5ZM5.6 7.1h.01M8 7.1h.01M10.4 7.1h.01",
  voice: "M3 6.5v3M6.3 4v8M9.7 2v12M13 5.5v5",
  dialer: "M4.2 2h2.6l1.2 3.4-1.7 1.1a7.5 7.5 0 0 0 3.2 3.2l1.1-1.7L14 9.2v2.6c0 1.2-1 2.2-2.2 2.2A9.8 9.8 0 0 1 2 4.2C2 3 3 2 4.2 2Z",
  positive: "M3 8.5l3.2 3.2L13 4.8",
  negative: "M4 4l8 8M12 4l-8 8",
  noReply: "M4 8h8",
};

function Glyph({ name }: { name: GlyphName }) {
  return (
    <svg className="sq-glyph" data-glyph={name} viewBox="0 0 16 16" aria-hidden="true">
      <path d={GLYPH_PATHS[name]} />
    </svg>
  );
}

const DIAGRAM_DESCRIPTION =
  "Animated diagram of a Sequencer campaign. People from the audience - VP Sales, RevOps and Founders - " +
  "are released in small batches during the send window, several at the same moment on different channels: " +
  "email, LinkedIn, WhatsApp, SMS, an AI call or a dialer task, each within its daily limit. " +
  "Dots under each person show how far they are through their four-step plan. " +
  "A positive reply stops the plan and moves the person to Qualified, then Meeting, then Deal. " +
  "A negative reply stops their plan for good. One person at a time is followed step by step above the diagram.";

const INITIAL_PLAN = PERSONAS[0].plan;

function PlanDots({ plan }: { plan: ChannelId[] }) {
  return (
    <span className="sq-steps">
      {plan.map((channelId, stepIndex) => (
        <i key={stepIndex} data-tone={channelId} />
      ))}
    </span>
  );
}

/** Which part of the campaign to emphasise; everything else stays readable. */
export type SequencerFocus = ChannelId | "audience" | "schedule" | "worker" | "reply" | "deal";

export default function SequencerViz({ focus }: { focus?: SequencerFocus }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<Simulation | null>(null);
  const isNarrow = useIsNarrow(rootRef);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const layout = isNarrow ? NARROW_LAYOUT : WIDE_LAYOUT;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const elements = collectElements(root);
    const pace = layout === NARROW_LAYOUT ? NARROW_PACE : 1;
    const painter: Painter = { playing: new Map(), isStill: prefersReducedMotion, pace };
    // Each layout has its own queue size, so switching layout starts a fresh campaign.
    const queueSlots = layout.queueSpots.length;
    if (simulationRef.current?.queueSlots !== queueSlots) {
      simulationRef.current = createBusySimulation(queueSlots);
    }
    paintSimulation(painter, elements, simulationRef.current, layout);
    if (prefersReducedMotion) return;

    let frameRequest = 0;
    let lastFrameAt = 0;
    let isOnScreen = false;

    const drawFrame = (now: number) => {
      frameRequest = requestAnimationFrame(drawFrame);
      if (now - lastFrameAt < MIN_FRAME_MS) return;
      const elapsedSeconds = Math.min(Math.max(0, now - lastFrameAt) / 1000, LONGEST_FRAME_SECONDS) * pace;
      lastFrameAt = now;
      const advanced = advanceSimulation(simulationRef.current ?? createSimulation(queueSlots), elapsedSeconds, Math.random);
      simulationRef.current = advanced;
      paintSimulation(painter, elements, advanced, layout);
    };

    const runOnlyWhileVisible = () => {
      cancelAnimationFrame(frameRequest);
      if (!isOnScreen || document.hidden) {
        freezeMoves(root);
        return;
      }
      thawMoves(root);
      lastFrameAt = performance.now();
      frameRequest = requestAnimationFrame(drawFrame);
    };

    const observer = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting;
      runOnlyWhileVisible();
    });
    observer.observe(root);
    document.addEventListener("visibilitychange", runOnlyWhileVisible);

    return () => {
      cancelAnimationFrame(frameRequest);
      root.getAnimations({ subtree: true }).forEach((move) => move.cancel());
      observer.disconnect();
      document.removeEventListener("visibilitychange", runOnlyWhileVisible);
    };
  }, [layout, prefersReducedMotion]);

  const card = layout.workerCard;
  const stageStyle = { aspectRatio: `100 / ${layout.height}` };
  const cardStyle = { ...placeAt(card), width: `${card.width}cqw`, height: `${card.height}cqw` };

  return (
    <div className="sq-root on-surface" ref={rootRef} data-narrow={isNarrow} data-focus={focus}>
      <div className="sq-campaign">
        <div className="sq-campaign-name" data-part="schedule">
          <span className="sq-heading">Campaign</span>
          <span className="sq-sending" data-sq="sending-status" data-sending="true">
            Sending
          </span>
        </div>
        <div className="sq-schedule" data-part="schedule">
          <div className="sq-weekdays">
            {WEEKDAYS.map((weekday, index) => (
              <span key={weekday} data-sq="weekday" data-today={index === 0}>
                {weekday}
              </span>
            ))}
          </div>
          <div className="sq-day">
            <span className="sq-send-window" />
            <span className="sq-needle" data-sq="needle" />
          </div>
          <div className="sq-hours">
            <span>09:00</span>
            <span>17:00</span>
          </div>
        </div>
        <dl className="sq-counters">
          <div>
            <dt>Sent</dt>
            <dd data-sq="count-sent">{INITIAL_SIMULATION.totals.sent}</dd>
          </div>
          <div>
            <dt>Replies</dt>
            <dd data-sq="count-replies">{INITIAL_SIMULATION.totals.replies}</dd>
          </div>
          <div data-kind="positive">
            <dt>Positive</dt>
            <dd data-sq="count-positive">{INITIAL_SIMULATION.totals.positive}</dd>
          </div>
          <div>
            <dt>Meetings</dt>
            <dd data-sq="count-meetings">{INITIAL_SIMULATION.totals.meetings}</dd>
          </div>
        </dl>
      </div>

      <div className="sq-journey">
        <div className="sq-journey-head">
          <span className="sq-heading">Following one person</span>
          <strong className="sq-journey-name" data-sq="journey-name">
            Alex · {PERSONAS[0].name}
          </strong>
          <span className="sq-journey-line" data-sq="journey-line">
            Day 1: {CHANNELS[0].name} is next in the plan.
          </span>
        </div>
        <ol className="sq-journey-steps">
          {INITIAL_PLAN.map((channelId, stepIndex) => (
            <li key={stepIndex} data-sq="journey-step" data-state="upcoming" data-tone={channelId}>
              <span className="sq-journey-day">Day {dayOfStep(stepIndex)}</span>
              <b data-sq="journey-channel">{CHANNELS.find((channel) => channel.id === channelId)?.name}</b>
              <span className="sq-journey-word" data-sq="journey-word">
                Planned
              </span>
            </li>
          ))}
          <li data-sq="journey-meeting" data-state="upcoming" data-milestone="true">
            <span className="sq-journey-day">Then</span>
            <b>Meeting</b>
          </li>
          <li data-sq="journey-deal" data-state="upcoming" data-milestone="true">
            <span className="sq-journey-day">Then</span>
            <b>Deal</b>
          </li>
        </ol>
      </div>

      <div className="sq-stage" style={stageStyle} role="img" aria-label={DIAGRAM_DESCRIPTION}>
        <span className="sq-heading sq-label" data-part="audience" style={placeAt(layout.audienceLabel)}>
          Audience
        </span>
        <span className="sq-heading sq-label" style={placeAt(layout.channelsLabel)}>
          Channels<span className="sq-wide-only"> · sent today</span>
        </span>
        <span className="sq-heading sq-label" data-part="deal reply" style={placeAt(layout.outcomesLabel)}>
          Outcomes
        </span>

        {layout.poolSpots.map((spot, index) => (
          <span key={index} className="sq-spot" data-part="audience" style={placeAt(spot)} />
        ))}

        <div className="sq-worker" data-part="worker" style={cardStyle} />
        <span className="sq-worker-name sq-label" data-part="worker" style={placeAt(layout.workerLabel)}>
          Sequencer
        </span>
        <span className="sq-heading sq-label" data-part="worker" style={placeAt(layout.queueLabel)}>
          Queue
        </span>
        {layout.queueSpots.map((spot, index) => (
          <span key={index} className="sq-spot" data-part="worker" style={placeAt(spot)} />
        ))}

        {layout.rail && <span className="sq-rail" data-part="worker" style={lineBetween(layout.rail.from, layout.rail.to)} />}

        {CHANNELS.map((channel, laneIndex) => (
          <div key={channel.id} className="sq-lane-parts" data-tone={channel.id}>
            <span
              className="sq-lane"
              data-part={channel.id}
              style={lineBetween(layout.laneStarts[laneIndex], layout.seats[laneIndex])}
            />
            <span className="sq-spot" data-part={channel.id} style={placeAt(layout.seats[laneIndex])} />
            <span
              className="sq-lane-head"
              data-sq="lane-head"
              data-part={`${channel.id} limits`}
              data-sent="0"
              data-full="false"
              style={placeAt(layout.laneHeads[laneIndex])}
            >
              <span className="sq-lane-name">
                <Glyph name={channel.id} />
                {channel.name}
              </span>
              <span className="sq-gauge">
                <span>
                  {Array.from({ length: channel.dailyLimit }, (_, pipIndex) => (
                    <i key={pipIndex} />
                  ))}
                </span>
                <b>Full</b>
              </span>
            </span>
            <span
              className="sq-outcome-word"
              data-sq="outcome-word"
              data-part={`reply ${channel.id}`}
              data-shown="false"
              style={placeAt(layout.outcomeWords[laneIndex])}
            />
          </div>
        ))}

        <span
          className="sq-deal-path"
          data-part="deal"
          style={lineBetween(layout.stations.qualified, layout.stations.deal)}
        />
        {STATIONS.map((station) => (
          <div key={station.id} className="sq-station" data-station={station.id} data-part={station.id === "stopped" ? "reply" : "deal"}>
            <span className="sq-spot" style={placeAt(layout.stations[station.id])}>
              {station.id === "deal" && <Glyph name="positive" />}
            </span>
            <span className="sq-station-name sq-label" style={placeAt(layout.stationLabels[station.id])}>
              {station.label}
            </span>
          </div>
        ))}

        {INITIAL_SIMULATION.people.map((person, personIndex) => (
          <div
            key={personIndex}
            className="sq-mover sq-person"
            data-sq="person"
            data-persona={person.personaIndex}
            data-stage="audience"
            data-part="audience"
            data-touches="0"
            data-featured="false"
            style={{ transform: moveTo(layout.poolSpots[personIndex]) }}
          >
            <span className="sq-face">
              <Glyph name="person" />
            </span>
            <span className="sq-mark sq-mark-deal">
              <Glyph name="positive" />
            </span>
            <span className="sq-mark sq-mark-stopped">
              <Glyph name="negative" />
            </span>
            <PlanDots plan={PERSONAS[person.personaIndex].plan} />
            <span className="sq-name-tag" data-sq="name-tag" />
          </div>
        ))}

        {CHANNELS.map((channel, laneIndex) => (
          <div
            key={channel.id}
            className="sq-mover sq-signal"
            data-sq="signal"
            data-tone={channel.id}
            data-kind="sent"
            data-part={channel.id}
            style={{ transform: moveTo(layout.signalStarts[laneIndex]), opacity: 0 }}
          >
            <span className="sq-signal-body">
              <Glyph name={channel.id} />
              <Glyph name="positive" />
              <Glyph name="negative" />
              <Glyph name="noReply" />
            </span>
          </div>
        ))}
      </div>

      <ul className="sq-legend">
        {PERSONAS.map((persona, personaIndex) => (
          <li key={persona.name} data-part="audience">
            <span className="sq-person sq-legend-person" data-persona={personaIndex}>
              <span className="sq-face">
                <Glyph name="person" />
              </span>
            </span>
            {persona.name}
            <PlanDots plan={persona.plan} />
          </li>
        ))}
        <li data-kind="positive" data-part="reply">
          <span className="sq-signal-body">
            <Glyph name="positive" />
          </span>
          Positive reply
        </li>
        <li data-kind="negative" data-part="reply">
          <span className="sq-signal-body">
            <Glyph name="negative" />
          </span>
          Negative reply
        </li>
        <li data-kind="noReply" data-part="reply">
          <span className="sq-signal-body">
            <Glyph name="noReply" />
          </span>
          No reply yet
        </li>
      </ul>
    </div>
  );
}
