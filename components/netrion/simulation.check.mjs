// Self-check for the Netrion model. Run: node components/netrion/simulation.check.mjs
import assert from "node:assert/strict";
import { EXCHANGES, RUNNER_COUNT, SEATS, SEAT_DAILY_LIMIT, advanceSimulation, createSimulation, readFrame } from "./simulation.ts";

function play(focus, frames) {
  let simulation = createSimulation();
  const seen = { askers: new Set(), connectors: new Set(), texts: new Set(), inboxReplies: 0, mostTokensShown: 0, framesWithNothingMoving: 0 };
  for (let frame = 0; frame < frames; frame += 1) {
    // Uneven frames, including one long enough to skip several steps.
    simulation = advanceSimulation(simulation, frame % 50 === 0 ? 1.7 : 0.02 + (frame % 7) * 0.01, focus);
    const current = readFrame(simulation);
    assert.equal(current.tokens.length, RUNNER_COUNT);
    for (const token of current.tokens) {
      seen.askers.add(token.exchange.askedBy);
      if (token.isShown) seen.texts.add(token.text);
      assert.ok(token.text.length > 0, "the token always says what it carries");
    }
    for (const connector of current.connectorsInUse) seen.connectors.add(connector);
    const shown = current.tokens.filter((token) => token.isShown).length;
    seen.mostTokensShown = Math.max(seen.mostTokensShown, shown);
    if (frame > 400 && shown === 0) seen.framesWithNothingMoving += 1;
    if (current.hasNewReplyInInbox) seen.inboxReplies += 1;
    assert.ok(current.sentTodayBySeat.every((sent) => sent >= 0 && sent <= SEAT_DAILY_LIMIT), "a seat went over its daily limit");
    if (current.isOperatorSending) assert.ok(current.tokens.some((token) => token.exchange.askedBy === "operator" && SEATS[token.exchange.seatIndex].product === "Sales Nav"));
  }
  return { simulation, seen };
}

const whole = play(undefined, 20_000);
assert.deepEqual([...whole.seen.askers].sort(), ["agent", "crm", "operator", "sequencer"]);
assert.deepEqual([...whole.seen.connectors].sort(), ["apiKeys", "mcp", "oauth", "webhooks"]);
assert.deepEqual([...whole.seen.texts].sort(), ["Accepted", "Connect", "InMail", "Like", "Message", "Replied"]);
assert.ok(whole.seen.inboxReplies > 0 && whole.simulation.sentBySeat.every((sent) => sent > SEAT_DAILY_LIMIT));
assert.ok(whole.seen.mostTokensShown >= 3, `several actions should be in flight at once (saw ${whole.seen.mostTokensShown})`);
assert.equal(whole.seen.framesWithNothingMoving, 0, "there is always something travelling once it is under way");
assert.ok(EXCHANGES.every((exchange) => exchange.askedBy === "operator" || exchange.comesInVia), "every system has a way in");

// A focus narrows which exchanges play once the one under way has finished.
const inbox = play("inbox", 5_000);
assert.deepEqual([...inbox.seen.askers], ["operator"]);
assert.ok(!play("integrations", 5_000).seen.texts.has("InMail"));
assert.ok(!play("events", 5_000).seen.texts.has("Like"));
console.log("netrion simulation ok", whole.simulation.sentBySeat);
