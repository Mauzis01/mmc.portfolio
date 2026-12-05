// A newsletter issue from first draft to a healed subscriber list, as plain data: time in, picture out.
// Nothing here touches the page, the clock or randomness, so the same moment always gives the same picture.

export type Phase = "write" | "preview" | "schedule" | "send" | "engagement" | "suppression" | "optIn";

export const PHASES: { id: Phase; seconds: number }[] = [
  { id: "write", seconds: 2.2 },
  { id: "preview", seconds: 2.4 },
  { id: "schedule", seconds: 1.4 },
  { id: "send", seconds: 2.6 },
  { id: "engagement", seconds: 3 },
  { id: "suppression", seconds: 2 },
  { id: "optIn", seconds: 2.6 },
];

export const SUBSCRIBER_COUNT = 18;
export const CODE_LINE_COUNT = 3;
/** Two people leave the list each issue (one bounce, one unsubscribe) and two new ones confirm their way in. */
export const NEWCOMER_COUNT = 2;
export const MAIL_FLIGHT_SECONDS = 1;

const FOCUS_REST_SECONDS = 0.8;
const SECONDS_BETWEEN_TYPED_LINES = 0.7;
// Copies leave the sender one after another, so a stream of mail is in the air at once instead of one burst.
const SECONDS_BETWEEN_MAILS = 0.05;
const SIGN_UPS_START_BEFORE_OPT_IN_SECONDS = 0.5;
const PHONE_PREVIEW = { fromSeconds: 0.4, toSeconds: 2 };
const ISSUE_REACHES_SCHEDULE_SECONDS = 0.6;
const MAILS_LEAVE_SECONDS = 0.4;
const CLICK_FOLLOWS_OPEN_SECONDS = 0.5;
const BOUNCE_IS_SUPPRESSED_SECONDS = 0.2;
const UNSUBSCRIBE_IS_SUPPRESSED_SECONDS = 0.7;
const SECONDS_BETWEEN_SIGN_UPS = 0.35;
const CONFIRMATION_LEAVES_SECONDS = 0.2;
// The confirmation email flies like any other mail; the person is confirmed when it lands.
const CONFIRMED_SECONDS = CONFIRMATION_LEAVES_SECONDS + MAIL_FLIGHT_SECONDS;
const JOINS_LIST_SECONDS = CONFIRMED_SECONDS + 0.4;
const LAST_MAIL_LANDS_SECONDS = MAILS_LEAVE_SECONDS + (SUBSCRIBER_COUNT - 1) * SECONDS_BETWEEN_MAILS + MAIL_FLIGHT_SECONDS;

const PHASE_STARTS = Object.fromEntries(
  PHASES.map((phase, index) => [phase.id, PHASES.slice(0, index).reduce((total, earlier) => total + earlier.seconds, 0)]),
) as Record<Phase, number>;
const PHASE_SECONDS = Object.fromEntries(PHASES.map((phase) => [phase.id, phase.seconds])) as Record<Phase, number>;
export const ISSUE_SECONDS = PHASES.reduce((total, phase) => total + phase.seconds, 0);

export type Totals = { delivered: number; opens: number; clicks: number };

export type Simulation = { issueNumber: number; secondsIntoIssue: number; secondsRested: number; totalsBeforeIssue: Totals };

export type IssueStatus = "Draft" | "Scheduled" | "Sending" | "Sent";
export type SubscriberStatus = "subscribed" | "delivered" | "opened" | "clicked" | "bounced" | "unsubscribed";
export type Flight = "waiting" | "flying" | "landed";

export type SubscriberView = { status: SubscriberStatus; isSuppressed: boolean; suppressionSlot: number; mailFlight: Flight };
export type NewcomerView = {
  stage: "away" | "signedUp" | "confirmed" | "joined";
  confirmationFlight: Flight;
  /** The place on the list this person takes over. */
  takesPlaceOf: number;
};

export type Frame = {
  phase: Phase;
  issueNumber: number;
  issueStatus: IssueStatus;
  typedLines: number;
  device: "desktop" | "phone";
  issueIs: "inEditor" | "scheduled" | "atSender" | "sent";
  subscribers: SubscriberView[];
  newcomers: NewcomerView[];
  counters: Totals & { subscribers: number };
};

type Reaction = "ignores" | "opens" | "clicks" | "bounces" | "unsubscribes";

// A repeatable stand-in for chance: the same issue and subscriber always get the same number between 0 and 1.
function chanceFor(issueNumber: number, subscriberIndex: number, draw: number): number {
  const mixed = Math.sin(issueNumber * 127.1 + subscriberIndex * 311.7 + draw * 74.7) * 43758.5453;
  return mixed - Math.floor(mixed);
}

