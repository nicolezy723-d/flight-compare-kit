# Flight compare kit

[中文](README.zh-CN.md) · [Installation](docs/installation.md) · [Compatibility](docs/compatibility.md) · [MIT license](LICENSE)

A portable flight-comparison skill with configuration adapters for the official Trip.com, lastminute.com and Kiwi.com remote MCP services. **No DSH or DS Bot dependency, aggregator server, local travel CLI, credentials, or standalone `compare_flights` tool.** The agent performs comparisons by following the skill and calling connected providers.

## Repository and access

Repository: [nicolezy723-d/flight-compare-kit](https://github.com/nicolezy723-d/flight-compare-kit).

This is a **private repository**. Collaborators need GitHub access to obtain the source. A client's Git installer may require authentication or may not support private repositories; in that case, download the source and use the client's supported local-directory or ZIP installation flow. The public travel MCP endpoints do not grant access to this repository.

```sh
git clone https://github.com/nicolezy723-d/flight-compare-kit.git
cd flight-compare-kit
npm run validate
```

An AI assistant can help install the matching adapter only if it can read files and perform the client's installation operations with your permission. Uploading an archive to an ordinary chat does not automatically add MCP tools. Preserve existing connections and verify actual skill and tool discovery after installation.

## Client entry points

- **Agent Plugins 1.0.0:** root `plugin.json`, `mcp.json`, and `skills/`; used by compatible Hermes and Antigravity clients.
- **Claude-style bundle:** `.claude-plugin/plugin.json`, `.mcp.json`, and `skills/`; also recognized by compatible OpenClaw versions. Claude Code can load the skill and MCP entries together, subject to consent. Claude web/desktop users may still need to connect each listed remote server manually and are subject to account limits.
- **Gemini CLI:** `gemini-extension.json` uses `httpUrl`, with root `skills/` and `GEMINI.md`; availability depends on the client version and account.
- **Cursor:** `.cursor/mcp.json` and a manual/client-native skill installation. Do not assume automatic skill discovery in every version.
- **VS Code Copilot:** native `.mcp.json`; `.vscode/mcp.json` remains as a legacy editor-managed adapter.
- **DSH / DS Bot:** optional `adapters/dsh/`; it is not the root project format. An update may need new DS Bot content consent or an explicit restart.
- **ChatGPT and generic MCP clients:** manually add the URLs or merge `config/generic.mcp.json` only where custom remote MCP is supported. These hosts do not necessarily consume this repository's plugin or Skill layout.

“Portable” means common capability content and client-specific adapters, **not unconditional compatibility with every AI website**. Configuration validation and documentation checks are not end-to-end client certification. See [the compatibility matrix](docs/compatibility.md).

## Providers

| Provider | Endpoint |
| --- | --- |
| Trip.com | `https://ext-agent-api.trip.com/mcp` |
| lastminute.com | `https://mcp.lastminute.com/mcp` |
| Kiwi.com | `https://mcp.kiwi.com` |

All require a client supporting remote **Streamable HTTP**. The common namespaces are `flight_trip`, `flight_lastminute`, and `flight_kiwi`; tool prefixes are client-owned. Avoid duplicate connections.

**Do not interchange `mcp.json` and `.mcp.json`.** Agent Plugins 1.0.0 requires a schema identifier and `type: streamable-http`; Claude-style configuration uses `type: http`. Gemini uses `httpUrl`, Cursor examples use `url`, and the legacy VS Code adapter uses `servers`.

## Manual setup

1. Merge the appropriate server entries into the client's existing configuration, or add the endpoints through its UI. Do not overwrite existing connections.
2. Approve required access and verify actual flight-tool discovery.
3. Install the complete `skills/flight-compare/` directory, including `references/`. If native skills are unavailable, load `SKILL.md` through file reading or custom instructions.
4. Ask for route, dates, passengers, cabin, luggage and stay requirements. Missing visa or identity facts must not be assumed.

The skill compares original-currency totals for the full party and itinerary, separates luggage categories, checks time-zone-aware destination stays (seven full days = at least 168 hours), and reports failed providers honestly.

## Validation

Node.js 20+; no dependencies or installation scripts:

```sh
npm run validate
```

`config/servers.json` is the single source for nine client configurations. `npm run configs:write` edits this repository's owned templates only, never a user's home or application configuration.

`npm run build` validates first and writes a source-folder ZIP and a flat-root plugin ZIP to `dist/`. Both contain the full reviewed publication whitelist. The source ZIP is for GitHub source delivery; the flat ZIP is for clients that support plugin ZIP imports. ZIP acceptance remains client-specific. The builder uses Node built-ins only, includes no host metadata, and refuses to overwrite existing archives.

Optional `npm run mcp:check` performs initialize and tools/list requests against the public services. It sends no passenger or flight-search data and creates no carts or bookings. Network checks can fail or rate-limit; they do not certify client installation. CI stays offline and uses no credentials.

## Safety and scope

Search and quote-reading only: no carts, reservations, tickets, checkout, payments, feedback submissions, calendar changes or monitoring. This is a **workflow policy, not technical server-side read-only enforcement**. Providers may advertise write tools. Hermes-specific metadata requests `untrusted` for all three servers; other clients may ignore it.

Google Flights is optional readable web content, **not an included MCP connection**. Do not use generic starting prices as exact-date quotes or bypass login, verification or permissions. Other travel platforms and local CLIs are not automatically installed.

Currency, tax, luggage weight, refund rules, transfer protection and inventory require rechecking at the booking page. No guarantee of global coverage or lowest price. Do not transmit personal documents, contact or payment details, calendars, private messages, or reused credentials.

The [MIT license](LICENSE) covers this project's original code and documentation, not third-party hosted services or trademarks. This is not an official combined product of the named providers. No third-party logos or implementation code are redistributed.

See [security](docs/security.md), [contributing](CONTRIBUTING.md), and [repository publishing and access guide](docs/github.md). The source archive contains no private conversations, live fares, account configuration or secrets.
