"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import "./sequencer.css";
import {
  CHANNELS,
  DAY_SECONDS,
  LEG_SECONDS,
  MAILBOXES_TOTAL,
  PERSONAS,
  POLL_SECONDS,
  advanceSimulation,
  createSimulation,
  fastForward,
  feedStatsOf,
  type Packet,
  type PacketLeg,
  type Simulation,
} from "./simulation";

type Box = { x: number; y: number; width: number; height: number };

type Layout = {
  viewBoxWidth: number;
  viewBoxHeight: number;
  personaBoxes: Box[];
  workerBox: Box;
  channelBoxes: Box[];
  personaPaths: string[];
  channelPaths: string[];
};

const PACKET_POOL_SIZE = 20;
const QUEUE_DOT_COUNT = 12;
const WORKER_HEIGHT = 168;
// The fill stops at the limit marker, short of the end of the track (the provider's ceiling).
const LIMIT_MARKER_AT = 0.85;
// Start from a mid-day frame so the first view (and the reduced-motion still) is not empty.
const WARM_START_SECONDS = 33;
const LONGEST_FRAME_SECONDS = 0.1;
const MIN_FRAME_MS = 1000 / 30;

function stackBoxes(count: number, first: Box, pitch: number): Box[] {
  return Array.from({ length: count }, (_, index) => ({ ...first, y: first.y + index * pitch }));
}

function middleOf(box: Box): number {
  return box.y + box.height / 2;
}

// Desktop: three columns, curves fan into and out of the worker.
function createWideLayout(): Layout {
  const personaBoxes = stackBoxes(PERSONAS.length, { x: 0, y: 34, width: 200, height: 50 }, 64);
  const channelBoxes = stackBoxes(CHANNELS.length, { x: 670, y: 34, width: 210, height: 66 }, 80);
  const workerBox = { x: 330, y: 103, width: 220, height: WORKER_HEIGHT };
  const workerMiddle = middleOf(workerBox);
  return {
    viewBoxWidth: 880,
    viewBoxHeight: 346,
    personaBoxes,
    workerBox,
    channelBoxes,
    personaPaths: personaBoxes.map((box, index) => {
      const portY = workerMiddle + (index - 2) * 12;
      return `M200,${middleOf(box)} C265,${middleOf(box)} 265,${portY} 330,${portY}`;
    }),
    channelPaths: channelBoxes.map((box, index) => {
      const portY = workerMiddle + (index - 1.5) * 14;
      return `M550,${portY} C610,${portY} 610,${middleOf(box)} 670,${middleOf(box)}`;
    }),
  };
}

// Phone: one column, rows join a shared bus line down the right, then down the left.
function createNarrowLayout(): Layout {
  const personaBoxes = stackBoxes(PERSONAS.length, { x: 0, y: 24, width: 280, height: 40 }, 48);
  const channelBoxes = stackBoxes(CHANNELS.length, { x: 40, y: 494, width: 280, height: 62 }, 70);
  const workerBox = { x: 0, y: 290, width: 320, height: WORKER_HEIGHT };
  const workerBottom = workerBox.y + workerBox.height;
  return {
    viewBoxWidth: 320,
    viewBoxHeight: 770,
    personaBoxes,
    workerBox,
    channelBoxes,
    personaPaths: personaBoxes.map((box) => {
      const y = middleOf(box);
      return `M280,${y} H292 Q302,${y} 302,${y + 10} V${workerBox.y}`;
    }),
    channelPaths: channelBoxes.map((box) => {
      const y = middleOf(box);
      return `M18,${workerBottom} V${y - 10} Q18,${y} 28,${y} H40`;
    }),
  };
}

const WIDE_LAYOUT = createWideLayout();
const NARROW_LAYOUT = createNarrowLayout();
const INITIAL_SIMULATION = createSimulation();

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

type DiagramElements = {
  packets: SVGGElement[];
  personaPaths: SVGPathElement[];
  personaPathLengths: number[];
  channelPaths: SVGPathElement[];
  channelPathLengths: number[];
  channelNodes: SVGGElement[];
  meterFills: SVGRectElement[];
  meterCounts: SVGTextElement[];
  replyRings: SVGRectElement[];
  queueDots: SVGCircleElement[];
  workerGlow: SVGRectElement;
  pollPulse: SVGCircleElement;
  pollBar: SVGRectElement;
  pollCountdown: SVGTextElement;
  roundRobin: SVGTextElement;
  capacityCheck: SVGTextElement;
  queuedCount: SVGTextElement;
  dayReset: SVGTextElement;
  statSent: HTMLElement;
  statReplies: HTMLElement;
  statQueued: HTMLElement;
  statWarm: HTMLElement;
};

