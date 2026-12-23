# Flight compare kit

This extension provides the `flight-compare` skill and the `flight_trip`, `flight_lastminute`, and `flight_kiwi` remote MCP servers. For flight comparisons, load the skill and its `references/providers.md` when supported; the complete source lives under `skills/flight-compare/` in this extension.

Use only connected flight-search and quote-reading tools. Do not create carts, book, pay, submit feedback, write calendars or install travel CLIs. Do not claim a source was searched until its call succeeds. Keep passenger counts, currency, round-trip totals, luggage and time-zone-aware destination stay comparable.

Google Flights is an optional web supplement only if the current client can read its specific-date results. Do not invent fares, use generic starting prices as exact quotes, or bypass authentication and verification.
