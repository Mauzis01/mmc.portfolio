// Pure model of one Sequencer campaign: data in, data out. Time and randomness are passed in.
// People leave the audience in small batches, get one touch per plan step on a channel,
// and the signal that comes back decides what happens to them next.
// One person at a time is "featured": their journey is told step by step next to the diagram.

export type ChannelId = "email" | "linkedin" | "whatsapp" | "sms" | "voice" | "dialer";

// "noReply" covers every soft signal (opened, accepted, read): the plan only stops on a real reply.
export type Outcome = "positive" | "negative" | "noReply";

export type Channel = {
  id: ChannelId;
  name: string;
  dailyLimit: number;
  sendingLine: string;
  outcomeWords: Record<Outcome, string>;
};

// Real limits are per inbox or seat and far higher; the diagram shrinks them so a day fills up on screen.
export const CHANNELS: Channel[] = [
  { id: "email", name: "Email", dailyLimit: 5, sendingLine: "Email sent from a Gmail inbox", outcomeWords: { positive: "Replied", negative: "Opted out", noReply: "Opened" } },
  { id: "linkedin", name: "LinkedIn", dailyLimit: 4, sendingLine: "LinkedIn connection request sent", outcomeWords: { positive: "Replied", negative: "No thanks", noReply: "Accepted" } },
  { id: "whatsapp", name: "WhatsApp", dailyLimit: 3, sendingLine: "WhatsApp message sent", outcomeWords: { positive: "Replied", negative: "Opted out", noReply: "Read" } },
  { id: "sms", name: "SMS", dailyLimit: 3, sendingLine: "Text message sent", outcomeWords: { positive: "Replied", negative: "Opted out", noReply: "Delivered" } },
  { id: "voice", name: "AI call", dailyLimit: 3, sendingLine: "The AI voice agent is calling", outcomeWords: { positive: "Booked", negative: "Not now", noReply: "Voicemail" } },
  { id: "dialer", name: "Dialer", dailyLimit: 4, sendingLine: "A rep is calling from the dialer", outcomeWords: { positive: "Connected", negative: "Not now", noReply: "No answer" } },
];

export type Persona = { name: string; plan: ChannelId[] };

export const PERSONAS: Persona[] = [
  { name: "VP Sales", plan: ["email", "linkedin", "whatsapp", "voice"] },
  { name: "RevOps", plan: ["linkedin", "email", "sms", "dialer"] },
  { name: "Founder", plan: ["whatsapp", "email", "voice", "dialer"] },
];

// Illustrative first names for the featured person; a new one each story.
const FEATURED_FIRST_NAMES = ["Alex", "Priya", "Sam", "Maya", "Omar", "Lena"];
// The plan waits this long between steps, so step one is day 1, step two is day 3, and so on.
const DAYS_BETWEEN_STEPS = 2;

export type Stage =
  | "audience"
  | "toQueue"
  | "queued"
  | "toSeat"
  | "seated"
  | "backToQueue"
  | "qualified"
  | "meeting"
  | "deal"
  | "stopped"
  | "unanswered";

export type DealStage = "qualified" | "meeting" | "deal";

export type Person = {
  personaIndex: number;
  stage: Stage;
  stageStartedAt: number;
  planStep: number;
  queueSlot: number;
  furthestDealStage: DealStage;
};

// secondsTravelled below zero means the reply has not left the person yet.
export type Signal = {
  id: number;
  personIndex: number;
  channelId: ChannelId;
  leg: "toPerson" | "reply";
  outcome: Outcome | null;
  secondsTravelled: number;
};

// The featured person's story is decided when they join, so it always has an ending worth telling.
export type FeaturedStory = { personIndex: number; storyNumber: number; replyStep: number; endsWell: boolean };

export type Totals = { sent: number; replies: number; positive: number; meetings: number };

export type Simulation = {
  clockSeconds: number;
  dayIndex: number;
  secondsIntoDay: number;
  secondsUntilNextPoll: number;
  nextAudienceIndex: number;
  nextSignalId: number;
  // How many people can be inside the sequence at once.
  queueSlots: number;
  people: Person[];
  signals: Signal[];
  featured: FeaturedStory | null;
  sentTodayByChannel: Record<ChannelId, number>;
  totals: Totals;
};

