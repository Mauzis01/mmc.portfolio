// Pure model of the sequencer worker: data in, data out. Time and randomness are passed in.

export type ChannelId = "email" | "linkedin" | "voice" | "dialer";

export type Channel = { id: ChannelId; name: string; providers: string; dailyLimit: number };

export const CHANNELS: Channel[] = [
  { id: "email", name: "Email", providers: "Gmail · Outlook · SMTP", dailyLimit: 15 },
  { id: "linkedin", name: "LinkedIn", providers: "Sales Navigator", dailyLimit: 12 },
  { id: "voice", name: "AI calls", providers: "An AI agent phones them", dailyLimit: 6 },
  { id: "dialer", name: "Dialer", providers: "Lands in a rep's call list", dailyLimit: 8 },
];

export type Persona = { title: string; organization: string; sequence: ChannelId[] };

export const PERSONAS: Persona[] = [
  { title: "VP Sales · SaaS", organization: "northwind", sequence: ["email", "linkedin", "voice"] },
  { title: "Head of Talent", organization: "lumen", sequence: ["linkedin", "email"] },
  { title: "Founder · Seed", organization: "harbor", sequence: ["email", "linkedin", "email"] },
  { title: "RevOps Lead", organization: "quanta", sequence: ["email", "dialer"] },
  { title: "CTO · Fintech", organization: "finch", sequence: ["email", "voice", "linkedin"] },
];

export type PacketLeg = "toWorker" | "toChannel" | "replyToWorker" | "replyToPersona";

export type SequenceStep = { personaIndex: number; channelId: ChannelId };

// secondsTravelled below zero means the packet has not departed yet.
export type Packet = SequenceStep & { leg: PacketLeg; secondsTravelled: number };

export type Simulation = {
  clockSeconds: number;
  secondsUntilNextPoll: number;
  secondsUntilNewDay: number;
  nextPersonaIndex: number;
  nextStepByPersona: number[];
  sentTodayByChannel: Record<ChannelId, number>;
  packets: Packet[];
  queuedSteps: SequenceStep[];
  lastCapacityCheck: { channelId: ChannelId; wasDispatched: boolean } | null;
  lastPolledAt: number;
  lastRepliedAtByPersona: number[];
};

// The real worker polls every 30s and limits reset daily; the diagram compresses both.
export const POLL_SECONDS = 3;
export const DAY_SECONDS = 36;
export const LEG_SECONDS = 1.1;
export const QUEUE_SLOTS = 8;
const CONTACTS_PER_POLL = 3;
const SECONDS_BETWEEN_DEPARTURES = 0.3;
const REPLY_RATE = 0.2;

const NOTHING_SENT: Record<ChannelId, number> = { email: 0, linkedin: 0, voice: 0, dialer: 0 };

export function createSimulation(): Simulation {
  return {
    clockSeconds: 0,
    secondsUntilNextPoll: 0,
    secondsUntilNewDay: DAY_SECONDS,
    nextPersonaIndex: 0,
    nextStepByPersona: PERSONAS.map(() => 0),
    sentTodayByChannel: NOTHING_SENT,
    packets: [],
    queuedSteps: [],
    lastCapacityCheck: null,
    lastPolledAt: Number.NEGATIVE_INFINITY,
    lastRepliedAtByPersona: PERSONAS.map(() => Number.NEGATIVE_INFINITY),
  };
}

export function dailyLimitOf(channelId: ChannelId): number {
  const channel = CHANNELS.find((candidate) => candidate.id === channelId);
  if (!channel) throw new Error(`Unknown channel: ${channelId}`);
  return channel.dailyLimit;
}

// Sends already on their way count against the limit, so a burst can never breach it.
export function hasCapacity(simulation: Simulation, channelId: ChannelId): boolean {
  const onTheirWay = simulation.packets.filter(
    (packet) => packet.leg === "toChannel" && packet.channelId === channelId,
  ).length;
  return simulation.sentTodayByChannel[channelId] + onTheirWay < dailyLimitOf(channelId);
}

