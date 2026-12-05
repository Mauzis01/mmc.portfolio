// Self-check for the newsletter model. Run: node components/newsletter/simulation.check.mjs
import assert from "node:assert/strict";
import { ISSUE_SECONDS, NEWCOMER_COUNT, PHASES, SUBSCRIBER_COUNT, advanceSimulation, atPhase, createSimulation, leaversOf, readFrame } from "./simulation.ts";

function checkFrame(frame, previous) {
  const { subscribers, delivered, opens, clicks } = frame.counters;
  assert.ok(subscribers <= SUBSCRIBER_COUNT && subscribers >= SUBSCRIBER_COUNT - NEWCOMER_COUNT, "the list only ever loses the two leavers");
  assert.ok(delivered >= opens && opens >= clicks, "the funnel should narrow");
  assert.ok(delivered >= previous.counters.delivered && opens >= previous.counters.opens && clicks >= previous.counters.clicks, "totals never go down");
  for (const subscriber of frame.subscribers) {
    if (subscriber.isSuppressed) assert.ok(["bounced", "unsubscribed"].includes(subscriber.status), "only bounces and unsubscribes are suppressed");
  }
  assert.ok(frame.subscribers.filter((subscriber) => subscriber.isSuppressed).length <= NEWCOMER_COUNT);
}

// The whole story, issue after issue, with uneven frames.
let simulation = createSimulation();
let previous = readFrame(simulation);
const phasesSeen = new Set();
for (let frame = 0; frame < 40_000; frame += 1) {
  simulation = advanceSimulation(simulation, 0.01 + (frame % 9) * 0.01);
  const current = readFrame(simulation);
  checkFrame(current, previous);
  phasesSeen.add(current.phase);
  previous = current;
}
assert.equal(phasesSeen.size, PHASES.length, "every phase plays");
assert.ok(simulation.issueNumber > 100 && previous.counters.clicks > 0);

for (let issueNumber = 1; issueNumber < 500; issueNumber += 1) {
  const [bouncing, unsubscribing] = leaversOf(issueNumber);
  assert.notEqual(bouncing, unsubscribing, "one person cannot both bounce and unsubscribe");
}

// By the end of an issue the list is whole again: every leaver's place is taken by a confirmed newcomer.
const lastFrame = readFrame({ ...createSimulation(), secondsIntoIssue: ISSUE_SECONDS - 0.01 });
assert.equal(lastFrame.counters.subscribers, SUBSCRIBER_COUNT);
assert.ok(lastFrame.newcomers.every((newcomer) => newcomer.stage === "joined" && lastFrame.subscribers[newcomer.takesPlaceOf].isSuppressed));

// A focused phase keeps replaying that phase and nothing after it.
for (const phase of PHASES) {
  let focused = atPhase(createSimulation(), "send");
  previous = readFrame(focused);
  for (let frame = 0; frame < 3_000; frame += 1) {
    focused = advanceSimulation(focused, 0.033, phase.id);
    const current = readFrame(focused);
    assert.equal(current.phase, phase.id, `focus on ${phase.id} wandered into ${current.phase}`);
    if (frame > 0) checkFrame(current, previous);
    previous = current;
  }
  assert.ok(focused.issueNumber > 5, `${phase.id} should replay`);
}
// A stream of mail: many copies in the air at once, but not all of them at the same instant.
let mostInTheAir = 0;
const delivered = new Set();
for (let step = 0; step < 300; step += 1) {
  const frame = readFrame(atPhase(createSimulation(), "send", step * 0.01));
  mostInTheAir = Math.max(mostInTheAir, frame.subscribers.filter((subscriber) => subscriber.mailFlight === "flying").length);
  delivered.add(frame.counters.delivered);
}
const inTheAirAt = (seconds) => readFrame(atPhase(createSimulation(), "send", seconds)).subscribers.filter((subscriber) => subscriber.mailFlight === "flying").length;
assert.ok(mostInTheAir >= 10, `many copies should be in the air at once (saw ${mostInTheAir})`);
assert.ok(inTheAirAt(0.6) < mostInTheAir, "copies leave one after another, not in one burst");
assert.ok(delivered.size > 8, "the delivered counter should tick up a few at a time");

console.log("newsletter simulation ok", readFrame(simulation).counters, "issues", simulation.issueNumber);
