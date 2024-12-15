const path = require("path");
const express = require("express");
const { ingestInquiry } = require("./ingest");
const client = require("./client");
const inbox = require("./inbox");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.post("/inquiry", async (req, res) => {
  try {
    const result = await ingestInquiry(req.body);
    res.status(201).json(result);
  } catch (err) {
    console.error("ingest failed", err.message);
    res.status(502).json({ error: "ingest failed", detail: err.message });
  }
});

// Agent inbox API
app.get("/api/conversations", (_req, res) => res.json(inbox.all()));

app.get("/api/conversations/:id", (req, res) => {
  const summary = inbox.all().find((i) => i.conversationId === req.params.id);
  const convo = client._mock.getConversation(req.params.id);
  if (!summary && !convo) return res.status(404).json({ error: "not found" });
  res.json({ ...summary, messages: convo ? convo.messages : [] });
});

app.post("/api/conversations/:id/respond", (req, res) => {
  const text = req.body && req.body.text;
  if (text) client.sendBotMessage(req.params.id, text); // agent reply
  const it = inbox.respond(req.params.id);
  return it ? res.json({ ok: true }) : res.status(404).json({ error: "not found" });
});

app.get("/health", (_req, res) => res.json({ ok: true, mock: client.USE_MOCK }));

const port = process.env.PORT || 3200;
if (require.main === module) {
  app.listen(port, () => console.log(`salessmartly-support on :${port} (mock=${client.USE_MOCK})`));
}
module.exports = app;
