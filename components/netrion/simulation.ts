// Netrion as plain data: one LinkedIn action at a time goes out through a seat, and what the other person did comes back.
// Nothing here touches the page, the clock or randomness.

export type ConnectorId = "apiKeys" | "oauth" | "webhooks" | "mcp";
export type SystemId = "sequencer" | "crm" | "agent";
export type Action = "Connect" | "Message" | "InMail" | "Like";
export type LinkedInEvent = "Accepted" | "Replied";

export const SEATS: { product: "LinkedIn" | "Sales Nav" }[] = [
  { product: "LinkedIn" },
  { product: "LinkedIn" },
  { product: "Sales Nav" },
  { product: "Sales Nav" },
];
/** Shrunk on purpose so a seat's day visibly fills. */
export const SEAT_DAILY_LIMIT = 3;

/** Who asks for the action: another system through one of the ways in, or an operator working from the inbox. */
export type Exchange = {
  askedBy: SystemId | "operator";
  comesInVia?: ConnectorId;
  action: Action;
  seatIndex: number;
  /** What the other person does next, if anything. */
  event?: LinkedInEvent;
};

export const EXCHANGES: Exchange[] = [
  { askedBy: "sequencer", comesInVia: "apiKeys", action: "Connect", seatIndex: 0, event: "Accepted" },
  { askedBy: "operator", action: "InMail", seatIndex: 2, event: "Replied" },
  { askedBy: "agent", comesInVia: "mcp", action: "Message", seatIndex: 1, event: "Replied" },
  { askedBy: "crm", comesInVia: "oauth", action: "Like", seatIndex: 3 },
  { askedBy: "sequencer", comesInVia: "apiKeys", action: "Message", seatIndex: 1, event: "Replied" },
  { askedBy: "agent", comesInVia: "mcp", action: "Connect", seatIndex: 3, event: "Accepted" },
];

/** Actions in flight at once, each a little behind the one before. Netrion is the calm one, so three and not more. */
export const RUNNER_COUNT = 3;
const SECONDS_BETWEEN_RUNNER_STARTS = 2;

export type NetrionFocus = "seats" | "actions" | "events" | "integrations" | "inbox";

const IS_IN_FOCUS: Record<NetrionFocus, (exchange: Exchange) => boolean> = {
  seats: () => true,
  actions: () => true,
  events: (exchange) => exchange.event !== undefined,
  integrations: (exchange) => exchange.askedBy !== "operator",
  inbox: (exchange) => exchange.askedBy === "operator",
};

function isInFocus(exchange: Exchange, focus: NetrionFocus | undefined): boolean {
  return focus ? IS_IN_FOCUS[focus](exchange) : true;
}

/** Where the travelling token is. `asker` is the system that asked; the hub has a side facing systems and one facing seats. */
export type Place = "asker" | "hubSystemSide" | "hubSeatSide" | "linkedIn";

type StepName =
  | "actionWaits" | "actionAppears" | "actionToHub" | "actionInsideHub" | "actionLeavesHub" | "actionToLinkedIn" | "otherPersonDecides"
  | "eventAppears" | "eventToHub" | "eventInsideHub" | "eventLeavesHub" | "eventToAsker" | "eventArrived";

type Step = { place: Place; isShown: boolean; seconds: number };

/** Seconds a visible token takes between two places (netrion.css reads it too). */
export const TRAVEL_SECONDS = 0.8;

// A token that is not shown jumps to its next spot 0.2s after it hides (netrion.css), so every hidden step that moves it lasts longer than that.
const STEPS: Record<StepName, Step> = {
  actionWaits: { place: "asker", isShown: false, seconds: 0.3 },
  actionAppears: { place: "asker", isShown: true, seconds: 0.2 },
  actionToHub: { place: "hubSystemSide", isShown: true, seconds: TRAVEL_SECONDS },
  actionInsideHub: { place: "hubSeatSide", isShown: false, seconds: 0.3 },
  actionLeavesHub: { place: "hubSeatSide", isShown: true, seconds: 0.2 },
  actionToLinkedIn: { place: "linkedIn", isShown: true, seconds: TRAVEL_SECONDS },
  otherPersonDecides: { place: "linkedIn", isShown: false, seconds: 0.5 },
  eventAppears: { place: "linkedIn", isShown: true, seconds: 0.2 },
  eventToHub: { place: "hubSeatSide", isShown: true, seconds: TRAVEL_SECONDS },
  eventInsideHub: { place: "hubSystemSide", isShown: false, seconds: 0.3 },
  eventLeavesHub: { place: "hubSystemSide", isShown: true, seconds: 0.2 },
  eventToAsker: { place: "asker", isShown: true, seconds: TRAVEL_SECONDS },
  eventArrived: { place: "asker", isShown: false, seconds: 0.3 },
};