function nextChannelOf(simulation: Simulation, personaIndex: number): ChannelId {
  const sequence = PERSONAS[personaIndex].sequence;
  return sequence[simulation.nextStepByPersona[personaIndex] % sequence.length];
}

// Round-robin across organizations. A contact whose channel is capped only gets picked
// while the queue still has room; otherwise it keeps its turn for a later poll.
export function pickNextContacts(simulation: Simulation): number[] {
  const hasQueueRoom = simulation.queuedSteps.length < QUEUE_SLOTS;
  const roundRobinOrder = PERSONAS.map(
    (_, offset) => (simulation.nextPersonaIndex + offset) % PERSONAS.length,
  );
  return roundRobinOrder
    .filter(
      (personaIndex) => hasQueueRoom || hasCapacity(simulation, nextChannelOf(simulation, personaIndex)),
    )
    .slice(0, CONTACTS_PER_POLL);
}

function releaseQueuedSteps(simulation: Simulation): Simulation {
  let released = simulation;
  const stillQueued: SequenceStep[] = [];
  for (const step of simulation.queuedSteps) {
    const releasedCount = released.packets.length - simulation.packets.length;
    if (releasedCount >= CONTACTS_PER_POLL || !hasCapacity(released, step.channelId)) {
      stillQueued.push(step);
      continue;
    }
    const departure: Packet = {
      ...step,
      leg: "toChannel",
      secondsTravelled: -releasedCount * SECONDS_BETWEEN_DEPARTURES,
    };
    released = { ...released, packets: [...released.packets, departure] };
  }
  return { ...released, queuedSteps: stillQueued };
}

function pullNextContacts(simulation: Simulation): Simulation {
  const pickedPersonas = pickNextContacts(simulation);
  const pulled: Packet[] = pickedPersonas.map((personaIndex, order) => ({
    personaIndex,
    channelId: nextChannelOf(simulation, personaIndex),
    leg: "toWorker",
    secondsTravelled: -order * SECONDS_BETWEEN_DEPARTURES,
  }));
  return {
    ...simulation,
    packets: [...simulation.packets, ...pulled],
    nextPersonaIndex: (simulation.nextPersonaIndex + CONTACTS_PER_POLL) % PERSONAS.length,
    nextStepByPersona: simulation.nextStepByPersona.map((step, personaIndex) =>
      pickedPersonas.includes(personaIndex) ? step + 1 : step,
    ),
  };
}

function pollWorker(simulation: Simulation): Simulation {
  const polled = {
    ...simulation,
    secondsUntilNextPoll: POLL_SECONDS,
    lastPolledAt: simulation.clockSeconds,
  };
  return pullNextContacts(releaseQueuedSteps(polled));
}

function dispatchOrQueue(simulation: Simulation, step: SequenceStep): Simulation {
  const wasDispatched = hasCapacity(simulation, step.channelId);
  const checked = {
    ...simulation,
    lastCapacityCheck: { channelId: step.channelId, wasDispatched },
  };
  if (!wasDispatched) return { ...checked, queuedSteps: [...checked.queuedSteps, step] };
  const departure: Packet = { ...step, leg: "toChannel", secondsTravelled: 0 };
  return { ...checked, packets: [...checked.packets, departure] };
}

function recordDelivery(simulation: Simulation, step: SequenceStep, random: () => number): Simulation {
  const delivered = {
    ...simulation,
    sentTodayByChannel: {
      ...simulation.sentTodayByChannel,
      [step.channelId]: simulation.sentTodayByChannel[step.channelId] + 1,
    },
  };
  if (random() >= REPLY_RATE) return delivered;
  const secondsBeforeReply = 1 + random() * 3;
  const reply: Packet = { ...step, leg: "replyToWorker", secondsTravelled: -secondsBeforeReply };
  return { ...delivered, packets: [...delivered.packets, reply] };
}

