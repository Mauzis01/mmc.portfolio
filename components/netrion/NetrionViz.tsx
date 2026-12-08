"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import "@/components/live/live.css";
import "./netrion.css";
import { Glyph } from "@/components/live/Glyph";
import { boxVars, flowClasses, moveTo, setData, showText, spotVars, usePrefersReducedMotion, useTickWhileVisible, type Box, type Spot } from "@/components/live/live";
import {
  SEATS,
  SEAT_DAILY_LIMIT,
  TRAVEL_SECONDS,
  advanceSimulation,
  createSimulation,
  readFrame,
  type ConnectorId,
  type Exchange,
  type Frame,
  type NetrionFocus,
  type Place,
  type Simulation,
  type SystemId,
} from "./simulation";

export type { NetrionFocus };

function spot(wideX: number, wideY: number, narrowX: number, narrowY: number): Spot {
  return { wide: { x: wideX, y: wideY }, narrow: { x: narrowX, y: narrowY } };
}

const SYSTEMS: { id: SystemId; name: string; plugsInVia: string }[] = [
  { id: "sequencer", name: "Sequencer", plugsInVia: "API key" },
  { id: "crm", name: "CRM", plugsInVia: "OAuth" },
  { id: "agent", name: "AI agent", plugsInVia: "MCP" },
];

const CONNECTORS: { id: ConnectorId; name: string }[] = [
  { id: "apiKeys", name: "API keys" },
  { id: "oauth", name: "OAuth" },
  { id: "webhooks", name: "Webhooks" },
  { id: "mcp", name: "MCP" },
];

// Wide: LinkedIn, seats, Netrion, your systems, left to right. Narrow: your systems on top, LinkedIn at the bottom.
// Each seat and each system has its own straight lane into Netrion. Tokens stop on open line, clear of boxes and labels.
const SEAT_LANES = [spot(12, 8, 14, 138.5), spot(12, 14, 38, 138.5), spot(12, 20, 62, 138.5), spot(12, 26, 86, 138.5)];
const SYSTEM_LANES = [spot(76, 9, 15.5, 18), spot(76, 17, 50, 18), spot(76, 25, 84.5, 18)];
const HUB = { wide: { x: 34, y: 4, width: 26, height: 26 }, narrow: { x: 0, y: 42, width: 100, height: 76 } } satisfies Box;
const LINKEDIN = { wide: { x: 0, y: 5, width: 5, height: 24 }, narrow: { x: 0, y: 173, width: 100, height: 9 } } satisfies Box;

const LAYOUT = {
  height: 31,
  narrowHeight: 193,
  linkedInLabel: spot(0, 2, 0, 188),
  seatsLabel: spot(10, 2, 0, 122.5),
  systemsLabel: spot(76, 2, 0, 2),
  seats: SEAT_LANES.map((lane) => ({
    avatar: lane,
    note: spot(14.8, lane.wide.y + 0.7, lane.narrow.x, 151.5),
    lane: { wide: { x: 5, y: lane.wide.y, width: 29, height: 0 }, narrow: { x: lane.narrow.x, y: 118, width: 0, height: 55 } } satisfies Box,
    hubSide: spot(30.5, lane.wide.y, lane.narrow.x, 130),
    linkedIn: spot(8.5, lane.wide.y, lane.narrow.x, 167),
  })),
  systems: SYSTEM_LANES.map((lane) => ({
    card: { wide: { x: 76, y: lane.wide.y - 3, width: 24, height: 6 }, narrow: { x: lane.narrow.x - 15.5, y: 7, width: 31, height: 15 } } satisfies Box,
    lane: { wide: { x: 60, y: lane.wide.y, width: 16, height: 0 }, narrow: { x: lane.narrow.x, y: 22, width: 0, height: 20 } } satisfies Box,
    door: spot(72, lane.wide.y, lane.narrow.x, 27),
    hubSide: spot(64, lane.wide.y, lane.narrow.x, 37),
  })),
};