const ACTION_FROM_A_SYSTEM: StepName[] = ["actionWaits", "actionAppears", "actionToHub", "actionInsideHub", "actionLeavesHub", "actionToLinkedIn", "otherPersonDecides"];
const EVENT_TO_A_SYSTEM: StepName[] = ["eventAppears", "eventToHub", "eventInsideHub", "eventLeavesHub", "eventToAsker", "eventArrived"];
// An operator works inside Netrion, so their action starts at the hub and the reply ends in the inbox.
const ACTION_FROM_THE_INBOX: StepName[] = ["actionInsideHub", "actionLeavesHub", "actionToLinkedIn", "otherPersonDecides"];
const EVENT_TO_THE_INBOX: StepName[] = ["eventAppears", "eventToHub", "eventInsideHub"];

function stepsOf(exchange: Exchange): StepName[] {
  const isFromInbox = exchange.askedBy === "operator";
  const actionSteps = isFromInbox ? ACTION_FROM_THE_INBOX : ACTION_FROM_A_SYSTEM;
  if (!exchange.event) return actionSteps;
  return [...actionSteps, ...(isFromInbox ? EVENT_TO_THE_INBOX : EVENT_TO_A_SYSTEM)];
}

/** One action (and what comes back) on its way. Several run side by side. */
export type Runner = { exchangeIndex: number; stepIndex: number; secondsIntoStep: number };

export type Simulation = {
  runners: Runner[];
  /** Actions each seat has sent since the graphic started. */
  sentBySeat: number[];
};

export function createSimulation(): Simulation {
  return {
    // Later runners start with a negative clock, so they wait their turn before their first step.
    runners: Array.from({ length: RUNNER_COUNT }, (_, index) => ({
      exchangeIndex: (index * 2) % EXCHANGES.length,
      stepIndex: 0,
      secondsIntoStep: -index * SECONDS_BETWEEN_RUNNER_STARTS,
    })),
    sentBySeat: SEATS.map(() => 0),
  };
}

function nextExchangeIndex(afterIndex: number, focus: NetrionFocus | undefined): number {
  for (let offset = 1; offset <= EXCHANGES.length; offset += 1) {
    const candidateIndex = (afterIndex + offset) % EXCHANGES.length;
    if (isInFocus(EXCHANGES[candidateIndex], focus)) return candidateIndex;
  }
  return (afterIndex + 1) % EXCHANGES.length;
}

function secondsOfCurrentStep(runner: Runner): number {
  return STEPS[stepsOf(EXCHANGES[runner.exchangeIndex])[runner.stepIndex]].seconds;
}

/** The runner after one finished step, and the seat that has just sent an action if that step was the one reaching LinkedIn. */
function startNextStep(runner: Runner, secondsIntoStep: number, focus: NetrionFocus | undefined): { runner: Runner; seatThatSent: number | null } {
  const exchange = EXCHANGES[runner.exchangeIndex];
  const steps = stepsOf(exchange);
  const seatThatSent = steps[runner.stepIndex] === "actionToLinkedIn" ? exchange.seatIndex : null;
  if (runner.stepIndex + 1 < steps.length) return { runner: { ...runner, stepIndex: runner.stepIndex + 1, secondsIntoStep }, seatThatSent };
  return { runner: { exchangeIndex: nextExchangeIndex(runner.exchangeIndex, focus), stepIndex: 0, secondsIntoStep }, seatThatSent };
}

function advanceRunner(start: Runner, elapsedSeconds: number, focus: NetrionFocus | undefined): { runner: Runner; seatsThatSent: number[] } {
  // An exchange that is out of focus is dropped at once.
  let runner = isInFocus(EXCHANGES[start.exchangeIndex], focus)
    ? start
    : { ...start, exchangeIndex: nextExchangeIndex(start.exchangeIndex, focus), stepIndex: 0 };
  runner = { ...runner, secondsIntoStep: runner.secondsIntoStep + elapsedSeconds };
  const seatsThatSent: number[] = [];
  while (runner.secondsIntoStep >= secondsOfCurrentStep(runner)) {
    const next = startNextStep(runner, runner.secondsIntoStep - secondsOfCurrentStep(runner), focus);
    runner = next.runner;
    if (next.seatThatSent !== null) seatsThatSent.push(next.seatThatSent);
  }
  return { runner, seatsThatSent };
}

