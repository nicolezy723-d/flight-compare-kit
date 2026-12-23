# Flight compare kit

This repository contains a portable skill and remote MCP connection templates, not an aggregator server.

For a flight-comparison request, load `skills/flight-compare/SKILL.md` and its provider reference as needed. Only use MCP tools actually connected in the current client. A skill or configuration file alone is not evidence of a successful search.

Search and quote reading only: do not invoke carts, reservations, checkout, payments, feedback submission, calendar writes or monitoring. Do not send personal documents, contact details or credentials to travel services. Report unverified fares and failed providers honestly.

For repository maintenance, run `npm run validate`. Generated client configurations come from `config/servers.json`; `configs:write` edits this repository's owned templates only and must never be used as an installer for a user's existing client configuration.

Google Flights is optional readable web content, not an included MCP server. Do not bypass login, verification, consent or permissions.
