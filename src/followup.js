// Time-based follow-up cadence for conversations with no reply.
const CADENCE = [
  { afterHours: 1, template: "first_touch" },
  { afterHours: 24, template: "day_one_nudge" },
  { afterHours: 72, template: "final_check" },
];

function dueSteps(openedAt, repliedAt, now = Date.now()) {
  if (repliedAt) return [];
  const hours = (now - openedAt) / 36e5;
  return CADENCE.filter((s) => hours >= s.afterHours);
}

module.exports = { CADENCE, dueSteps };
