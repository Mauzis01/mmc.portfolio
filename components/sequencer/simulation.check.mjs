// Self-check for the campaign model. Run: node components/sequencer/simulation.check.mjs
import assert from "node:assert/strict";
import { CHANNELS, QUEUE_SLOTS, advanceSimulation, channelOf, createSimulation } from "./simulation.ts";

// Seeded so a failure can be replayed.
function createSeededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const random = createSeededRandom(7);
let simulation = createSimulation();
for (let frame = 0; frame < 60_000; frame += 1) {
  // Uneven frames, including long ones, like a real browser.
  simulation = advanceSimulation(simulation, 0.01 + random() * 0.09, random);
  for (const channel of CHANNELS) {
    assert.ok(simulation.sentTodayByChannel[channel.id] <= channel.dailyLimit, `${channel.id} went over its daily limit`);
    const seated = simulation.people.filter((person) => person.stage === "seated" && channelOf(person) === channel.id);
    assert.ok(seated.length <= 1, `${channel.id} is reaching two people at once`);
    assert.ok(simulation.signals.filter((signal) => signal.channelId === channel.id).length <= 1);
  }
  const inSequence = simulation.people.filter((person) => !["audience", "qualified", "meeting", "deal", "stopped", "unanswered"].includes(person.stage));
  assert.ok(inSequence.length <= QUEUE_SLOTS, "more people in the sequence than queue slots");
  assert.equal(new Set(inSequence.map((person) => person.queueSlot)).size, inSequence.length, "two people share a queue slot");
}
const { sent, replies, positive, meetings } = simulation.totals;
assert.ok(sent > replies && replies > positive && positive >= meetings && meetings > 0, "the funnel should narrow");
console.log("simulation ok", simulation.totals, "days", simulation.dayIndex);
