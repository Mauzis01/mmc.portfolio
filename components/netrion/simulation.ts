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
];

export type NetrionFocus = "seats" | "actions" | "events" | "integrations" | "inbox";

const IS_IN_FOCUS: Record<NetrionFocus, (exchange: Exchange) => boolean> = {
  seats: () => true,
  actions: () => true,
  events: (exchange) => exchange.event !== undefined,
  integrations: (exchange) => exchange.askedBy !== "operator",
  inbox: (exchange) => exchange.askedBy === "operator",
};

/** Where the travelling token is. `asker` is the system that asked; the hub has a side facing systems and one facing seats. */
export type Place = "asker" | "hubSystemSide" | "hubSeatSide" | "linkedIn";

type StepName =
  | "actionWaits" | "actionAppears" | "actionToHub" | "actionInsideHub" | "actionLeavesHub" | "actionToLinkedIn" | "otherPersonDecides"
  | "eventAppears" | "eventToHub" | "eventInsideHub" | "eventLeavesHub" | "eventToAsker" | "eventArrived";

type Step = { place: Place; isShown: boolean; seconds: number };

/** Seconds a visible token takes between two places (netrion.css reads it too). */
export const TRAVEL_SECONDS = 1;

const STEPS: Record<StepName, Step> = {
  actionWaits: { place: "asker", isShown: false, seconds: 0.3 },
  actionAppears: { place: "asker", isShown: true, seconds: 0.3 },
  actionToHub: { place: "hubSystemSide", isShown: true, seconds: TRAVEL_SECONDS },
  actionInsideHub: { place: "hubSeatSide", isShown: false, seconds: 0.5 },
  actionLeavesHub: { place: "hubSeatSide", isShown: true, seconds: 0.3 },
  actionToLinkedIn: { place: "linkedIn", isShown: true, seconds: TRAVEL_SECONDS },
  otherPersonDecides: { place: "linkedIn", isShown: false, seconds: 0.8 },
  eventAppears: { place: "linkedIn", isShown: true, seconds: 0.3 },
  eventToHub: { place: "hubSeatSide", isShown: true, seconds: TRAVEL_SECONDS },
  eventInsideHub: { place: "hubSystemSide", isShown: false, seconds: 0.5 },
  eventLeavesHub: { place: "hubSystemSide", isShown: true, seconds: 0.3 },
  eventToAsker: { place: "asker", isShown: true, seconds: TRAVEL_SECONDS },
  eventArrived: { place: "asker", isShown: false, seconds: 0.5 },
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

export type Simulation = {
  exchangeIndex: number;
  stepIndex: number;
  secondsIntoStep: number;
  /** Actions each seat has sent since the graphic started. */
  sentBySeat: number[];
};

export function createSimulation(): Simulation {
  return { exchangeIndex: 0, stepIndex: 0, secondsIntoStep: 0, sentBySeat: SEATS.map(() => 0) };
}

function nextExchangeIndex(afterIndex: number, focus: NetrionFocus | undefined): number {
  const isWanted = focus ? IS_IN_FOCUS[focus] : () => true;
  for (let offset = 1; offset <= EXCHANGES.length; offset += 1) {
    const candidateIndex = (afterIndex + offset) % EXCHANGES.length;
    if (isWanted(EXCHANGES[candidateIndex])) return candidateIndex;
  }
  return (afterIndex + 1) % EXCHANGES.length;
}

function startNextStep(simulation: Simulation, secondsIntoStep: number, focus: NetrionFocus | undefined): Simulation {
  const exchange = EXCHANGES[simulation.exchangeIndex];
  const steps = stepsOf(exchange);
  const hasJustReachedLinkedIn = steps[simulation.stepIndex] === "actionToLinkedIn";
  const sentBySeat = hasJustReachedLinkedIn
    ? simulation.sentBySeat.map((sent, seatIndex) => (seatIndex === exchange.seatIndex ? sent + 1 : sent))
    : simulation.sentBySeat;
  if (simulation.stepIndex + 1 < steps.length) return { ...simulation, stepIndex: simulation.stepIndex + 1, secondsIntoStep, sentBySeat };
  return { exchangeIndex: nextExchangeIndex(simulation.exchangeIndex, focus), stepIndex: 0, secondsIntoStep, sentBySeat };
}

function secondsOfCurrentStep(simulation: Simulation): number {
  return STEPS[stepsOf(EXCHANGES[simulation.exchangeIndex])[simulation.stepIndex]].seconds;
}

/** Moves the story on. A focus chooses which exchanges play; one that is out of focus is dropped at once. */
export function advanceSimulation(simulation: Simulation, elapsedSeconds: number, focus?: NetrionFocus): Simulation {
  if (focus && !IS_IN_FOCUS[focus](EXCHANGES[simulation.exchangeIndex])) {
    return { ...simulation, exchangeIndex: nextExchangeIndex(simulation.exchangeIndex, focus), stepIndex: 0, secondsIntoStep: 0 };
  }
  let current = { ...simulation, secondsIntoStep: simulation.secondsIntoStep + elapsedSeconds };
  while (current.secondsIntoStep >= secondsOfCurrentStep(current)) {
    current = startNextStep(current, current.secondsIntoStep - secondsOfCurrentStep(current), focus);
  }
  return current;
}

/** A seat's day starts again once it is full, so the count shown runs 1, 2, 3, 1, 2, 3. */
export function sentTodayBy(simulation: Simulation, seatIndex: number): number {
  const sent = simulation.sentBySeat[seatIndex];
  return sent === 0 ? 0 : ((sent - 1) % SEAT_DAILY_LIMIT) + 1;
}

export type Frame = {
  exchange: Exchange;
  token: { place: Place; isShown: boolean; text: string; carries: "action" | "event" };
  /** The way in (or out) that is in use right now. */
  connectorInUse: ConnectorId | null;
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

/** Everything the picture shows at this moment. */
export function readFrame(simulation: Simulation): Frame {
  const exchange = EXCHANGES[simulation.exchangeIndex];
  const stepName = stepsOf(exchange)[simulation.stepIndex];
  const step = STEPS[stepName];
  const carries = stepName.startsWith("event") ? "event" : "action";
  return {
    exchange,
    token: { place: step.place, isShown: step.isShown, text: carries === "event" ? (exchange.event ?? "") : exchange.action, carries },
    connectorInUse: connectorInUse(exchange, stepName),
    isOperatorSending: exchange.askedBy === "operator" && carries === "action" && stepName !== "otherPersonDecides",
    hasNewReplyInInbox: exchange.event === "Replied" && STEPS_AFTER_EVENT_REACHED_HUB.includes(stepName),
    sentTodayBySeat: SEATS.map((_, seatIndex) => sentTodayBy(simulation, seatIndex)),
  };
}