/** Moves the story on. A focus chooses which exchanges play; one that is out of focus is dropped at once. */
export function advanceSimulation(simulation: Simulation, elapsedSeconds: number, focus?: NetrionFocus): Simulation {
  const advanced = simulation.runners.map((runner) => advanceRunner(runner, elapsedSeconds, focus));
  const sentBySeat = simulation.sentBySeat.map((sent, seatIndex) => sent + advanced.filter((move) => move.seatsThatSent.includes(seatIndex)).length);
  return { runners: advanced.map((move) => move.runner), sentBySeat };
}

/** A seat's day starts again once it is full, so the count shown runs 1, 2, 3, 1, 2, 3. */
export function sentTodayBy(simulation: Simulation, seatIndex: number): number {
  const sent = simulation.sentBySeat[seatIndex];
  return sent === 0 ? 0 : ((sent - 1) % SEAT_DAILY_LIMIT) + 1;
}

export type TokenView = { exchange: Exchange; place: Place; isShown: boolean; text: string; carries: "action" | "event" };

export type Frame = {
  tokens: TokenView[];
  /** The ways in (or out) in use right now. */
  connectorsInUse: ConnectorId[];
  seatsInUse: number[];
  systemsInUse: SystemId[];
  isOperatorSending: boolean;
  hasNewReplyInInbox: boolean;
  sentTodayBySeat: number[];
};

const STEPS_USING_THE_WAY_IN: StepName[] = ["actionAppears", "actionToHub", "actionInsideHub"];
const STEPS_USING_WEBHOOKS: StepName[] = ["eventInsideHub", "eventLeavesHub", "eventToAsker"];
const STEPS_AFTER_EVENT_REACHED_HUB: StepName[] = ["eventInsideHub", "eventLeavesHub", "eventToAsker", "eventArrived"];

function connectorInUse(exchange: Exchange, stepName: StepName): ConnectorId | null {
  if (exchange.askedBy === "operator") return null;
  if (STEPS_USING_THE_WAY_IN.includes(stepName)) return exchange.comesInVia ?? null;
  return STEPS_USING_WEBHOOKS.includes(stepName) ? "webhooks" : null;
}

function isWaitingForItsTurn(runner: Runner): boolean {
  return runner.secondsIntoStep < 0;
}

function withoutRepeats<Item>(items: Item[]): Item[] {
  return items.filter((item, index) => items.indexOf(item) === index);
}

/** Everything the picture shows at this moment. */
export function readFrame(simulation: Simulation): Frame {
  const moments = simulation.runners.map((runner) => {
    const exchange = EXCHANGES[runner.exchangeIndex];
    const stepName = stepsOf(exchange)[runner.stepIndex];
    const step = STEPS[stepName];
    const carries = stepName.startsWith("event") ? ("event" as const) : ("action" as const);
    return { exchange, stepName, carries, step, isWaiting: isWaitingForItsTurn(runner) };
  });
  const underway = moments.filter((moment) => !moment.isWaiting);
  return {
    tokens: moments.map(({ exchange, step, carries, isWaiting }) => ({
      exchange,
      place: step.place,
      isShown: step.isShown && !isWaiting,
      text: carries === "event" ? (exchange.event ?? "") : exchange.action,
      carries,
    })),
    connectorsInUse: withoutRepeats(underway.flatMap((moment) => connectorInUse(moment.exchange, moment.stepName) ?? [])),
    seatsInUse: withoutRepeats(underway.map((moment) => moment.exchange.seatIndex)),
    // A system lights up only while its own way in (or webhook out) is carrying something.
    systemsInUse: withoutRepeats(underway.flatMap((moment) => (connectorInUse(moment.exchange, moment.stepName) && moment.exchange.askedBy !== "operator" ? [moment.exchange.askedBy] : []))),
    isOperatorSending: underway.some((moment) => moment.exchange.askedBy === "operator" && moment.carries === "action" && moment.stepName !== "otherPersonDecides"),
    hasNewReplyInInbox: underway.some((moment) => moment.exchange.event === "Replied" && STEPS_AFTER_EVENT_REACHED_HUB.includes(moment.stepName)),
    sentTodayBySeat: SEATS.map((_, seatIndex) => sentTodayBy(simulation, seatIndex)),
  };
}
