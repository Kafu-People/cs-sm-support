// Simple SLA breach detection: first response within target minutes.
const TARGET_MIN = { high: 15, normal: 60 };

function isBreached(openedAt, firstResponseAt, priority = "normal", now = Date.now()) {
  const target = (TARGET_MIN[priority] || 60) * 60000;
  const end = firstResponseAt || now;
  return end - openedAt > target;
}

module.exports = { isBreached, TARGET_MIN };
