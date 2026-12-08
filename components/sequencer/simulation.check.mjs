// Self-check for the campaign model. Run: node components/sequencer/simulation.check.mjs
import assert from "node:assert/strict";
import { CHANNELS, PHONE_QUEUE_SLOTS, QUEUE_SLOTS, advanceSimulation, channelOf, createSimulation, journeyOfFeatured } from "./simulation.ts";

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
let mostChannelsBusyAtOnce = 0;
const featuredEndings = { deal: 0, stopped: 0 };
let lastFeaturedStage = "audience";
for (let frame = 0; frame < 60_000; frame += 1) {
  // Uneven frames, including long ones, like a real browser.
  simulation = advanceSimulation(simulation, 0.01 + random() * 0.09, random);
  for (const channel of CHANNELS) {
    assert.ok(simulation.sentTodayByChannel[channel.id] <= channel.dailyLimit, `${channel.id} went over its daily limit`);
    const seated = simulation.people.filter((person) => person.stage === "seated" && channelOf(person) === channel.id);
    assert.ok(seated.length <= 1, `${channel.id} is reaching two people at once`);
    assert.ok(simulation.signals.filter((signal) => signal.channelId === channel.id).length <= 1);
  }
  const busyChannels = new Set(simulation.people.filter((person) => ["toSeat", "seated"].includes(person.stage)).map(channelOf));
  mostChannelsBusyAtOnce = Math.max(mostChannelsBusyAtOnce, busyChannels.size);

  // The featured person's story: silence until the reply step, then the plan stops and later steps are skipped.
  const journey = journeyOfFeatured(simulation);
  if (journey) {
    const featuredPerson = simulation.people[simulation.featured.personIndex];
    assert.ok(featuredPerson.planStep <= simulation.featured.replyStep, "the featured person went past their reply step");
    assert.notEqual(featuredPerson.stage, "unanswered", "the featured story ended without a reply");
    const replied = journey.steps.findIndex((step) => step.state === "positive" || step.state === "negative");
    if (replied >= 0) {
      assert.ok(journey.steps.slice(0, replied).every((step) => step.state === "noReply"));
      assert.ok(journey.steps.slice(replied + 1).every((step) => step.state === "skipped"), "the plan kept going after a reply");
    }
    if (featuredPerson.stage !== lastFeaturedStage && featuredPerson.stage in featuredEndings) featuredEndings[featuredPerson.stage] += 1;
    lastFeaturedStage = featuredPerson.stage;
  }

  const inSequence = simulation.people.filter((person) => !["audience", "qualified", "meeting", "deal", "stopped", "unanswered"].includes(person.stage));
  assert.ok(inSequence.length <= QUEUE_SLOTS, "more people in the sequence than queue slots");
  assert.equal(new Set(inSequence.map((person) => person.queueSlot)).size, inSequence.length, "two people share a queue slot");
}
const { sent, replies, positive, meetings } = simulation.totals;
assert.ok(sent > replies && replies > positive && positive >= meetings && meetings > 0, "the funnel should narrow");
assert.ok(mostChannelsBusyAtOnce >= 4, "several channels should be busy at the same moment");
assert.ok(featuredEndings.deal > featuredEndings.stopped && featuredEndings.stopped > 0, "most featured stories end in a deal, some stop");

// The phone campaign: only a few people in play at once, and the story still gets told.
let phoneSimulation = createSimulation(PHONE_QUEUE_SLOTS);
let phoneStoriesTold = 0;
for (let frame = 0; frame < 60_000; frame += 1) {
  const storyBefore = phoneSimulation.featured?.storyNumber;
  phoneSimulation = advanceSimulation(phoneSimulation, 0.01 + random() * 0.09, random);
  if (phoneSimulation.featured?.storyNumber !== storyBefore) phoneStoriesTold += 1;
  const inPlay = phoneSimulation.people.filter((person) => ["toQueue", "queued", "toSeat", "seated", "backToQueue"].includes(person.stage));
  assert.ok(inPlay.length <= PHONE_QUEUE_SLOTS, "more people in play on the phone than it has queue slots");
  assert.ok(inPlay.every((person) => person.queueSlot < PHONE_QUEUE_SLOTS), "a person stands outside the phone queue");
  for (const channel of CHANNELS) {
    assert.ok(phoneSimulation.sentTodayByChannel[channel.id] <= channel.dailyLimit, `${channel.id} went over its daily limit on the phone`);
  }
}
assert.ok(phoneSimulation.totals.meetings > 0 && phoneStoriesTold > 20, "the phone campaign should still tell stories and book meetings");
console.log("phone ok", phoneSimulation.totals, "stories", phoneStoriesTold);
console.log("simulation ok", simulation.totals, "days", simulation.dayIndex, "busiest", mostChannelsBusyAtOnce, "featured", featuredEndings);
