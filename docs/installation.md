# Installation guide

This repository provides native entry points for several clients. **Choose the client first, then use its corresponding files**; not every platform reads the same JSON format.

The repository is private: [nicolezy723-d/flight-compare-kit](https://github.com/nicolezy723-d/flight-compare-kit). Git-based installation requires repository access. If a client cannot install from a private Git repository, download the source and use its supported local installation flow. Replace `REF` in commands with a reviewed tag or full commit SHA; an uncreated tag cannot be used. Client versions, account entitlements and organization policies may also restrict installation.

## Claude Code

The root includes `.claude-plugin/plugin.json`, `.mcp.json` and `skills/`. For local testing, launch from the cloned directory:

```sh
claude --plugin-dir ./flight-compare-kit
```

Use `--plugin-dir .` when already inside the repository directory. This loads the client plugin; it does not run an installation script from this project. Approve the connections as prompted and verify that the plugin skill and all three MCP tools appear.

The repository also provides `.claude-plugin/marketplace.json`. After publishing, Claude Code can use:

```text
/plugin marketplace add nicolezy723-d/flight-compare-kit
/plugin install flight-compare-kit@flight-compare-kit
```

This compatible flow is more robust than relying only on the newest direct GitHub plugin-install feature. Check your installed version against the [official plugin documentation](https://code.claude.com/docs/en/plugins). This project does not publish a marketplace on your behalf.

When opening the repository without loading it as a plugin, the project-level `.claude/skills/flight-compare/` directory is also available. Do not install multiple copies of the same skill at once.

For MCP configuration only, use the project-level `.mcp.json` or add each endpoint individually with the official CLI command `claude mcp add --transport http <name> <url>`. Do not overwrite existing entries. Install or load the skill separately.

## Claude web and desktop

Versions that support plugin uploads can use the Claude-style plugin ZIP. **Listing remote MCP servers in a plugin does not mean they are connected.** Add and connect each server in Connectors, or enter the three URLs individually in custom connectors. Current official documentation states that Free accounts have only one custom connector, so simultaneous access to all three cannot be promised on a free account. Follow the actual account interface and organization policy.

Accounts with Skills support can add the complete skill directory. Otherwise, use the skill content as custom instructions. This is not a universal automatic MCP installation flow.

Official documentation: [platform support](https://claude.com/docs/plugins/platform-support.md) · [building plugins](https://claude.com/docs/plugins/build.md).

## Gemini CLI

The root `gemini-extension.json` uses native `mcpServers.<name>.httpUrl` and `includeTools`, listing only the corresponding flight-search tools. The `skills/` directory contains extension skills, and `GEMINI.md` provides brief context. Do not replace `httpUrl` with `url`; in Gemini, `url` refers to legacy SSE.

After publishing:

```sh
gemini extensions install https://github.com/nicolezy723-d/flight-compare-kit
```

Approve the extension and restart the session. Verify the extension, skill and three remote servers. Availability depends on the client and account; consult the [extension reference](https://github.com/google-gemini/gemini-cli/blob/main/docs/extensions/reference.md) and current client status. To merge settings manually, use `config/gemini.settings.json`, not the Agent Plugins `mcp.json`.

## OpenClaw

No native-code `openclaw.plugin.json` is provided. Instead, use the supported Claude-style bundle; compatible clients normalize `http` in `.mcp.json` to Streamable HTTP. Install and then enable it:

```sh
openclaw plugins install git:github.com/nicolezy723-d/flight-compare-kit@REF
openclaw plugins enable flight-compare-kit
openclaw plugins inspect flight-compare-kit --runtime --json
```

Review and approve capabilities through the interactive prompts. Use `--accept-capabilities` only after explicitly reviewing that version; it is not a default way to bypass permissions. Older versions may not support HTTP MCP at runtime. Official documentation: [installation](https://github.com/openclaw/openclaw/blob/main/docs/cli/plugins/install.md) · [management](https://github.com/openclaw/openclaw/blob/main/docs/plugins/manage-plugins.md).

## Hermes

Hermes reads the root `plugin.json`, `mcp.json` and `skills/`. It uses Agent Plugins **1.0.0**; do not substitute the Claude `.mcp.json`.

```sh
hermes plugins install nicolezy723-d/flight-compare-kit --no-enable
hermes plugins enable flight-compare-kit
```

Where supported, use `--ref` to pin a reviewed full SHA. The skill may appear as `flight-compare-kit:flight-compare`; follow the actual directory shown. Through `extensions.com.nousresearch.hermes.servers`, the package requests `trust: untrusted` for all three providers. Verify the effective per-tool approval settings and do not grant write tools such as carts, checkout or feedback submission. Official documentation: [plugin guide](https://github.com/NousResearch/hermes-agent/blob/main/docs/apps/docs/content/en/developer-guide/plugins/index.md).

## Antigravity

Antigravity uses the root Agent Plugins **1.0.0** layout. There is no `.antigravity-plugin/` native marker, preventing it from overriding the portable manifest and ignoring `mcp.json`. Current official documentation lists Agent Plugins 1.0.0 support for App 2.29.0+ and CLI 1.5.9+; this is not end-to-end certification of those versions by this project.

```sh
agy plugin install https://github.com/nicolezy723-d/flight-compare-kit
agy plugin validate ./flight-compare-kit
agy plugin list --json
```

Enable `flight-compare-kit` if required. Because the directory contains manifests for several clients, validation may show expected multi-tool notices. Do not treat those notices alone as proof of incompatibility or bypass them blindly with `--strict`. Official documentation: [building plugins](https://antigravity.google/docs/build-plugins.md).

## Cursor

The project-level `.cursor/mcp.json` uses `mcpServers` and `url`. Alternatively, merge `config/cursor.mcp.json` into the user-level location specified by the client. **Do not overwrite the entire existing configuration.**

Install the complete `skills/flight-compare/` directory through the current official Skills feature. If no native skill entry point is available, let the agent read `SKILL.md` from the repository. This project does not claim that every Cursor version automatically discovers skills from the generic `skills/` directory. The full official page content was not retrieved during review, so this entry point is a configuration template rather than a client installation test: [MCP](https://cursor.com/docs/mcp) · [plugins](https://cursor.com/docs/plugins).

## VS Code Copilot

According to the current documentation reviewed here, native workspace configuration uses the root `.mcp.json` with top-level `mcpServers`, `type: http` and `url`. The older editor-managed `.vscode/mcp.json` uses `servers`. This repository retains it, together with `config/vscode-legacy.mcp.json`, for older versions. **Do not treat the legacy adapter as the current native format.**

Open the workspace and follow trust and tool-approval prompts, then verify all three servers. The source includes the project-level `.github/skills/flight-compare/` directory, which Copilot versions with Skills support can discover. Older versions can have the agent read the core skill directly. When installed as a plugin, the client reads the root `skills/` according to the plugin specification. Official documentation: [MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration).

## DSH and DS Bot

Select **`adapters/dsh/`**. Do not install the repository root as a DSH plugin. The adapter has its own `package.json`, registration code, MCP patch and complete skill resources.

Choose the adapter directory in **Plugins → Add plugin**. After an update, DS Bot may require fresh approval of the current content in **Settings → Plugins**. Successful ordinary DSH installation does not prove that DS Bot content authorization is complete. Respect `consent-required`, `restart-required` and server errors. Do not edit profile or internal state files or bypass permissions. See the [adapter documentation](../adapters/dsh/README.md).

## ChatGPT and other remote MCP clients

Only use this flow when the account provides a custom remote MCP or app entry point. Follow the platform's official instructions to add the three URLs individually, or merge the server entries from `config/generic.mcp.json`. Uploading GitHub source does not make ChatGPT automatically consume this repository's Claude or Agent Plugins manifests or standard skill directory. Without a custom tool entry point, a prompt cannot replace MCP.

The different ChatGPT plans and administrator policies have not been tested, and one-step installation is not guaranteed. Official documentation: [custom MCP](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt). Other clients may use `servers`, `transport`, `httpUrl` or UI forms; adapt to their current official format.

## Acceptance checks for every platform

1. The skill can be discovered or read, and its reference paths resolve.
2. Actual tool discovery includes all three flight-search tools; a configuration file alone is not enough.
3. Perform only one necessary real search to verify currency, passenger count, round trip and local times. Do not invoke cart or payment tools.
4. Report permission denials, rate limits, authentication failures, blank pages and tool errors explicitly.
5. Rank only results that meet the original conditions and use comparable totals. Without time zones, do not claim an exact destination stay duration.
