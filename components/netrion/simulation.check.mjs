// Self-check for the Netrion model. Run: node components/netrion/simulation.check.mjs
import assert from "node:assert/strict";
import { EXCHANGES, SEATS, SEAT_DAILY_LIMIT, advanceSimulation, createSimulation, readFrame } from "./simulation.ts";

function play(focus, frames) {
  let simulation = createSimulation();
  const seen = { askers: new Set(), connectors: new Set(), texts: new Set(), inboxReplies: 0 };
  for (let frame = 0; frame < frames; frame += 1) {
    // Uneven frames, including one long enough to skip several steps.
    simulation = advanceSimulation(simulation, frame % 50 === 0 ? 1.7 : 0.02 + (frame % 7) * 0.01, focus);
    const current = readFrame(simulation);
    seen.askers.add(current.exchange.askedBy);
    if (current.connectorInUse) seen.connectors.add(current.connectorInUse);
    if (current.token.isShown) seen.texts.add(current.token.text);
    if (current.hasNewReplyInInbox) seen.inboxReplies += 1;
    assert.ok(current.token.text.length > 0, "the token always says what it carries");
    assert.ok(current.sentTodayBySeat.every((sent) => sent >= 0 && sent <= SEAT_DAILY_LIMIT), "a seat went over its daily limit");
    if (current.exchange.askedBy === "operator") assert.equal(current.connectorInUse, null, "an operator needs no way in");
    if (current.isOperatorSending) assert.equal(SEATS[current.exchange.seatIndex].product, "Sales Nav");
  }
  return { simulation, seen };
}

const whole = play(undefined, 20_000);
assert.deepEqual([...whole.seen.askers].sort(), ["agent", "crm", "operator", "sequencer"]);
assert.deepEqual([...whole.seen.connectors].sort(), ["apiKeys", "mcp", "oauth", "webhooks"]);
assert.deepEqual([...whole.seen.texts].sort(), ["Accepted", "Connect", "InMail", "Like", "Message", "Replied"]);
assert.ok(whole.seen.inboxReplies > 0 && whole.simulation.sentBySeat.every((sent) => sent > SEAT_DAILY_LIMIT));
assert.ok(EXCHANGES.every((exchange) => exchange.askedBy === "operator" || exchange.comesInVia), "every system has a way in");

// A focus narrows which exchanges play once the one under way has finished.
const inbox = play("inbox", 5_000);
assert.ok(!inbox.seen.askers.has("crm") && !inbox.seen.askers.has("agent"));
assert.ok(!play("integrations", 5_000).seen.texts.has("InMail"));
assert.ok(!play("events", 5_000).seen.texts.has("Like"));
console.log("netrion simulation ok", whole.simulation.sentBySeat);
