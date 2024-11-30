const axios = require("axios");
const mock = require("./mockApi");

// Use the in-memory mock unless a real SalesSmartly key is configured.
const USE_MOCK = !process.env.SALESSMARTLY_KEY || process.env.SALESSMARTLY_KEY === "demo";

const http = axios.create({
  baseURL: process.env.SALESSMARTLY_URL,
  headers: { Authorization: `Bearer ${process.env.SALESSMARTLY_KEY}` },
  timeout: 8000,
});

async function findOrCreateContact(c) {
  if (USE_MOCK) {
    const found = mock.searchContact({ phone: c.phone, email: c.email });
    if (found.results.length) return found.results[0];
    return mock.createContact(c);
  }
  const { data } = await http.get("/contacts/search", { params: { phone: c.phone } });
  if (data.results?.length) return data.results[0];
  const created = await http.post("/contacts", { properties: c });
  return created.data;
}

async function openConversation(contactId, channel, message) {
  if (USE_MOCK) {
    return mock.createConversation({ contact_id: contactId, channel, last_message: message, status: "open" });
  }
  const { data } = await http.post("/conversations", {
    contact_id: contactId, channel, last_message: message, status: "open",
  });
  return data;
}

async function assign(conversationId, agentId) {
  if (USE_MOCK) return mock.assign(conversationId, agentId);
  await http.patch(`/conversations/${conversationId}`, { assignee_id: agentId });
}

async function addTags(conversationId, tags) {
  if (USE_MOCK) return mock.addTags(conversationId, tags);
  await http.post(`/conversations/${conversationId}/tags`, { tags });
}

// Challenge 3: trigger the SalesSmartly AI bot to post a first follow-up message.
async function sendBotMessage(conversationId, text) {
  if (USE_MOCK) return mock.addMessage(conversationId, "bot", text);
  await http.post(`/conversations/${conversationId}/messages`, { author: "bot", text, trigger_bot: true });
}

module.exports = {
  http, USE_MOCK, _mock: mock,
  findOrCreateContact, openConversation, assign, addTags, sendBotMessage,
};
