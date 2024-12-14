// In-memory conversation log backing the agent inbox UI.
const { isBreached } = require("./sla");

const items = [];

function record(entry) {
  // The AI bot replies instantly, so that counts as the first response and the
  // SLA clock is already satisfied. Human-handoff cases wait for an agent.
  const firstResponseAt = entry.handledBy === "ai" ? Date.now() : null;
  items.unshift({ ...entry, openedAt: Date.now(), firstResponseAt });
  return items[0];
}

function respond(conversationId) {
  const it = items.find((i) => i.conversationId === conversationId);
  if (it && !it.firstResponseAt) it.firstResponseAt = Date.now();
  return it;
}

function all() {
  return items.map((i) => ({
    ...i,
    breached: isBreached(i.openedAt, i.firstResponseAt, i.priority),
  }));
}

module.exports = { record, respond, all, items };