function collectElements(root: HTMLElement): DiagramElements {
  const all = <ElementType extends Element>(name: string) =>
    Array.from(root.querySelectorAll<ElementType>(`[data-sq="${name}"]`));
  const one = <ElementType extends Element>(name: string) => all<ElementType>(name)[0];
  const personaPaths = all<SVGPathElement>("persona-path");
  const channelPaths = all<SVGPathElement>("channel-path");
  return {
    packets: all("packet"),
    personaPaths,
    personaPathLengths: personaPaths.map((path) => path.getTotalLength()),
    channelPaths,
    channelPathLengths: channelPaths.map((path) => path.getTotalLength()),
    channelNodes: all("channel"),
    meterFills: all("meter-fill"),
    meterCounts: all("meter-count"),
    replyRings: all("reply-ring"),
    queueDots: all("queue-dot"),
    workerGlow: one("worker-glow"),
    pollPulse: one("poll-pulse"),
    pollBar: one("poll-bar"),
    pollCountdown: one("poll-countdown"),
    roundRobin: one("round-robin"),
    capacityCheck: one("capacity-check"),
    queuedCount: one("queued-count"),
    dayReset: one("day-reset"),
    statSent: one("stat-sent"),
    statReplies: one("stat-replies"),
    statQueued: one("stat-queued"),
    statWarm: one("stat-warm"),
  };
}

const ROUTE_BY_LEG: Record<PacketLeg, { isBetweenPersonaAndWorker: boolean; isReply: boolean }> = {
  toWorker: { isBetweenPersonaAndWorker: true, isReply: false },
  toChannel: { isBetweenPersonaAndWorker: false, isReply: false },
  replyToWorker: { isBetweenPersonaAndWorker: false, isReply: true },
  replyToPersona: { isBetweenPersonaAndWorker: true, isReply: true },
};

function easeInOut(fraction: number): number {
  return fraction * fraction * (3 - 2 * fraction);
}

function fadeSince(simulation: Simulation, happenedAt: number, fadeSeconds: number): number {
  const fraction = (simulation.clockSeconds - happenedAt) / fadeSeconds;
  return Math.max(0, 1 - fraction);
}

