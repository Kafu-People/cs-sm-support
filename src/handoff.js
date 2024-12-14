// Challenge 6: human handoff rules. The AI bot screens routine enquiries but
// must stop and transfer to a human when money, contracts, urgency or complex
// legal matters are involved.
const HUMAN_QUEUE = "human-lawyers";

const RULES = [
  { reason: "payment", rx: /payment|invoice|\bpay\b|deposit|refund|\bfee\b|billing/i },
  { reason: "contract", rx: /contract|sign(ing)?|agreement|retainer|terms/i },
  { reason: "urgent", rx: /urgent|asap|today|emergency|deadline|court date|hearing/i },
  { reason: "complex", rx: /lawsuit|litigation|appeal|dispute|custody|criminal/i },
];

function evaluate(inquiry) {
  const text = `${inquiry.message || ""} ${inquiry.serviceType || ""}`;
  const hit = RULES.find((r) => r.rx.test(text));
  return { handoff: Boolean(hit), reason: hit ? hit.reason : null, queue: HUMAN_QUEUE };
}

module.exports = { evaluate, HUMAN_QUEUE, RULES };