export const AUDIENCE_SIZE = 12;
export const QUEUE_SLOTS = 8;
// On a phone only a few people are in play at once, so each one can be followed by eye.
export const PHONE_QUEUE_SLOTS = 3;
export const SIGNAL_SECONDS = 1.1;
// One working day plays in DAY_SECONDS; the strip shows 08:00 to 18:00 and sends only go out 09:00 to 17:00.
export const DAY_SECONDS = 24;
export const SEND_WINDOW_OPENS_AT = 2.4;
export const SEND_WINDOW_CLOSES_AT = 21.6;
// Short polls and bigger batches keep several channels busy at the same moment.
const POLL_SECONDS = 0.8;
const BATCH_SIZE = 3;
const POSITIVE_RATE = 0.16;
const NEGATIVE_RATE = 0.1;
const ADVANCE_RATE = 0.75;
const FEATURED_ENDS_WELL_RATE = 0.8;

// How long each stage lasts before the person moves on; stages without a number wait for the worker or a signal.
export const STAGE_SECONDS: Partial<Record<Stage, number>> = {
  toQueue: 0.8,
  toSeat: 0.9,
  backToQueue: 0.9,
  qualified: 2.6,
  meeting: 2.2,
  deal: 3.2,
  stopped: 2,
  unanswered: 0.8,
};

const IN_SEQUENCE_STAGES: Stage[] = ["toQueue", "queued", "toSeat", "seated", "backToQueue"];
const REPLIED_STAGES: Stage[] = ["qualified", "meeting", "deal", "stopped"];
const NOTHING_SENT: Record<ChannelId, number> = { email: 0, linkedin: 0, whatsapp: 0, sms: 0, voice: 0, dialer: 0 };

export function createSimulation(queueSlots: number = QUEUE_SLOTS): Simulation {
  return {
    queueSlots,
    clockSeconds: 0,
    dayIndex: 0,
    secondsIntoDay: 0,
    secondsUntilNextPoll: 0,
    nextAudienceIndex: 0,
    nextSignalId: 0,
    people: Array.from({ length: AUDIENCE_SIZE }, (_, personIndex) => ({
      personaIndex: personIndex % PERSONAS.length,
      stage: "audience",
      stageStartedAt: Number.NEGATIVE_INFINITY,
      planStep: 0,
      queueSlot: 0,
      furthestDealStage: "qualified",
    })),
    signals: [],
    featured: null,
    sentTodayByChannel: NOTHING_SENT,
    totals: { sent: 0, replies: 0, positive: 0, meetings: 0 },
  };
}

export function channelOf(person: Person): ChannelId {
  return PERSONAS[person.personaIndex].plan[person.planStep];
}

export function isSendWindowOpen(simulation: Simulation): boolean {
  return simulation.secondsIntoDay >= SEND_WINDOW_OPENS_AT && simulation.secondsIntoDay < SEND_WINDOW_CLOSES_AT;
}

function channelById(channelId: ChannelId): Channel {
  const channel = CHANNELS.find((candidate) => candidate.id === channelId);
  if (!channel) throw new Error(`Unknown channel: ${channelId}`);
  return channel;
}

function isInSequence(person: Person): boolean {
  return IN_SEQUENCE_STAGES.includes(person.stage);
}

// Each channel reaches one person at a time, so a new touch waits until the seat is empty.
function isSeatFree(simulation: Simulation, channelId: ChannelId): boolean {
  return !simulation.people.some(
    (person) => (person.stage === "toSeat" || person.stage === "seated") && channelOf(person) === channelId,
  );
}

// Touches already on their way count against the limit, so a burst can never breach it.
export function hasCapacity(simulation: Simulation, channelId: ChannelId): boolean {
  const peopleOnTheirWay = simulation.people.filter(
    (person) => person.stage === "toSeat" && channelOf(person) === channelId,
  ).length;
  const signalsOnTheirWay = simulation.signals.filter(
    (signal) => signal.leg === "toPerson" && signal.channelId === channelId,
  ).length;
  return simulation.sentTodayByChannel[channelId] + peopleOnTheirWay + signalsOnTheirWay < channelById(channelId).dailyLimit;
}

function movePerson(simulation: Simulation, personIndex: number, changes: Partial<Person>): Simulation {
  return {
    ...simulation,
    people: simulation.people.map((person, index) =>
      index === personIndex ? { ...person, stageStartedAt: simulation.clockSeconds, ...changes } : person,
    ),
  };
}

function classifyOutcome(chance: number): Outcome {
  if (chance < POSITIVE_RATE) return "positive";
  if (chance < POSITIVE_RATE + NEGATIVE_RATE) return "negative";
  return "noReply";
}

