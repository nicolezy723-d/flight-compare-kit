# Repository publishing and access

Project: **flight-compare-kit** · Version: **1.0.0** · License: **MIT**

Repository: [nicolezy723-d/flight-compare-kit](https://github.com/nicolezy723-d/flight-compare-kit).

## Private repository

The owner selected a **private** GitHub repository. Only the owner and authorized collaborators can access the source. Grant collaborator access in GitHub before sharing repository installation links. MIT licensing does not make a private repository publicly accessible.

Some AI clients can authenticate when cloning private Git repositories; others cannot. Where the Git installation flow is unsupported, an authorized user can download the source and use the client's documented local-directory or plugin-ZIP import. Uploading the ZIP to an ordinary chat is not an automatic MCP installation.

Do not include GitHub tokens or credentials in manifests, URLs, scripts or issues. Use each client's own secure authentication flow. Public travel MCP endpoints are separate from repository access.

## Published source layout

Upload the project's internal contents at the repository root, not the outer source-archive directory. Preserve all **dotfiles**: `.claude-plugin/`, `.claude/skills/`, `.cursor/`, `.github/`, `.mcp.json`, `.vscode/`, and `.gitignore`. The controlled publication list is `scripts/release-files.json`; local archives, dependencies, personal configuration, browser profiles and logs are excluded.

The default `README.md` is English. The owner removed the duplicate English and Chinese README files, so they are not part of the current publication layout and are not required by validation. Core skill content remains portable and can be used by multilingual agents.

## Local validation and updates

Node.js 20+; no npm dependencies or installation hooks:

```sh
npm run validate
```

`npm run build` validates first and produces a source-folder ZIP and a flat-root plugin ZIP in `dist/`. Existing archives are not overwritten; back up or move old outputs intentionally before rebuilding. Do not commit those archives instead of the actual source.

For an authenticated clone:

```sh
git clone https://github.com/nicolezy723-d/flight-compare-kit.git
cd flight-compare-kit
npm run validate
# Review any changes before staging them.
git add .
git commit -m "Update portable flight comparison kit"
git push
```

These are maintainer instructions, not automatic installation steps. `private: true` in `package.json` prevents accidental npm publication; the GitHub repository's visibility is controlled independently.

## GitHub Actions and releases

The repository includes an offline Node 20/22 and Linux/Windows/macOS validation matrix. Publishing its workflow may require GitHub workflow-write permission. Check the Actions tab after a source push; local passing tests are not evidence that GitHub CI has passed. Private-repository Actions availability and quotas depend on the account.

No credentials or live flight searches are used by CI. The optional `mcp:check` is a deliberate network diagnostic and is not run in CI.

A future `v1.0.0` Release or marketplace listing should be created only after reviewing the actual repository and client test results. This source upload does not itself create a GitHub Release, an npm publication, or a public marketplace listing.

## Verify a source publication

- Repository visibility is private and the description is English.
- The default README is English, the owner's README cleanup is preserved, and the license is MIT.
- Native `mcp.json` uses Agent Plugins 1.0.0 schema and `streamable-http`; `.mcp.json` remains the distinct Claude-style `http` configuration.
- The three public endpoints match `config/servers.json`, without credentials or tracking query parameters.
- All skill references, native skill copies, optional DSH adapter files, tests and dotfiles are present.
- No local state, secrets, private travel plans, chat history or historical fares are included.
- GitHub CI and end-to-end AI client installations are verified separately; do not advertise unconditional support for every AI platform.