/** Who leaves the list this issue: first the address that bounces, then the person who unsubscribes. */
export function leaversOf(issueNumber: number): [number, number] {
  const bouncing = (issueNumber * 5 + 3) % SUBSCRIBER_COUNT;
  const unsubscribing = (issueNumber * 7 + 10) % SUBSCRIBER_COUNT;
  return [bouncing, unsubscribing === bouncing ? (unsubscribing + 1) % SUBSCRIBER_COUNT : unsubscribing];
}

function reactionOf(issueNumber: number, subscriberIndex: number): Reaction {
  const [bouncing, unsubscribing] = leaversOf(issueNumber);
  if (subscriberIndex === bouncing) return "bounces";
  if (subscriberIndex === unsubscribing) return "unsubscribes";
  const chance = chanceFor(issueNumber, subscriberIndex, 1);
  if (chance < 0.25) return "clicks";
  if (chance < 0.65) return "opens";
  return "ignores";
}

function subscriberAt(issueNumber: number, subscriberIndex: number, seconds: number): SubscriberView {
  const reaction = reactionOf(issueNumber, subscriberIndex);
  const suppressionSlot = leaversOf(issueNumber).indexOf(subscriberIndex);
  const leavesAt = PHASE_STARTS.send + MAILS_LEAVE_SECONDS + subscriberIndex * SECONDS_BETWEEN_MAILS;
  const landsAt = leavesAt + MAIL_FLIGHT_SECONDS;
  const opensAt = PHASE_STARTS.engagement + 0.1 + chanceFor(issueNumber, subscriberIndex, 2) * 1.9;
  const mailFlight = flightOf(seconds - leavesAt);
  const still = { isSuppressed: false, suppressionSlot, mailFlight };

  if (seconds < landsAt) return { ...still, status: "subscribed" };
  if (reaction === "bounces") {
    return { status: "bounced", suppressionSlot, mailFlight, isSuppressed: seconds >= PHASE_STARTS.suppression + BOUNCE_IS_SUPPRESSED_SECONDS };
  }
  if (reaction === "ignores" || seconds < opensAt) return { ...still, status: "delivered" };
  if (reaction === "unsubscribes" && seconds >= PHASE_STARTS.suppression) {
    return { status: "unsubscribed", suppressionSlot, mailFlight, isSuppressed: seconds >= PHASE_STARTS.suppression + UNSUBSCRIBE_IS_SUPPRESSED_SECONDS };
  }
  if (reaction === "clicks" && seconds >= opensAt + CLICK_FOLLOWS_OPEN_SECONDS) return { ...still, status: "clicked" };
  return { ...still, status: "opened" };
}

function flightOf(secondsSinceLeaving: number): Flight {
  if (secondsSinceLeaving < 0) return "waiting";
  return secondsSinceLeaving < MAIL_FLIGHT_SECONDS ? "flying" : "landed";
}

function newcomerAt(issueNumber: number, newcomerIndex: number, seconds: number): NewcomerView {
  const takesPlaceOf = leaversOf(issueNumber)[newcomerIndex];
  const sinceSignUp = seconds - (PHASE_STARTS.optIn - SIGN_UPS_START_BEFORE_OPT_IN_SECONDS) - newcomerIndex * SECONDS_BETWEEN_SIGN_UPS;
  const sinceConfirmationLeft = sinceSignUp - CONFIRMATION_LEAVES_SECONDS;
  const confirmationFlight = flightOf(sinceConfirmationLeft);

  if (sinceSignUp < 0) return { stage: "away", confirmationFlight: "waiting", takesPlaceOf };
  if (sinceSignUp < CONFIRMED_SECONDS) return { stage: "signedUp", confirmationFlight, takesPlaceOf };
  if (sinceSignUp < JOINS_LIST_SECONDS) return { stage: "confirmed", confirmationFlight, takesPlaceOf };
  return { stage: "joined", confirmationFlight, takesPlaceOf };
}

function phaseAt(seconds: number): Phase {
  const current = PHASES.findLast((phase) => seconds >= PHASE_STARTS[phase.id]);
  return current ? current.id : "write";
}

function typedLinesAt(seconds: number): number {
  const linesStarted = Math.floor((seconds - PHASE_STARTS.write) / SECONDS_BETWEEN_TYPED_LINES) + 1;
  return Math.min(CODE_LINE_COUNT, Math.max(0, linesStarted));
}

function issueStatusAt(seconds: number): IssueStatus {
  if (seconds < PHASE_STARTS.schedule + ISSUE_REACHES_SCHEDULE_SECONDS) return "Draft";
  if (seconds < PHASE_STARTS.send) return "Scheduled";
  if (seconds < PHASE_STARTS.send + LAST_MAIL_LANDS_SECONDS) return "Sending";
  return "Sent";
}