function tokenSpot(place: Place, exchange: Exchange): Spot {
  const seat = LAYOUT.seats[exchange.seatIndex];
  if (place === "linkedIn") return seat.linkedIn;
  const system = LAYOUT.systems[SYSTEMS.findIndex((candidate) => candidate.id === exchange.askedBy)];
  // An operator's action never leaves Netrion on the systems side.
  if (place === "hubSeatSide" || !system) return seat.hubSide;
  return place === "asker" ? system.door : system.hubSide;
}

const INITIAL_SIMULATION = createSimulation();
const INITIAL_FRAME = readFrame(INITIAL_SIMULATION);
// Reduced motion shows one telling moment instead: "Accepted" arriving back at Sequencer as a webhook.
const STILL_SIMULATION = advanceSimulation(INITIAL_SIMULATION, 6.5);

type DiagramElements = {
  root: HTMLElement;
  tokens: HTMLElement[];
  tokenTexts: HTMLElement[];
  seats: HTMLElement[];
  gauges: HTMLElement[];
  systems: HTMLElement[];
  connectors: HTMLElement[];
};

function collectElements(root: HTMLElement): DiagramElements {
  const all = (name: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-nt="${name}"]`));
  return {
    root,
    tokens: all("token"),
    tokenTexts: all("token-text"),
    seats: all("seat"),
    gauges: all("gauge"),
    systems: all("system"),
    connectors: all("connector"),
  };
}

function paintFrame(elements: DiagramElements, frame: Frame): void {
  frame.tokens.forEach((token, index) => {
    setData(elements.tokens[index], "shown", token.isShown);
    setData(elements.tokens[index], "carries", token.carries);
    showText(elements.tokenTexts[index], token.text);
    moveTo(elements.tokens[index], tokenSpot(token.place, token.exchange));
  });

  setData(elements.root, "operatorSending", frame.isOperatorSending);
  setData(elements.root, "newReply", frame.hasNewReplyInInbox);
  elements.seats.forEach((seat, seatIndex) => setData(seat, "active", frame.seatsInUse.includes(seatIndex)));
  elements.gauges.forEach((gauge, seatIndex) => setData(gauge, "sent", frame.sentTodayBySeat[seatIndex]));
  elements.systems.forEach((system, index) => setData(system, "active", frame.systemsInUse.includes(SYSTEMS[index].id)));
  elements.connectors.forEach((connector, index) => setData(connector, "inUse", frame.connectorsInUse.includes(CONNECTORS[index].id)));
}

const INBOX_THREADS = [0, 1, 2];

const DIAGRAM_DESCRIPTION =
  "Animated diagram of Netrion. LinkedIn and Sales Navigator seats sit under one roof, each with its own daily limit. " +
  "Other systems plug in through API keys, OAuth, webhooks or MCP: Sequencer, a CRM and an AI agent ask for an " +
  "action - connect, message, InMail or like - and it goes out through a seat. What happens next, accepted or " +
  "replied, comes back as a webhook. An operator can also work Sales Navigator by hand from Netrion's inbox.";

export default function NetrionViz({ focus }: { focus?: NetrionFocus }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const elementsRef = useRef<DiagramElements | null>(null);
  const simulationRef = useRef<Simulation>(INITIAL_SIMULATION);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!rootRef.current) return;
    elementsRef.current = collectElements(rootRef.current);
    if (prefersReducedMotion) paintFrame(elementsRef.current, readFrame(STILL_SIMULATION));
  }, [prefersReducedMotion]);

  const playOn = useCallback(
    (elapsedSeconds: number) => {
      if (!elementsRef.current) return;
      simulationRef.current = advanceSimulation(simulationRef.current, elapsedSeconds, focus);
      paintFrame(elementsRef.current, readFrame(simulationRef.current));
    },
    [focus],
  );
  useTickWhileVisible(rootRef, !prefersReducedMotion, playOn);

  const stageStyle = { "--height": LAYOUT.height, "--narrow-height": LAYOUT.narrowHeight, "--nt-travel": `${TRAVEL_SECONDS}s` } as CSSProperties;

  return (
    <div className="lv-root nt-root on-surface" ref={rootRef} data-focus={focus} data-operator-sending="false" data-new-reply="false">
      <div className="lv-stage" style={stageStyle} role="img" aria-label={DIAGRAM_DESCRIPTION}>
        <span className="lv-heading lv-label lv-at" data-part="seats actions" style={spotVars(LAYOUT.linkedInLabel)}>
          LinkedIn
        </span>
        <span className="nt-linkedin lv-at lv-box" data-part="seats actions" style={boxVars(LINKEDIN)}>
          <Glyph name="linkedin" />
        </span>
        <span className="lv-heading lv-label lv-at" data-part="seats actions" style={spotVars(LAYOUT.seatsLabel)}>
          Seats
        </span>
        <span className="lv-heading lv-label lv-at" data-part="integrations" style={spotVars(LAYOUT.systemsLabel)}>
          Your systems
        </span>

        {LAYOUT.seats.map((seat, seatIndex) => (
          <span key={seatIndex} className={`nt-seat-lane lv-at lv-box lv-line ${flowClasses(seat.lane, true)}`} data-part="seats actions" style={boxVars(seat.lane)} />
        ))}
        {LAYOUT.systems.map((system, index) => (
          <span key={index} className={`nt-system-lane lv-at lv-box lv-line ${flowClasses(system.lane, true)}`} data-part="integrations" style={boxVars(system.lane)} />
        ))}

        <div className="nt-hub lv-at lv-box" style={boxVars(HUB)}>
          <span className="nt-hub-name">Netrion</span>
          <div className="nt-inbox" data-part="inbox events">
            <div className="nt-inbox-bar">
              <span className="lv-heading">Inbox</span>
              <span className="nt-operator">
                Operator
                <span className="nt-operator-face">
                  <Glyph name="person" />
                </span>
              </span>
            </div>
            {INBOX_THREADS.map((thread) => (
              <div key={thread} className="nt-thread">
                <span className="nt-thread-face" />
                <span className="nt-thread-lines">
                  <i />
                  <i />
                </span>
                <span className="nt-unread" />
              </div>
            ))}
          </div>
          <ul className="nt-connectors">
            {CONNECTORS.map((connector) => (
              <li key={connector.id} data-nt="connector" data-in-use="false" data-part={connector.id === "webhooks" ? "integrations events" : "integrations"}>
                {connector.name}
              </li>
            ))}
          </ul>
        </div>

        {LAYOUT.seats.map((seat, seatIndex) => (
          <div key={seatIndex} className="nt-seat" data-nt="seat" data-active="false" data-part="seats actions">
            <span className="lv-token lv-at" style={spotVars(seat.avatar)}>
              <span className="lv-face">
                <Glyph name="person" />
              </span>
              <span className="lv-mark">
                <Glyph name={SEATS[seatIndex].product === "Sales Nav" ? "compass" : "linkedin"} />
              </span>
            </span>
            <span className="nt-seat-note lv-at" style={spotVars(seat.note)}>
              {SEATS[seatIndex].product}
              <span className="nt-gauge" data-nt="gauge" data-sent={INITIAL_FRAME.sentTodayBySeat[seatIndex]}>
                {Array.from({ length: SEAT_DAILY_LIMIT }, (_, pipIndex) => (
                  <i key={pipIndex} />
                ))}
              </span>
            </span>
          </div>
        ))}

        {SYSTEMS.map((system, index) => (
          <div key={system.id} className="nt-system lv-at lv-box" data-nt="system" data-system={system.id} data-active="false" data-part="integrations" style={boxVars(LAYOUT.systems[index].card)}>
            <b>{system.name}</b>
            <small>{system.plugsInVia}</small>
          </div>
        ))}

        {INITIAL_FRAME.tokens.map((token, index) => (
          <div key={index} className="lv-mover nt-token" data-nt="token" data-shown="false" data-carries={token.carries} style={spotVars(tokenSpot(token.place, token.exchange))}>
            <span className="nt-token-body" data-nt="token-text">
              {token.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
