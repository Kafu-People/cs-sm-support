# salessmartly-support

Integration layer that turns **SalesSmartly** into the customer-operations hub:
website / WhatsApp inquiries are ingested as conversations, routed to the right
agent, tagged, and put on an automated follow-up cadence.

## Flow
```
inquiry (web/WhatsApp) -> create/find contact -> open conversation
                       -> assign agent (round-robin by skill)
                       -> tag + SLA timer -> follow-up sequence
```

## Features
- Conversation ingestion from multiple channels
- Agent routing (round-robin, skill-based)
- Auto-tagging by service + region + source
- Follow-up cadence (templated, time-based)
- SLA breach detection

## Run
```bash
npm install
cp .env.example .env
npm start
```
