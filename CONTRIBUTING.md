# Contributing

Use Node.js 20+ and run `npm run validate` before submitting changes. No dependencies or installation scripts are required.

- Update provider definitions in `config/servers.json`, generate owned templates with `npm run configs:write`, then review the complete diff.
- Keep Agent Plugins `mcp.json` and Claude `.mcp.json` intentionally distinct; maintain client-specific formats and version documentation.
- Keep the standard skill and DSH adapter's skill resources synchronized. Do not add host-specific APIs to the portable skill.
- Keep fixtures synthetic and do not commit live fares, private itinerary data, tokens or account configurations.
- Do not add an aggregator server, scraped unofficial endpoint or local travel CLI without a separately reviewed design and privacy disclosure.
- State whether evidence is a document/schema check, offline test, service handshake, or real client end-to-end test. Record client/version/date for integration evidence without personal data.
- Do not treat search-only workflow instructions as a technical read-only allowlist, and never grant financial write tools by default.
- GitHub CI remains offline. Run the optional remote MCP protocol check only when intentionally testing public services; it is not a flight search.

MIT applies to original contributions. Retain required third-party attribution and do not add trademark artwork without redistribution permission.
