// Challenge 2: auto-tagging. Turn raw answers into human-readable SalesSmartly
// tags like "Canada", "Business", "High Intent" so each lead is categorised.

function title(s) {
  return String(s || "").trim().replace(/\b\w/g, (c) => c.toUpperCase());
}

// Map a free-text region/city to a country tag.
const COUNTRY = [
  [/canada|toronto|vancouver|montreal|ontario|quebec|\bca\b/i, "Canada"],
  [/united states|\busa?\b|new york|california|texas|florida/i, "United States"],
  [/united kingdom|\buk\b|london|england|scotland/i, "United Kingdom"],
  [/australia|sydney|melbourne/i, "Australia"],
  [/uae|dubai|emirates/i, "UAE"],
  [/china|shenzhen|beijing|shanghai|hong kong/i, "China"],
];

function regionTag(region) {
  for (const [rx, label] of COUNTRY) if (rx.test(region)) return label;
  return title(region);
}

function isBusiness(text) {
  return /business|company|corporate|commercial|startup|llc|inc\b|incorporat|b2b|enterprise/i.test(text);
}

// High / Medium / Low intent based on the language and completeness of the lead.
function intentTag(inquiry) {
  const text = `${inquiry.message || ""} ${inquiry.serviceType || ""}`;
  if (/urgent|asap|today|now|pay|payment|contract|sign|hire|retain|deadline|court/i.test(text)) {
    return "High Intent";
  }
  if (inquiry.phone && inquiry.serviceType) return "Medium Intent";
  return "Low Intent";
}

function buildTags(inquiry) {
  const text = `${inquiry.serviceType || ""} ${inquiry.message || ""}`;
  const tags = [`Source: ${title(inquiry.source || "Web")}`];
  if (inquiry.region) tags.push(regionTag(inquiry.region));
  if (inquiry.serviceType) tags.push(`Service: ${title(inquiry.serviceType)}`);
  if (isBusiness(text)) tags.push("Business");
  tags.push(intentTag(inquiry));
  return Array.from(new Set(tags));
}

module.exports = { buildTags, regionTag, intentTag, isBusiness, title };