function settleArrival(simulation: Simulation, packet: Packet, random: () => number): Simulation {
  const step: SequenceStep = { personaIndex: packet.personaIndex, channelId: packet.channelId };
  if (packet.leg === "toWorker") return dispatchOrQueue(simulation, step);
  if (packet.leg === "toChannel") return recordDelivery(simulation, step, random);
  if (packet.leg === "replyToWorker") {
    const onward: Packet = { ...step, leg: "replyToPersona", secondsTravelled: 0 };
    return { ...simulation, packets: [...simulation.packets, onward] };
  }
  return {
    ...simulation,
    lastRepliedAtByPersona: simulation.lastRepliedAtByPersona.map((repliedAt, personaIndex) =>
      personaIndex === packet.personaIndex ? simulation.clockSeconds : repliedAt,
    ),
  };
}

function hasArrived(packet: Packet): boolean {
  return packet.secondsTravelled >= LEG_SECONDS;
}

function settleArrivedPackets(simulation: Simulation, random: () => number): Simulation {
  const arrivedPackets = simulation.packets.filter(hasArrived);
  if (arrivedPackets.length === 0) return simulation;
  // Count deliveries before new dispatches, or a same-frame dispatch could see a stale count and breach the limit.
  const arrived = [
    ...arrivedPackets.filter((packet) => packet.leg === "toChannel"),
    ...arrivedPackets.filter((packet) => packet.leg !== "toChannel"),
  ];
  let settled: Simulation = {
    ...simulation,
    packets: simulation.packets.filter((packet) => !hasArrived(packet)),
  };
  for (const packet of arrived) settled = settleArrival(settled, packet, random);
  return settled;
}

function passTime(simulation: Simulation, elapsedSeconds: number): Simulation {
  return {
    ...simulation,
    clockSeconds: simulation.clockSeconds + elapsedSeconds,
    secondsUntilNextPoll: simulation.secondsUntilNextPoll - elapsedSeconds,
    secondsUntilNewDay: simulation.secondsUntilNewDay - elapsedSeconds,
    packets: simulation.packets.map((packet) => ({
      ...packet,
      secondsTravelled: packet.secondsTravelled + elapsedSeconds,
    })),
  };
}

export function advanceSimulation(
  simulation: Simulation,
  elapsedSeconds: number,
  random: () => number,
): Simulation {
  let advanced = settleArrivedPackets(passTime(simulation, elapsedSeconds), random);
  if (advanced.secondsUntilNewDay <= 0) {
    advanced = { ...advanced, secondsUntilNewDay: DAY_SECONDS, sentTodayByChannel: NOTHING_SENT };
  }
  if (advanced.secondsUntilNextPoll <= 0) advanced = pollWorker(advanced);
  return advanced;
}

export function fastForward(simulation: Simulation, seconds: number, random: () => number): Simulation {
  const stepSeconds = 0.05;
  let advanced = simulation;
  for (let elapsed = 0; elapsed < seconds; elapsed += stepSeconds) {
    advanced = advanceSimulation(advanced, stepSeconds, random);
  }
  return advanced;
}

export type FeedStats = { sentToday: number; replies: number; queuedByLimit: number; mailboxesWarm: number };

// 100M outreaches a month is about 38 a second; each queued dot stands for a batch.
const SENDS_PER_SECOND = 38;
const REPLIES_PER_SECOND = 1.1;
const SENDS_PER_QUEUED_DOT = 1250;
export const MAILBOXES_TOTAL = 1560;

export function feedStatsOf(simulation: Simulation): FeedStats {
  return {
    sentToday: 2_418_600 + Math.floor(simulation.clockSeconds * SENDS_PER_SECOND),
    replies: 71_240 + Math.floor(simulation.clockSeconds * REPLIES_PER_SECOND),
    queuedByLimit: simulation.queuedSteps.length * SENDS_PER_QUEUED_DOT,
    mailboxesWarm: Math.min(MAILBOXES_TOTAL, 1204 + Math.floor(simulation.clockSeconds / 5)),
  };
}
