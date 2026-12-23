import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export const root = fileURLToPath(new URL('../', import.meta.url))
const readJson = file => JSON.parse(readFileSync(join(root, file), 'utf8'))

export function configurations() {
  const packageInfo = readJson('package.json')
  const { providers } = readJson('config/servers.json')
  assert.equal(providers.length, 3)
  assert.equal(new Set(providers.map(item => item.id)).size, providers.length)
  for (const item of providers) {
    assert.match(item.id, /^[a-z][a-z0-9_]{0,31}$/)
    const url = new URL(item.url)
    assert.equal(url.protocol, 'https:')
    assert.equal(url.username + url.password + url.search + url.hash, '')
  }
  const map = factory => Object.fromEntries(providers.map(item => [item.id, factory(item)]))
  const common = { mcpServers: map(item => ({ type: 'http', url: item.url })) }
  const cursor = { mcpServers: map(item => ({ url: item.url })) }
  const vscodeLegacy = { servers: map(item => ({ type: 'http', url: item.url })) }
  const gemini = { mcpServers: map(item => ({ httpUrl: item.url, includeTools: [item.searchTool] })) }
  return new Map([
    ['mcp.json', { $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json', mcpServers: map(item => ({ type: 'streamable-http', url: item.url })) }],
    ['.mcp.json', common],
    ['config/generic.mcp.json', common],
    ['config/cursor.mcp.json', cursor],
    ['.cursor/mcp.json', cursor],
    ['config/vscode-legacy.mcp.json', vscodeLegacy],
    ['.vscode/mcp.json', vscodeLegacy],
    ['config/gemini.settings.json', gemini],
    ['gemini-extension.json', {
      name: packageInfo.name,
      version: packageInfo.version,
      description: packageInfo.description,
      contextFileName: 'GEMINI.md',
      ...gemini,
    }],
  ])
}

export function serializedConfigurations() {
  return new Map([...configurations()].map(([file, object]) => [file, `${JSON.stringify(object, null, 2)}\n`]))
}

export function generatedFiles() {
  const files = serializedConfigurations()
  for (const base of ['.claude/skills/flight-compare', '.github/skills/flight-compare', 'adapters/dsh/skills/flight-compare']) {
    for (const file of ['SKILL.md', 'references/providers.md']) {
      files.set(`${base}/${file}`, readFileSync(join(root, 'skills/flight-compare', file), 'utf8'))
    }
  }
  return files
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const mode = process.argv[2] ?? '--check'
  if (!['--check', '--write'].includes(mode) || process.argv.length > 3) {
    console.error('Usage: node scripts/generate-configs.mjs [--check|--write]')
    process.exitCode = 2
  } else {
    const errors = []
    for (const [file, expected] of generatedFiles()) {
      if (mode === '--write') {
        // Only this repository's fixed, owned templates are written; no home/config lookup.
        mkdirSync(dirname(join(root, file)), { recursive: true })
        writeFileSync(join(root, file), expected)
      } else {
        try {
          if (readFileSync(join(root, file), 'utf8') !== expected) errors.push(file)
        } catch { errors.push(file) }
      }
    }
    if (errors.length) {
      console.error(`Out-of-date generated templates: ${errors.join(', ')}`)
      process.exitCode = 1
    } else {
      console.log(`${mode === '--write' ? 'Generated' : 'Verified'} ${serializedConfigurations().size} client configs and ${generatedFiles().size - serializedConfigurations().size} synchronized skill files.`)
    }
  }
}
