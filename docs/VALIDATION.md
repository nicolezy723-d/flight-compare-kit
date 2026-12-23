# Validation record

Project: **flight-compare-kit** · Version: **1.0.0** · License: **MIT** · Review date: **2026-12-23**

## Local offline results

- Ran on macOS with Node.js **24.21.0**, using the runtime bundled with the current DSH installation only as a test tool. The core project has no DSH runtime dependency.
- Ran configuration checks equivalent to `npm run validate` and `node --test`: **28 passed, 0 failed, 0 skipped**.
- All **9 client configurations** match the single provider source list; all **6 native skill resource copies** match the core skill byte for byte.
- Fixed-shape checks passed for Agent Plugins 1.0.0, Claude, Gemini, Cursor and the legacy VS Code adapter, including manifest versions, the Hermes `untrusted` extension, MIT licensing and relative documentation links.
- The **52-file publication whitelist** passed, preserving the owner's removal of the two duplicate README files on GitHub. No symlinks, private home-directory markers, token-shaped content or extra files were found. No historical fares, accounts, chat records or real private itinerary fixtures are included.
- Tests passed for the optional DSH adapter's fixed resources, relocated paths, and isolated registration and unload behavior through the real DSH skill service. These tests did not install the adapter in the current application or change its settings.
- The protocol checker was verified entirely with **synthetic transports**: JSON, SSE, an SSE stream that remains open, response-size limits, authentication failure, redirect rejection and session closure. No real service query or protocol probe was performed for this record.
- ZIP-builder tests passed for the standard CRC32 test vector, UTF-8 paths, the central directory, fixed timestamps, path traversal and case-collision rejection, and both archive layouts.
- The independent read-only review found two protocol-checker issues: waiting for an entire SSE body and following redirects. Both were fixed and covered by regression tests.

## Distribution archive contract

- The source ZIP places its source under `flight-compare-kit/` for GitHub source delivery. Dotfiles must be preserved.
- The plugin ZIP places manifests at the archive root for clients that support this plugin-ZIP import format. Not every platform accepts ZIP.
- Both archives use the same publication whitelist. Their file lists, CRCs and extracted contents must be checked before delivery.
- ZIP timestamps are fixed. Archives contain no user IDs, filesystem timestamps, absolute home paths, dependencies or local machine state.

## Verification not performed and claims not to make

- Real installation, connection, permission and exact-date search tests have **not** been completed for every AI client. Do not describe offline checks as “all clients tested and compatible.”
- The full official Cursor documentation was not available during review. Its adapter is a configuration template, not a guarantee for every version.
- Claude web and desktop users may still need to add and connect each remote server manually. Account and organization connector limits apply.
- Google Flights has no included MCP connection. Packaging does not guarantee readable web pages or verified live fares.
- This file records local pre-publication validation, not a GitHub commit or CI status report. Repository creation, source commits and the Actions matrix across Node 20/22 and Linux/Windows/macOS require separate post-publication checks. Local passing tests must not be reported as passing GitHub CI.
- No reservation, cart, payment, feedback submission, calendar modification or monitoring operation was created or performed.

See the [compatibility matrix](compatibility.md) for source-backed format checks and the [installation guide](installation.md) for user acceptance steps.
