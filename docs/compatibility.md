# Compatibility and verification scope

Documentation and source review date: **2026-12-23**. Platforms and services can change; this date is not a guarantee of future compatibility.

## Four kinds of verification must not be confused

1. **Format review:** official specifications, client documentation or loader source code was read.
2. **Offline checks:** JSON, versions, endpoint consistency, skill resource paths, archives and safety scans passed.
3. **Service protocol checks:** an optional initialize + tools/list probe succeeded; this does not prove that a client installed successfully.
4. **End-to-end client acceptance:** a real client was installed, approved, discovered the skill and tools, and completed a search for the requested conditions.

This project provides adapters and checks for levels 1 and 2. It does not claim that level 4 has been completed for every client. Publishing to GitHub does not automatically add the project to a plugin marketplace or official catalog. A CI matrix across operating systems and Node versions verifies that the source runs; it is not AI-client compatibility certification. Actual CI results must be checked separately after upload.

## Matrix

| Client | Provided layout | Review evidence | End-to-end status and limits |
| --- | --- | --- | --- |
| Claude Code | `.claude-plugin/plugin.json`, `.mcp.json`, `skills/` | Official plugin documentation | Not tested in every version; connections remain subject to permissions |
| Claude web/desktop | Claude-style ZIP, remote URLs, skill | Official platform-support and build documentation | Not tested with an account; MCP still requires Add/connect, and Free accounts have connector limits |
| Gemini CLI | Extension manifest, `httpUrl`, `skills/` | Official extension reference | No client test; account and version availability depend on official support |
| OpenClaw | Claude bundle entry, `.mcp.json` | Official bundle-MCP loader and normalization source | No client test; requires a client version with HTTP MCP runtime support |
| Hermes | Agent Plugins **1.0.0**, `mcp.json` | Official `agent_plugins.py` and developer guide | No client test; the package requests `untrusted`, but actual permission application is not guaranteed |
| Antigravity | Agent Plugins **1.0.0** root layout | Official build-plugins documentation | No client test; no native marker is installed, and expected multi-tool warnings are allowed |
| Cursor | `.cursor/mcp.json`, manual/native skill | Official paths located, but full page content was not retrieved | Configuration template only; full official field review and installation acceptance are not claimed |
| VS Code Copilot | Native root `.mcp.json` plus legacy `.vscode/mcp.json` | Official MCP configuration documentation, version dated 2026-12-15 | No client test; the legacy file is an older editor-managed entry point |
| DSH / DS Bot | Standalone `adapters/dsh/` | Skill interfaces and isolated tests for installed version 0.2.2-rc.5 | Provider isolation tests passed; full installation still requires user approval and live connection acceptance |
| ChatGPT / other MCP clients | Manual remote URLs / generic template | Conditional on the platform's custom MCP entry point | No plan, organization or client testing; does not automatically consume this project's plugin or skill layout |

## Why Agent Plugins 1.0.0

The current specification site has 1.1.0, but the Hermes and OpenClaw loaders reviewed here still require canonical 1.0.0 for portable entries. Antigravity's documented 1.0.0 support is also broader. Targeting the newest schema does not necessarily cover more clients.

- `plugin.json` uses `https://agent-plugins.org/schemas/1.0.0/plugin.schema.json`.
- `mcp.json` must contain `$schema` and `mcpServers`; each server uses `type: streamable-http`.
- `.mcp.json` omits that schema and uses Claude-style `type: http`.
- When `.claude-plugin/` is present, OpenClaw prioritizes the Claude bundle layout and reads `.mcp.json`.
- Antigravity has no `.antigravity-plugin/` marker, allowing it to read the root portable manifest and `mcp.json`.
- Gemini and Cursor use their own fields; one identical JSON file cannot serve every format.

## Traceable sources

- [Agent Plugins manifest schema 1.0.0](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)
- [Agent Plugins MCP schema 1.0.0](https://agent-plugins.org/schemas/1.0.0/mcp.schema.json)
- [Claude Code plugins](https://code.claude.com/docs/en/plugins)
- [Claude platform support](https://claude.com/docs/plugins/platform-support.md)
- [Gemini extension reference](https://github.com/google-gemini/gemini-cli/blob/main/docs/extensions/reference.md)
- [OpenClaw bundle manifest](https://github.com/openclaw/openclaw/blob/main/src/plugins/bundle-manifest.ts)
- [OpenClaw MCP loader](https://github.com/openclaw/openclaw/blob/main/src/plugins/bundle-mcp.ts)
- [OpenClaw MCP normalization](https://github.com/openclaw/openclaw/blob/main/src/config/mcp-config-normalize.ts)
- [Hermes Agent Plugins implementation](https://github.com/NousResearch/hermes-agent/blob/main/hermes_cli/agent_plugins.py)
- [Hermes plugin guide](https://github.com/NousResearch/hermes-agent/blob/main/docs/apps/docs/content/en/developer-guide/plugins/index.md)
- [Antigravity build plugins](https://antigravity.google/docs/build-plugins.md)
- [VS Code MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)
- [Cursor MCP](https://cursor.com/docs/mcp)

Official remote-service documentation links are maintained in `config/servers.json` and the skill reference file. The server's current tool schema and real call results take precedence over static parameter notes in this package. Correct installation configuration can still encounter rate limits, regional restrictions, network failures, authentication requirements or client policies.