// Everyone else gets a random outcome; the featured person follows their story.
function outcomeOfTouch(simulation: Simulation, personIndex: number, random: () => number): Outcome {
  const featured = simulation.featured;
  if (featured?.personIndex !== personIndex) return classifyOutcome(random());
  if (simulation.people[personIndex].planStep < featured.replyStep) return "noReply";
  return featured.endsWell ? "positive" : "negative";
}

function recordDelivery(simulation: Simulation, signal: Signal, random: () => number): Simulation {
  const secondsBeforeReply = 0.3 + random() * 0.9;
  const reply: Signal = {
    ...signal,
    id: simulation.nextSignalId,
    leg: "reply",
    outcome: outcomeOfTouch(simulation, signal.personIndex, random),
    secondsTravelled: -secondsBeforeReply,
  };
  return {
    ...simulation,
    nextSignalId: simulation.nextSignalId + 1,
    signals: [...simulation.signals, reply],
    sentTodayByChannel: {
      ...simulation.sentTodayByChannel,
      [signal.channelId]: simulation.sentTodayByChannel[signal.channelId] + 1,
    },
    totals: { ...simulation.totals, sent: simulation.totals.sent + 1 },
  };
}

function pickFurthestDealStage(random: () => number): DealStage {
  if (random() >= ADVANCE_RATE) return "qualified";
  if (random() >= ADVANCE_RATE) return "meeting";
  return "deal";
}

// Any reply stops the plan; only silence moves the person on to their next step.
function actOnReply(simulation: Simulation, reply: Signal, random: () => number): Simulation {
  const totals = simulation.totals;
  if (reply.outcome === "positive") {
    const counted = { ...simulation, totals: { ...totals, replies: totals.replies + 1, positive: totals.positive + 1 } };
    return movePerson(counted, reply.personIndex, {
      stage: "qualified",
      furthestDealStage: simulation.featured?.personIndex === reply.personIndex ? "deal" : pickFurthestDealStage(random),
    });
  }
  if (reply.outcome === "negative") {
    const counted = { ...simulation, totals: { ...totals, replies: totals.replies + 1 } };
    return movePerson(counted, reply.personIndex, { stage: "stopped" });
  }
  const person = simulation.people[reply.personIndex];
  const hasNextStep = person.planStep + 1 < PERSONAS[person.personaIndex].plan.length;
  return movePerson(simulation, reply.personIndex, { stage: hasNextStep ? "backToQueue" : "unanswered" });
}

function hasArrived(signal: Signal): boolean {
  return signal.secondsTravelled >= SIGNAL_SECONDS;
}

// Deliveries are counted before replies are acted on and long before the worker polls,
// so a same-frame release can never see a stale count and breach the daily limit.
function settleArrivedSignals(simulation: Simulation, random: () => number): Simulation {
  const arrived = simulation.signals.filter(hasArrived);
  if (arrived.length === 0) return simulation;
  let settled: Simulation = { ...simulation, signals: simulation.signals.filter((signal) => !hasArrived(signal)) };
  for (const signal of arrived.filter((candidate) => candidate.leg === "toPerson")) {
    settled = recordDelivery(settled, signal, random);
  }
  for (const reply of arrived.filter((candidate) => candidate.leg === "reply")) {
    settled = actOnReply(settled, reply, random);
  }
  return settled;
}

function sendSignalTo(simulation: Simulation, personIndex: number): Simulation {
  const signal: Signal = {
    id: simulation.nextSignalId,
    personIndex,
    channelId: channelOf(simulation.people[personIndex]),
    leg: "toPerson",
    outcome: null,
    secondsTravelled: 0,
  };
  return { ...simulation, nextSignalId: simulation.nextSignalId + 1, signals: [...simulation.signals, signal] };
}

function rejoinAudience(simulation: Simulation, personIndex: number): Simulation {
  return movePerson(simulation, personIndex, { stage: "audience", planStep: 0 });
}

function finishStage(simulation: Simulation, personIndex: number): Simulation {
  const person = simulation.people[personIndex];
  if (person.stage === "toQueue") return movePerson(simulation, personIndex, { stage: "queued" });
  if (person.stage === "backToQueue") {
    return movePerson(simulation, personIndex, { stage: "queued", planStep: person.planStep + 1 });
  }
  if (person.stage === "toSeat") {
    return sendSignalTo(movePerson(simulation, personIndex, { stage: "seated" }), personIndex);
  }
  if (person.stage === "qualified" && person.furthestDealStage !== "qualified") {
    const totals = { ...simulation.totals, meetings: simulation.totals.meetings + 1 };
    return movePerson({ ...simulation, totals }, personIndex, { stage: "meeting" });
  }
  if (person.stage === "meeting" && person.furthestDealStage === "deal") {
    return movePerson(simulation, personIndex, { stage: "deal" });
  }
  return rejoinAudience(simulation, personIndex);
}

