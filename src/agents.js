// Skill-based round-robin agent routing.
const AGENTS = [
  { id: "ag_anna", skills: ["family", "general"] },
  { id: "ag_ben", skills: ["immigration", "general"] },
  { id: "ag_cara", skills: ["property", "employment", "general"] },
];

const cursor = {};

function pickAgent(skill = "general") {
  const pool = AGENTS.filter((a) => a.skills.includes(skill));
  const list = pool.length ? pool : AGENTS;
  const i = (cursor[skill] = (cursor[skill] || 0) % list.length);
  cursor[skill] = (i + 1) % list.length;
  return list[i].id;
}

module.exports = { pickAgent, AGENTS };