function issueIsAt(seconds: number): Frame["issueIs"] {
  if (seconds < PHASE_STARTS.schedule) return "inEditor";
  if (seconds < PHASE_STARTS.send) return "scheduled";
  if (seconds < PHASE_STARTS.send + MAILS_LEAVE_SECONDS) return "atSender";
  return "sent";
}

const OPENED_STATUSES: SubscriberStatus[] = ["opened", "clicked", "unsubscribed"];

/** Everything the picture shows at this moment. */
export function readFrame(simulation: Simulation): Frame {
  const { issueNumber, secondsIntoIssue: seconds, totalsBeforeIssue } = simulation;
  const subscribers = Array.from({ length: SUBSCRIBER_COUNT }, (_, index) => subscriberAt(issueNumber, index, seconds));
  const newcomers = Array.from({ length: NEWCOMER_COUNT }, (_, index) => newcomerAt(issueNumber, index, seconds));
  const count = (isCounted: (subscriber: SubscriberView) => boolean) => subscribers.filter(isCounted).length;
  const phonePreviewSeconds = seconds - PHASE_STARTS.preview;

  return {
    phase: phaseAt(seconds),
    issueNumber,
    issueStatus: issueStatusAt(seconds),
    typedLines: typedLinesAt(seconds),
    device: phonePreviewSeconds >= PHONE_PREVIEW.fromSeconds && phonePreviewSeconds < PHONE_PREVIEW.toSeconds ? "phone" : "desktop",
    issueIs: issueIsAt(seconds),
    subscribers,
    newcomers,
    counters: {
      subscribers: count((subscriber) => !subscriber.isSuppressed) + newcomers.filter((newcomer) => newcomer.stage === "joined").length,
      delivered: totalsBeforeIssue.delivered + count((subscriber) => subscriber.status !== "subscribed" && subscriber.status !== "bounced"),
      opens: totalsBeforeIssue.opens + count((subscriber) => OPENED_STATUSES.includes(subscriber.status)),
      clicks: totalsBeforeIssue.clicks + count((subscriber) => subscriber.status === "clicked"),
    },
  };
}

export function createSimulation(): Simulation {
  return { issueNumber: 1, secondsIntoIssue: 0, secondsRested: 0, totalsBeforeIssue: { delivered: 0, opens: 0, clicks: 0 } };
}

/** The same simulation at a chosen moment of its current issue. */
export function atPhase(simulation: Simulation, phase: Phase, secondsIntoPhase = 0): Simulation {
  return { ...simulation, secondsIntoIssue: PHASE_STARTS[phase] + secondsIntoPhase, secondsRested: 0 };
}

function startNextIssue(simulation: Simulation, secondsIntoIssue: number): Simulation {
  const { delivered, opens, clicks } = readFrame(simulation).counters;
  return { issueNumber: simulation.issueNumber + 1, secondsIntoIssue, secondsRested: 0, totalsBeforeIssue: { delivered, opens, clicks } };
}

// Plays the focused phase, rests on its last moment, then plays it again in a fresh issue.
function advanceWithinPhase(simulation: Simulation, elapsedSeconds: number, focus: Phase): Simulation {
  const focusStartsAt = PHASE_STARTS[focus];
  const lastMoment = focusStartsAt + PHASE_SECONDS[focus] - 0.001;
  if (simulation.secondsIntoIssue < focusStartsAt) return { ...simulation, secondsIntoIssue: focusStartsAt, secondsRested: 0 };
  if (simulation.secondsIntoIssue > lastMoment) return startNextIssue(simulation, focusStartsAt);
  if (simulation.secondsIntoIssue < lastMoment) {
    return { ...simulation, secondsIntoIssue: Math.min(simulation.secondsIntoIssue + elapsedSeconds, lastMoment) };
  }
  if (simulation.secondsRested < FOCUS_REST_SECONDS) return { ...simulation, secondsRested: simulation.secondsRested + elapsedSeconds };
  return startNextIssue(simulation, focusStartsAt);
}

/** Moves the story on. Without a focus the issue plays start to finish and the next one begins. */
export function advanceSimulation(simulation: Simulation, elapsedSeconds: number, focus?: Phase): Simulation {
  if (focus) return advanceWithinPhase(simulation, elapsedSeconds, focus);
  const seconds = simulation.secondsIntoIssue + elapsedSeconds;
  if (seconds < ISSUE_SECONDS) return { ...simulation, secondsIntoIssue: seconds, secondsRested: 0 };
  return startNextIssue(simulation, seconds - ISSUE_SECONDS);
}