function finishElapsedStages(simulation: Simulation): Simulation {
  let finished = simulation;
  simulation.people.forEach((person, personIndex) => {
    const stageSeconds = STAGE_SECONDS[person.stage];
    if (stageSeconds === undefined) return;
    if (simulation.clockSeconds - person.stageStartedAt < stageSeconds) return;
    finished = finishStage(finished, personIndex);
  });
  return finished;
}

// Longest-waiting first; anyone whose channel is full today or busy keeps their place in the queue.
function releaseQueuedPeople(simulation: Simulation): Simulation {
  const queuedLongestFirst = simulation.people
    .map((person, personIndex) => ({ person, personIndex }))
    .filter(({ person }) => person.stage === "queued")
    .sort((first, second) => first.person.stageStartedAt - second.person.stageStartedAt);
  let released = simulation;
  let releasedCount = 0;
  for (const { person, personIndex } of queuedLongestFirst) {
    const channelId = channelOf(person);
    if (releasedCount >= BATCH_SIZE) break;
    if (!hasCapacity(released, channelId) || !isSeatFree(released, channelId)) continue;
    released = movePerson(released, personIndex, { stage: "toSeat" });
    releasedCount += 1;
  }
  return released;
}

function firstFreeQueueSlot(simulation: Simulation): number | undefined {
  const takenSlots = simulation.people.filter(isInSequence).map((person) => person.queueSlot);
  return Array.from({ length: simulation.queueSlots }, (_, slot) => slot).find((slot) => !takenSlots.includes(slot));
}

function isFeaturedStoryOver(simulation: Simulation): boolean {
  return simulation.featured === null || simulation.people[simulation.featured.personIndex].stage === "audience";
}

// The reply lands on the second, third or fourth step, and most stories end well.
function startFeaturedStory(simulation: Simulation, personIndex: number, random: () => number): Simulation {
  const featured: FeaturedStory = {
    personIndex,
    storyNumber: (simulation.featured?.storyNumber ?? -1) + 1,
    replyStep: 1 + Math.floor(random() * 3),
    endsWell: random() < FEATURED_ENDS_WELL_RATE,
  };
  return { ...simulation, featured };
}

// A small batch per poll, and never more people in the sequence than the queue can hold.
function pullBatchFromAudience(simulation: Simulation, random: () => number): Simulation {
  let pulled = simulation;
  let pulledCount = 0;
  for (let offset = 0; offset < AUDIENCE_SIZE; offset += 1) {
    const personIndex = (simulation.nextAudienceIndex + offset) % AUDIENCE_SIZE;
    const freeSlot = firstFreeQueueSlot(pulled);
    if (pulledCount >= BATCH_SIZE || freeSlot === undefined) break;
    if (pulled.people[personIndex].stage !== "audience") continue;
    if (isFeaturedStoryOver(pulled)) pulled = startFeaturedStory(pulled, personIndex, random);
    pulled = movePerson(pulled, personIndex, { stage: "toQueue", queueSlot: freeSlot });
    pulled = { ...pulled, nextAudienceIndex: (personIndex + 1) % AUDIENCE_SIZE };
    pulledCount += 1;
  }
  return pulled;
}

// The worker only works inside the campaign's send window.
function pollWorker(simulation: Simulation, random: () => number): Simulation {
  const polled = { ...simulation, secondsUntilNextPoll: POLL_SECONDS };
  if (!isSendWindowOpen(polled)) return polled;
  return pullBatchFromAudience(releaseQueuedPeople(polled), random);
}

function passTime(simulation: Simulation, elapsedSeconds: number): Simulation {
  return {
    ...simulation,
    clockSeconds: simulation.clockSeconds + elapsedSeconds,
    secondsIntoDay: simulation.secondsIntoDay + elapsedSeconds,
    secondsUntilNextPoll: simulation.secondsUntilNextPoll - elapsedSeconds,
    signals: simulation.signals.map((signal) => ({
      ...signal,
      secondsTravelled: signal.secondsTravelled + elapsedSeconds,
    })),
  };
}