function showText(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

function formatCount(count: number): string {
  return count.toLocaleString("en-US");
}

function formatWarmMailboxes(warm: number): string {
  return `${formatCount(warm)} / ${formatCount(MAILBOXES_TOTAL)}`;
}

function paintPacket(elements: DiagramElements, node: SVGGElement, packet: Packet | undefined): void {
  if (!packet) {
    node.setAttribute("visibility", "hidden");
    return;
  }
  const route = ROUTE_BY_LEG[packet.leg];
  const channelIndex = CHANNELS.findIndex((channel) => channel.id === packet.channelId);
  const path = route.isBetweenPersonaAndWorker
    ? elements.personaPaths[packet.personaIndex]
    : elements.channelPaths[channelIndex];
  const pathLength = route.isBetweenPersonaAndWorker
    ? elements.personaPathLengths[packet.personaIndex]
    : elements.channelPathLengths[channelIndex];
  const travelled = easeInOut(Math.min(1, packet.secondsTravelled / LEG_SECONDS));
  // Replies run the same line backwards: channel to worker to persona.
  const point = path.getPointAtLength(pathLength * (route.isReply ? 1 - travelled : travelled));
  node.setAttribute("transform", `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`);
  node.setAttribute("visibility", "visible");
  node.dataset.tone = route.isReply ? "reply" : packet.channelId;
}

function paintChannels(elements: DiagramElements, simulation: Simulation): void {
  CHANNELS.forEach((channel, index) => {
    const sentToday = simulation.sentTodayByChannel[channel.id];
    const isAtLimit = sentToday >= channel.dailyLimit;
    const filled = (sentToday / channel.dailyLimit) * LIMIT_MARKER_AT;
    elements.meterFills[index].style.transform = `scaleX(${filled.toFixed(3)})`;
    elements.channelNodes[index].dataset.atLimit = String(isAtLimit);
    const count = `${sentToday}/${channel.dailyLimit}`;
    showText(elements.meterCounts[index], isAtLimit ? `${count} · at limit` : count);
  });
  const hoursUntilReset = Math.ceil((simulation.secondsUntilNewDay / DAY_SECONDS) * 24);
  showText(elements.dayReset, `limits reset in ${String(hoursUntilReset).padStart(2, "0")}h`);
}

function paintWorker(elements: DiagramElements, simulation: Simulation): void {
  const pulse = fadeSince(simulation, simulation.lastPolledAt, 0.9);
  elements.pollPulse.setAttribute("r", (4 + (1 - pulse) * 10).toFixed(1));
  elements.pollPulse.style.opacity = pulse.toFixed(2);
  elements.workerGlow.style.opacity = (pulse * 0.7).toFixed(2);

  const waited = 1 - Math.max(0, simulation.secondsUntilNextPoll) / POLL_SECONDS;
  elements.pollBar.style.transform = `scaleX(${waited.toFixed(3)})`;
  const realSecondsUntilPoll = Math.ceil((1 - waited) * 30);
  showText(elements.pollCountdown, `poll ${String(realSecondsUntilPoll).padStart(2, "0")}s`);
  showText(elements.roundRobin, `→ ${PERSONAS[simulation.nextPersonaIndex].organization}`);

  const check = simulation.lastCapacityCheck;
  if (check) {
    showText(elements.capacityCheck, `${check.channelId} → ${check.wasDispatched ? "send" : "queue"}`);
    elements.capacityCheck.dataset.tone = check.wasDispatched ? check.channelId : "held";
  }

  showText(elements.queuedCount, String(simulation.queuedSteps.length));
  elements.queueDots.forEach((dot, index) => {
    const queuedStep = simulation.queuedSteps[index];
    dot.setAttribute("visibility", queuedStep ? "visible" : "hidden");
    if (queuedStep) dot.dataset.tone = queuedStep.channelId;
  });
}

function paintStats(elements: DiagramElements, simulation: Simulation): void {
  const stats = feedStatsOf(simulation);
  showText(elements.statSent, formatCount(stats.sentToday));
  showText(elements.statReplies, formatCount(stats.replies));
  showText(elements.statQueued, formatCount(stats.queuedByLimit));
  showText(elements.statWarm, formatWarmMailboxes(stats.mailboxesWarm));
}

function paintSimulation(elements: DiagramElements, simulation: Simulation): void {
  const departedPackets = simulation.packets.filter((packet) => packet.secondsTravelled >= 0);
  elements.packets.forEach((node, index) => paintPacket(elements, node, departedPackets[index]));
  elements.replyRings.forEach((ring, personaIndex) => {
    const repliedAt = simulation.lastRepliedAtByPersona[personaIndex];
    ring.style.opacity = fadeSince(simulation, repliedAt, 2).toFixed(2);
  });
  paintChannels(elements, simulation);
  paintWorker(elements, simulation);
  paintStats(elements, simulation);
}

function PersonaNode({ personaIndex, box }: { personaIndex: number; box: Box }) {
  const persona = PERSONAS[personaIndex];
  const middle = middleOf(box);
  const channelMix = Array.from(new Set(persona.sequence));
  return (
    <g>
      <rect className="sq-node" x={box.x} y={box.y} width={box.width} height={box.height} rx={10} />
      <rect
        className="sq-reply-ring"
        data-sq="reply-ring"
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        rx={10}
      />
      <circle className="sq-avatar" cx={box.x + 20} cy={middle} r={9} />
      <circle className="sq-avatar-head" cx={box.x + 20} cy={middle} r={3} />
      <text className="sq-title" x={box.x + 38} y={middle - 2}>
        {persona.title}
      </text>
      <text className="sq-detail" x={box.x + 38} y={middle + 12}>
        org · {persona.organization}
      </text>
      {channelMix.map((channelId, order) => (
        <circle
          key={channelId}
          className="sq-tone-dot"
          data-tone={channelId}
          cx={box.x + box.width - 14 - order * 11}
          cy={middle}
          r={3.5}
        />
      ))}
    </g>
  );
}

function ChannelNode({ channelIndex, box }: { channelIndex: number; box: Box }) {
  const channel = CHANNELS[channelIndex];
  const trackX = box.x + 14;
  const trackWidth = box.width - 28;
  const meterY = box.y + box.height - 16;
  const limitX = trackX + trackWidth * LIMIT_MARKER_AT;
  return (
    <g className="sq-channel" data-sq="channel" data-tone={channel.id} data-at-limit="false">
      <rect className="sq-node" x={box.x} y={box.y} width={box.width} height={box.height} rx={10} />
      <circle className="sq-tone-dot" cx={box.x + 18} cy={box.y + 19} r={4} />
      <text className="sq-title" x={box.x + 30} y={box.y + 23}>
        {channel.name}
      </text>
      <text className="sq-detail sq-meter-count" data-sq="meter-count" x={box.x + box.width - 14} y={box.y + 23} textAnchor="end">
        0/{channel.dailyLimit}
      </text>
      <text className="sq-detail" x={box.x + 14} y={box.y + 39}>
        {channel.providers}
      </text>
      <rect className="sq-meter-track" x={trackX} y={meterY} width={trackWidth} height={4} rx={2} />
      <rect className="sq-meter-fill" data-sq="meter-fill" x={trackX} y={meterY} width={trackWidth} height={4} rx={2} />
      <line className="sq-limit-marker" x1={limitX} x2={limitX} y1={meterY - 4} y2={meterY + 8} />
    </g>
  );
}

function WorkerNode({ box }: { box: Box }) {
  const left = box.x + 16;
  const right = box.x + box.width - 16;
  const rowY = (row: number) => box.y + 62 + row * 22;
  return (
    <g>
      <rect className="sq-node sq-worker" x={box.x} y={box.y} width={box.width} height={box.height} rx={12} />
      <rect
        className="sq-worker-glow"
        data-sq="worker-glow"
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        rx={12}
      />
      <circle className="sq-poll-pulse" data-sq="poll-pulse" cx={left + 4} cy={box.y + 22} r={4} />
      <circle className="sq-heartbeat" cx={left + 4} cy={box.y + 22} r={4} />
      <text className="sq-worker-name" x={left + 16} y={box.y + 26}>
        sequencer worker
      </text>
      <text className="sq-detail" data-sq="poll-countdown" x={right} y={box.y + 26} textAnchor="end">
        poll 30s
      </text>
      <rect className="sq-meter-track" x={left} y={box.y + 37} width={right - left} height={2} />
      <rect className="sq-poll-bar" data-sq="poll-bar" x={left} y={box.y + 37} width={right - left} height={2} />

      <text className="sq-detail" x={left} y={rowY(0)}>
        round-robin
      </text>
      <text className="sq-value" data-sq="round-robin" x={right} y={rowY(0)} textAnchor="end">
        → {PERSONAS[0].organization}
      </text>
      <text className="sq-detail" x={left} y={rowY(1)}>
        capacity
      </text>
      <text className="sq-value sq-toned" data-sq="capacity-check" x={right} y={rowY(1)} textAnchor="end">
        checking
      </text>
      <text className="sq-detail" x={left} y={rowY(2)}>
        look-ahead
      </text>
      <text className="sq-value" x={right} y={rowY(2)} textAnchor="end">
        2 steps · ≥2 min
      </text>
      <text className="sq-detail" x={left} y={rowY(3)}>
        queued by limit
      </text>
      <text className="sq-value" data-sq="queued-count" x={right} y={rowY(3)} textAnchor="end">
        0
      </text>
      {Array.from({ length: QUEUE_DOT_COUNT }, (_, index) => (
        <circle
          key={index}
          className="sq-queue-dot"
          data-sq="queue-dot"
          cx={left + 4 + index * 12}
          cy={box.y + 146}
          r={3.5}
          visibility="hidden"
        />
      ))}
    </g>
  );
}

const DIAGRAM_DESCRIPTION =
  "Animated diagram of the Sequencer engine. Contacts from five personas - VP Sales, Head of Talent, " +
  "Founder, RevOps Lead and CTO - flow into a sequencer worker that polls every 30 seconds, picks " +
  "contacts round-robin across organizations and checks capacity before dispatching to four channels: " +
  "Email, LinkedIn, AI voice and manual dialer. Each channel has a daily limit; when a channel is full, " +
  "its steps wait in a queue. Replies flow back to the contact.";

const LEGEND: { tone: string; label: string }[] = [
  ...CHANNELS.map((channel) => ({ tone: channel.id, label: channel.name })),
  { tone: "reply", label: "Replied" },
];

const REPLACED_TOOLS: { tone: string; job: string; tools: string[] }[] = [
  { tone: "email", job: "Email", tools: ["Smartlead", "Instantly", "lemlist"] },
  { tone: "linkedin", job: "LinkedIn", tools: ["HeyReach", "Expandi"] },
  { tone: "voice", job: "Dialer / voice", tools: ["Orum", "Aircall"] },
  { tone: "engine", job: "Sequencing", tools: ["Outreach", "Apollo"] },
];

const REPLACED_TOOL_COUNT = REPLACED_TOOLS.reduce((count, group) => count + group.tools.length, 0);

export default function SequencerViz() {
  const rootRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<Simulation | null>(null);
  const isNarrow = useMediaQuery("(max-width: 820px)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const layout = isNarrow ? NARROW_LAYOUT : WIDE_LAYOUT;
  const initialStats = feedStatsOf(INITIAL_SIMULATION);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const elements = collectElements(root);
    if (!simulationRef.current) {
      simulationRef.current = fastForward(createSimulation(), WARM_START_SECONDS, Math.random);
    }
    paintSimulation(elements, simulationRef.current);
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
      paintSimulation(elements, advanced);
    };

    const runOnlyWhileVisible = () => {
      cancelAnimationFrame(frameRequest);
      if (!isOnScreen || document.hidden) return;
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
      observer.disconnect();
      document.removeEventListener("visibilitychange", runOnlyWhileVisible);
    };
  }, [isNarrow, prefersReducedMotion]);

  const channelColumn = layout.channelBoxes[0];

  return (
    <div className="sq-root" ref={rootRef} data-narrow={isNarrow}>
      <svg
        className="sq-diagram"
        viewBox={`0 0 ${layout.viewBoxWidth} ${layout.viewBoxHeight}`}
        role="img"
        aria-label={DIAGRAM_DESCRIPTION}
      >
        <text className="sq-heading" x={layout.personaBoxes[0].x} y={layout.personaBoxes[0].y - 12}>
          AUDIENCE · ICP
        </text>
        <text className="sq-heading" x={layout.workerBox.x} y={layout.workerBox.y - 12}>
          ENGINE
        </text>
        <text className="sq-heading" x={channelColumn.x} y={channelColumn.y - 12}>
          CHANNELS
        </text>
        <text
          className="sq-detail"
          data-sq="day-reset"
          x={channelColumn.x + channelColumn.width}
          y={channelColumn.y - 12}
          textAnchor="end"
        >
          limits reset in 24h
        </text>

        {layout.personaPaths.map((path, index) => (
          <path key={index} className="sq-wire" data-sq="persona-path" d={path} />
        ))}
        {layout.channelPaths.map((path, index) => (
          <path key={index} className="sq-wire" data-sq="channel-path" d={path} />
        ))}

        {layout.personaBoxes.map((box, index) => (
          <PersonaNode key={index} personaIndex={index} box={box} />
        ))}
        <WorkerNode box={layout.workerBox} />
        {layout.channelBoxes.map((box, index) => (
          <ChannelNode key={index} channelIndex={index} box={box} />
        ))}

        {Array.from({ length: PACKET_POOL_SIZE }, (_, index) => (
          <g key={index} className="sq-packet" data-sq="packet" visibility="hidden">
            <circle className="sq-packet-halo" r={7} />
            <circle className="sq-packet-core" r={3} />
          </g>
        ))}
      </svg>

      <ul className="sq-legend">
        {LEGEND.map((entry) => (
          <li key={entry.tone} data-tone={entry.tone}>
            <span className="sq-swatch" />
            {entry.label}
          </li>
        ))}
        <li data-tone="held">
          <span className="sq-swatch sq-swatch-ring" />
          Queued by limit
        </li>
        <li>
          <span className="sq-swatch-limit" />
          Daily limit
        </li>
      </ul>

      <dl className="sq-stats">
        <div>
          <dt>sent today</dt>
          <dd data-sq="stat-sent">{formatCount(initialStats.sentToday)}</dd>
        </div>
        <div>
          <dt>replies</dt>
          <dd data-sq="stat-replies">{formatCount(initialStats.replies)}</dd>
        </div>
        <div>
          <dt>queued by limit</dt>
          <dd data-sq="stat-queued">{formatCount(initialStats.queuedByLimit)}</dd>
        </div>
        <div>
          <dt>mailboxes warm</dt>
          <dd data-sq="stat-warm">{formatWarmMailboxes(initialStats.mailboxesWarm)}</dd>
        </div>
      </dl>
      <div className="sq-caption">
        <span>simulated feed · paced at 100M outreaches / month · 1 day ≈ {DAY_SECONDS}s</span>
        <span>7 step types · 15 cold emails / mailbox / day · 42-day warm-up · Gmail push for replies</span>
      </div>

      <div className="sq-replaces">
        <div className="sq-replaces-title">
          <span className="sq-replaces-label">Replaces</span>
          One engine instead of {REPLACED_TOOL_COUNT} subscriptions
        </div>
        <ul className="sq-replaces-groups">
          {REPLACED_TOOLS.map((group) => (
            <li key={group.job} data-tone={group.tone}>
              <span className="sq-replaces-job">
                <span className="sq-swatch" />
                {group.job}
              </span>
              <span className="chips">
                {group.tools.map((tool) => (
                  <span key={tool} className="chip sq-replaced">
                    {tool}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
