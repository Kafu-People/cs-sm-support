const client = require("./client");
const { pickAgent } = require("./agents");
const { buildTags, title } = require("./tagging");
const handoff = require("./handoff");
const inbox = require("./inbox");

// Ingest an inquiry end-to-end:
//   contact (dedup) -> conversation -> tag -> route (AI bot vs human handoff)
//   -> trigger AI first follow-up OR transfer to a human lawyer.
async function ingestInquiry(inquiry) {
  const contact = await client.findOrCreateContact({
    full_name: inquiry.name, phone: inquiry.phone,
    email: inquiry.email, region: inquiry.region,
  });
  const convo = await client.openConversation(contact.id, inquiry.source || "web", inquiry.message);

  const tags = buildTags(inquiry);
  const decision = handoff.evaluate(inquiry);

  let agent, handledBy, priority;
  if (decision.handoff) {
    // Challenge 6: stop the bot, assign a human lawyer, flag the reason.
    const skill = (inquiry.serviceType || "general").toLowerCase();
    agent = pickAgent(skill);
    tags.push("Human Handoff", `Reason: ${title(decision.reason)}`);
    await client.assign(convo.id, agent);
    await client.addTags(convo.id, tags);
    await client.sendBotMessage(
      convo.id,
      `This looks like a ${decision.reason} matter, so I'm connecting you with a specialist lawyer now. They'll follow up shortly.`
    );
    handledBy = "human";
    priority = "high";
  } else {
    // Challenge 3: AI bot handles it and sends the first follow-up automatically.
    agent = "ai-bot";
    await client.assign(convo.id, agent);
    await client.addTags(convo.id, tags);
    await client.sendBotMessage(convo.id, firstFollowUp(inquiry));
    handledBy = "ai";
    priority = "normal";
  }

  inbox.record({
    conversationId: convo.id, contactId: contact.id,
    contact: { name: inquiry.name, phone: inquiry.phone },
    channel: inquiry.source || "web",
    agent, tags, priority, handledBy, handoffReason: decision.reason,
  });

  return {
    contactId: contact.id, conversationId: convo.id,
    agent, handledBy, handoff: decision.handoff, reason: decision.reason, tags,
  };
}

function firstFollowUp(inquiry) {
  const name = inquiry.name ? inquiry.name.split(" ")[0] : "there";
  const topic = inquiry.serviceType ? inquiry.serviceType.toLowerCase() : "your enquiry";
  return `Hi ${name}, thanks for reaching out about ${topic}. I'm the SalesSmartly assistant — ` +
    `to point you to the right team, could you tell me a little more about your situation?`;
}

module.exports = { ingestInquiry, firstFollowUp };
