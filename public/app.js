// Agent inbox: ingest inquiries, list conversations, open a thread, reply.
let current = null;

async function load() {
  const items = await (await fetch("/api/conversations")).json();
  document.getElementById("count").textContent = `(${items.length})`;
  const rows = document.getElementById("rows");
  if (!items.length) {
    rows.innerHTML = '<tr><td colspan="5" class="muted">No conversations yet.</td></tr>';
    return;
  }
  rows.innerHTML = items.map((c) => `
    <tr data-id="${esc(c.conversationId)}" class="clickable">
      <td><b>${esc(c.contact?.name || c.contactId)}</b></td>
      <td>${esc(c.channel || "web")}</td>
      <td>${handledBadge(c)}</td>
      <td>${(c.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</td>
      <td>${slaBadge(c)}</td>
    </tr>`).join("");
  rows.querySelectorAll("tr[data-id]").forEach((tr) =>
    tr.addEventListener("click", () => open(tr.dataset.id)));
}

function handledBadge(c) {
  if (c.handledBy === "human") {
    return `<span class="badge high">human: ${esc(c.handoffReason || "handoff")}</span>`;
  }
  return `<span class="badge open">AI bot</span>`;
}

function slaBadge(c) {
  if (c.breached) return '<span class="badge closed">SLA breached</span>';
  if (c.firstResponseAt) return '<span class="badge open">answered</span>';
  return '<span class="badge high">waiting</span>';
}

async function open(id) {
  current = id;
  const c = await (await fetch(`/api/conversations/${encodeURIComponent(id)}`)).json();
  document.getElementById("head").innerHTML =
    `<b>${esc(c.contact?.name || id)}</b> <span class="muted">${esc(c.channel)}</span> ${handledBadge(c)}`;
  document.getElementById("messages").innerHTML = (c.messages || []).map((m) =>
    `<div class="bubble ${m.from}">${esc(m.text)}</div>`).join("");
  document.getElementById("reply").hidden = false;
}

document.getElementById("inq").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  await fetch("/inquiry", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  e.target.reset();
  await load();
});

document.getElementById("reply").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = new FormData(e.target).get("text");
  await fetch(`/api/conversations/${encodeURIComponent(current)}/respond`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }),
  });
  e.target.reset();
  await open(current);
  await load();
});

function esc(s) { return String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }

load();
setInterval(load, 4000);
