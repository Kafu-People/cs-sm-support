// In-memory SalesSmartly simulation. Used automatically when no real
// SALESSMARTLY_KEY is configured, so the whole flow works offline for demos.
let contactSeq = 0;
let convoSeq = 0;
const contacts = [];
const conversations = [];

function searchContact({ phone, email } = {}) {
  const c = contacts.find(
    (x) =>
      (phone && x.properties.phone && x.properties.phone === phone) ||
      (email && x.properties.email && x.properties.email === email)
  );
  return { results: c ? [c] : [] };
}

function createContact(properties) {
  const c = { id: `c_${++contactSeq}`, properties };
  contacts.push(c);
  return c;
}

function getContact(id) {
  return contacts.find((c) => c.id === id) || null;
}

function createConversation({ contact_id, channel, last_message, status }) {
  const convo = {
    id: `conv_${++convoSeq}`,
    contact_id,
    channel: channel || "web",
    status: status || "open",
    assignee_id: null,
    tags: [],
    messages: [],
  };
  if (last_message) convo.messages.push({ from: "contact", text: last_message, at: Date.now() });
  conversations.push(convo);
  return convo;
}

function find(id) {
  return conversations.find((c) => c.id === id) || null;
}

function assign(conversationId, agentId) {
  const c = find(conversationId);
  if (c) c.assignee_id = agentId;
  return c;
}

function addTags(conversationId, tags) {
  const c = find(conversationId);
  if (c) c.tags = Array.from(new Set([...(c.tags || []), ...tags]));
  return c;
}

function addMessage(conversationId, from, text) {
  const c = find(conversationId);
  if (c) c.messages.push({ from, text, at: Date.now() });
  return c;
}

function getConversation(id) {
  return find(id);
}

function listConversations() {
  return conversations;
}

module.exports = {
  searchContact, createContact, getContact,
  createConversation, getConversation, listConversations,
  assign, addTags, addMessage,
};
