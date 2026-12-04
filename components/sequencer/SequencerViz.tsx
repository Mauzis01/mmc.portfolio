"use client";

import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import "./sequencer.css";
import {
  CHANNELS,
  DAY_SECONDS,
  PERSONAS,
  QUEUE_SLOTS,
  SIGNAL_SECONDS,
  STAGE_SECONDS,
  advanceSimulation,
  channelOf,
  createSimulation,
  fastForward,
  isSendWindowOpen,
  type ChannelId,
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
  poolSpots: Point[];
  workerCard: { x: number; y: number; width: number; height: number };
  workerLabel: Point;
  queueLabel: Point;
  queueSpots: Point[];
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

// Desktop: left to right. Audience, Sequencer, one horizontal lane per channel, outcomes.
function createWideLayout(): Layout {
  const laneYs = [8, 17, 26, 35];
  const onEachLane = (x: number) => laneYs.map((y) => ({ x, y }));
  return {
    height: 42,
    audienceLabel: { x: 0, y: 9.5 },
    poolSpots: gridSpots(4, 3, { x: 1.8, y: 15 }, { x: 4.2, y: 5.6 }),
    workerCard: { x: 21, y: 2.5, width: 17, height: 37 },
    workerLabel: { x: 22.6, y: 6 },
    queueLabel: { x: 22.6, y: 15.5 },
    queueSpots: gridSpots(3, 2, { x: 24.2, y: 21 }, { x: 4.2, y: 5.6 }),
    laneStarts: onEachLane(38),
    laneHeads: onEachLane(40),
    signalStarts: onEachLane(39.5),
    signalEnds: onEachLane(66.8),
    seats: onEachLane(70),
    outcomeWords: onEachLane(66.5),
    stations: { qualified: { x: 80, y: 8 }, meeting: { x: 80, y: 17 }, deal: { x: 80, y: 26 }, stopped: { x: 80, y: 35 } },
    stationLabels: { qualified: { x: 86.6, y: 8 }, meeting: { x: 86.6, y: 17 }, deal: { x: 86.6, y: 26 }, stopped: { x: 86.6, y: 35 } },
    stationStackStep: 1.1,
  };
}

// Phone: top to bottom. Audience, Sequencer, one vertical lane per channel, outcomes.
function createNarrowLayout(): Layout {
  const laneXs = [13, 38, 62, 87];
  const onEachLane = (y: number) => laneXs.map((x) => ({ x, y }));
  return {
    height: 151,
    audienceLabel: { x: 0, y: 3 },
    poolSpots: gridSpots(6, 2, { x: 7, y: 13 }, { x: 15.5, y: 9 }),
    workerCard: { x: 0, y: 30, width: 100, height: 28 },
    workerLabel: { x: 4, y: 36 },
    queueLabel: { x: 4, y: 48 },
    queueSpots: gridSpots(QUEUE_SLOTS, 1, { x: 27, y: 48 }, { x: 12.6, y: 0 }),
    laneStarts: onEachLane(58),
    laneHeads: onEachLane(67),
    signalStarts: onEachLane(80),
    signalEnds: onEachLane(96),
    seats: onEachLane(105),
    outcomeWords: onEachLane(114),
    stations: { qualified: { x: 14, y: 128 }, meeting: { x: 46, y: 128 }, deal: { x: 78, y: 128 }, stopped: { x: 14, y: 145 } },
    stationLabels: { qualified: { x: 18, y: 136 }, meeting: { x: 50, y: 136 }, deal: { x: 82, y: 136 }, stopped: { x: 30, y: 145 } },
    stationStackStep: 2.6,
  };
}

const WIDE_LAYOUT = createWideLayout();
const NARROW_LAYOUT = createNarrowLayout();
const INITIAL_SIMULATION = createSimulation();

// Start from a busy mid-day frame so the first view (and the reduced-motion still) already tells the story.
const WARM_START_SECONDS = 34;
const LONGEST_FRAME_SECONDS = 0.1;
const MIN_FRAME_MS = 1000 / 30;
const FADE_SECONDS = 0.5;
const ARRIVE_SECONDS = 0.7;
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
  const laneStart = layout.laneStarts[laneIndex];
  const seat = layout.seats[laneIndex];
  const stationSpot = (station: Station) => ({
    x: layout.stations[station].x + laneIndex * layout.stationStackStep,
    y: layout.stations[station].y,
  });
  const stageSeconds = STAGE_SECONDS[person.stage] ?? 0;
  const isFurthestStage = person.furthestDealStage === person.stage;

  if (person.stage === "audience") return fadeAt(pool, 0, 1);
  if (person.stage === "toQueue") return travelAlong([pool, queue]);
  if (person.stage === "queued") return restAt(queue);
  if (person.stage === "toSeat") return travelAlong([queue, laneStart, seat]);
  if (person.stage === "seated") return restAt(seat);
  if (person.stage === "backToQueue") return travelAlong([seat, laneStart, queue]);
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

type Painter = { playing: Playing; isStill: boolean };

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

function paintPeople(painter: Painter, elements: DiagramElements, simulation: Simulation, layout: Layout): void {
  simulation.people.forEach((person, personIndex) => {
    const element = elements.people[personIndex];
    playMotion(painter, element, motionOfPerson(simulation, personIndex, layout));
    setData(element, "stage", person.stage);
    setData(element, "part", PART_BY_STAGE[person.stage] ?? channelOf(person));
  });
}

function paintLanes(painter: Painter, elements: DiagramElements, simulation: Simulation, layout: Layout): void {
  CHANNELS.forEach((channel, laneIndex) => {
    const signal = simulation.signals.find((candidate) => candidate.channelId === channel.id);
    const signalElement = elements.signals[laneIndex];
    playMotion(painter, signalElement, motionOfSignal(signal, laneIndex, layout));
    const outcome = hasDeparted(signal) ? signal.outcome : null;
    setData(signalElement, "kind", outcome ?? "sent");
    setData(signalElement, "part", outcome ? `reply ${channel.id}` : channel.id);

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
  paintPeople(painter, elements, simulation, layout);
  paintLanes(painter, elements, simulation, layout);
  paintCampaign(painter, elements, simulation);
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

type GlyphName = ChannelId | "person" | "positive" | "negative" | "noAnswer";

const GLYPH_PATHS: Record<GlyphName, string> = {
  person: "M8 8.2a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8ZM2.6 14.6c.5-3 2.6-4.6 5.4-4.6s4.9 1.6 5.4 4.6Z",
  email: "M2 4h12v8.5H2zM2.3 4.4 8 9l5.7-4.6",
  linkedin: "M3.6 7v6M3.6 3.6v.4M7.4 13V7M7.4 9.6a2.6 2.6 0 0 1 5.2 0V13",
  voice: "M3 6.5v3M6.3 4v8M9.7 2v12M13 5.5v5",
  dialer: "M4.2 2h2.6l1.2 3.4-1.7 1.1a7.5 7.5 0 0 0 3.2 3.2l1.1-1.7L14 9.2v2.6c0 1.2-1 2.2-2.2 2.2A9.8 9.8 0 0 1 2 4.2C2 3 3 2 4.2 2Z",
  positive: "M3 8.5l3.2 3.2L13 4.8",
  negative: "M4 4l8 8M12 4l-8 8",
  noAnswer: "M4 8h8",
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
  "are released in small batches during the send window. Each gets an email, a LinkedIn message, an AI call " +
  "or a dialer task, within that channel's daily limit. A positive reply moves the person to Qualified, " +
  "then Meeting, then Deal. A negative reply stops their plan.";

/** Which part of the campaign to light up; everything else steps back. */
export type SequencerFocus = ChannelId | "audience" | "schedule" | "worker" | "reply" | "deal";

export default function SequencerViz({ focus }: { focus?: SequencerFocus }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<Simulation | null>(null);
  const isNarrow = useMediaQuery("(max-width: 820px)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const layout = isNarrow ? NARROW_LAYOUT : WIDE_LAYOUT;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const elements = collectElements(root);
    const painter: Painter = { playing: new Map(), isStill: prefersReducedMotion };
    if (!simulationRef.current) {
      simulationRef.current = fastForward(createSimulation(), WARM_START_SECONDS, Math.random);
    }
    paintSimulation(painter, elements, simulationRef.current, layout);
    if (prefersReducedMotion) return;

    let frameRequest = 0;
    let lastFrameAt = 0;
    let isOnScreen = false;

    const drawFrame = (now: number) => {
      frameRequest = requestAnimationFrame(drawFrame);
      if (now - lastFrameAt < MIN_FRAME_MS) return;
      const elapsedSeconds = Math.min(Math.max(0, now - lastFrameAt) / 1000, LONGEST_FRAME_SECONDS);
      lastFrameAt = now;
      const advanced = advanceSimulation(simulationRef.current ?? createSimulation(), elapsedSeconds, Math.random);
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

      <div className="sq-stage" style={stageStyle} role="img" aria-label={DIAGRAM_DESCRIPTION}>
        <span className="sq-heading sq-label" data-part="audience" style={placeAt(layout.audienceLabel)}>
          Audience
        </span>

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
              <Glyph name="noAnswer" />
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
          </li>
        ))}
        <li data-kind="positive" data-part="reply">
          <span className="sq-signal-body">
            <Glyph name="positive" />
          </span>
          Positive
        </li>
        <li data-kind="negative" data-part="reply">
          <span className="sq-signal-body">
            <Glyph name="negative" />
          </span>
          Negative
        </li>
        <li data-kind="noAnswer" data-part="reply">
          <span className="sq-signal-body">
            <Glyph name="noAnswer" />
          </span>
          No answer
        </li>
      </ul>
    </div>
  );
}
