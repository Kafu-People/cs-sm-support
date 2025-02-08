const { test } = require("node:test");
const assert = require("node:assert");
const { pickAgent } = require("../src/agents");
const { buildTags } = require("../src/tagging");
const handoff = require("../src/handoff");

test("skill-based routing returns a matching agent", () => {
  const id = pickAgent("immigration");
  assert.equal(id, "ag_ben");
});

test("auto-tagging produces human-readable tags", () => {
  const tags = buildTags({
    source: "web", region: "Toronto",
    serviceType: "Business immigration", message: "we need to sign a contract",
  });
  assert.ok(tags.includes("Canada"));        // region -> country
  assert.ok(tags.includes("Business"));       // business keyword
  assert.ok(tags.includes("High Intent"));    // intent signal
});

test("handoff triggers on contract/payment/urgent matters", () => {
  assert.equal(handoff.evaluate({ message: "I need to sign the contract" }).handoff, true);
  assert.equal(handoff.evaluate({ message: "just a general question" }).handoff, false);
});