function startNewDay(simulation: Simulation): Simulation {
  return {
    ...simulation,
    dayIndex: simulation.dayIndex + 1,
    secondsIntoDay: simulation.secondsIntoDay - DAY_SECONDS,
    sentTodayByChannel: NOTHING_SENT,
  };
}

export function advanceSimulation(
  simulation: Simulation,
  elapsedSeconds: number,
  random: () => number,
): Simulation {
  let advanced = settleArrivedSignals(passTime(simulation, elapsedSeconds), random);
  advanced = finishElapsedStages(advanced);
  if (advanced.secondsIntoDay >= DAY_SECONDS) advanced = startNewDay(advanced);
  if (advanced.secondsUntilNextPoll <= 0) advanced = pollWorker(advanced, random);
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

export type JourneyState = "upcoming" | "next" | "sending" | "noReply" | "positive" | "negative" | "skipped";

export type JourneyStep = { day: number; channelId: ChannelId; channelName: string; state: JourneyState; word: string };

export type Journey = {
  firstName: string;
  role: string;
  steps: JourneyStep[];
  meeting: JourneyState;
  deal: JourneyState;
  line: string;
};

export function dayOfStep(stepIndex: number): number {
  return 1 + stepIndex * DAYS_BETWEEN_STEPS;
}

function stateOfCurrentStep(stage: Stage): JourneyState {
  if (stage === "toQueue" || stage === "queued") return "next";
  if (stage === "toSeat" || stage === "seated") return "sending";
  if (stage === "stopped") return "negative";
  if (stage === "backToQueue" || stage === "unanswered") return "noReply";
  return "positive";
}

function stateOfStep(person: Person, stepIndex: number): JourneyState {
  if (stepIndex < person.planStep) return "noReply";
  if (stepIndex === person.planStep) return stateOfCurrentStep(person.stage);
  return REPLIED_STAGES.includes(person.stage) ? "skipped" : "upcoming";
}

function wordOfStep(channel: Channel, state: JourneyState): string {
  if (state === "positive" || state === "negative" || state === "noReply") return channel.outcomeWords[state];
  if (state === "sending") return "Sent";
  if (state === "next") return "Up next";
  if (state === "skipped") return "Skipped";
  return "Planned";
}

// What just happened to the featured person, as one plain sentence.
function lineOfJourney(person: Person, firstName: string): string {
  const channel = channelById(channelOf(person));
  const day = dayOfStep(person.planStep);
  const words = channel.outcomeWords;
  if (person.stage === "toQueue" || person.stage === "queued") return `Day ${day}: ${channel.name} is next in the plan.`;
  if (person.stage === "toSeat" || person.stage === "seated") return `Day ${day}: ${channel.sendingLine}.`;
  if (person.stage === "backToQueue") return `${words.noReply}. No reply yet, so the plan moves on.`;
  if (person.stage === "qualified") return `${words.positive} on ${channel.name}. The plan stops and a rep takes over.`;
  if (person.stage === "meeting") return `${firstName} books a meeting.`;
  if (person.stage === "deal") return `Deal won with ${firstName}.`;
  if (person.stage === "stopped") return `${words.negative} on ${channel.name}. The plan stops for good.`;
  return "No reply after every step. The plan ends quietly.";
}

function stateAfterReply(person: Person, reachedStages: Stage[]): JourneyState {
  if (reachedStages.includes(person.stage)) return "positive";
  if (person.stage === "stopped" || person.stage === "unanswered") return "skipped";
  return "upcoming";
}

/** The featured person's story so far, or null between stories (they are back in the audience). */
export function journeyOfFeatured(simulation: Simulation): Journey | null {
  const featured = simulation.featured;
  if (featured === null) return null;
  const person = simulation.people[featured.personIndex];
  if (person.stage === "audience") return null;
  const persona = PERSONAS[person.personaIndex];
  const firstName = FEATURED_FIRST_NAMES[featured.storyNumber % FEATURED_FIRST_NAMES.length];
  const steps = persona.plan.map((channelId, stepIndex) => {
    const channel = channelById(channelId);
    const state = stateOfStep(person, stepIndex);
    return { day: dayOfStep(stepIndex), channelId, channelName: channel.name, state, word: wordOfStep(channel, state) };
  });
  return {
    firstName,
    role: persona.name,
    steps,
    meeting: stateAfterReply(person, ["meeting", "deal"]),
    deal: stateAfterReply(person, ["deal"]),
    line: lineOfJourney(person, firstName),
  };
}
