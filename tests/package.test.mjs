import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, lstatSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { generatedFiles } from '../scripts/generate-configs.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const text = file => readFileSync(join(root, file), 'utf8')
const json = file => JSON.parse(text(file))
const expected = {
  flight_trip: 'https://ext-agent-api.trip.com/mcp',
  flight_lastminute: 'https://mcp.lastminute.com/mcp',
  flight_kiwi: 'https://mcp.kiwi.com',
}
const tools = { flight_trip: 'search_flights', flight_lastminute: 'search_flights', flight_kiwi: 'search-flight' }

function files(directory = root) {
  return readdirSync(directory).sort().flatMap(name => {
    if (['.git', 'node_modules', 'dist', 'coverage', '.DS_Store'].includes(name)) return []
    if (directory === root && ['README.en.md', 'README.zh-CN.md'].includes(name)) return []
    const path = join(directory, name)
    const stat = lstatSync(path)
    assert.equal(stat.isSymbolicLink(), false, `Symlink outside publication contract: ${relative(root, path)}`)
    return stat.isDirectory() ? files(path) : [relative(root, path).replaceAll('\\', '/')]
  })
}

function checkMap(map, factory) {
  assert.deepEqual(Object.keys(map), Object.keys(expected))
  for (const [name, url] of Object.entries(expected)) assert.deepEqual(map[name], factory(name, url))
}

test('root is platform-independent, MIT, and has no runtime dependencies or installation hooks', () => {
  const pkg = json('package.json')
  assert.equal(pkg.name, 'flight-compare-kit')
  assert.equal(pkg.version, '1.0.0')
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.private, true)
  assert.equal(pkg.dsh, undefined)
  assert.equal(pkg.dependencies, undefined)
  assert.deepEqual(Object.keys(pkg.scripts).sort(), ['build', 'configs:check', 'configs:write', 'mcp:check', 'test', 'validate'])
  assert.ok(text('LICENSE').includes('MIT License'))
  assert.ok(text('LICENSE').includes('Permission is hereby granted'))
})

test('Agent Plugins manifest uses the canonical 1.0.0 contract and bounded client extension', () => {
  const manifest = json('plugin.json')
  assert.equal(manifest.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json')
  assert.match(manifest.name, /^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/)
  assert.ok(manifest.name.length <= 64)
  assert.equal(manifest.name, json('package.json').name)
  assert.equal(manifest.version, json('package.json').version)
  assert.equal(manifest.license, 'MIT')
  const allowed = new Set(['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions'])
  for (const key of Object.keys(manifest)) assert.ok(allowed.has(key))
  checkMap(manifest.extensions['com.nousresearch.hermes'].servers, () => ({ trust: 'untrusted' }))
})

test('Agent Plugins MCP is not confused with Claude HTTP configuration', () => {
  const native = json('mcp.json')
  assert.deepEqual(Object.keys(native).sort(), ['$schema', 'mcpServers'])
  assert.equal(native.$schema, 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json')
  checkMap(native.mcpServers, (_name, url) => ({ type: 'streamable-http', url }))
  const claude = json('.mcp.json')
  assert.deepEqual(Object.keys(claude), ['mcpServers'])
  checkMap(claude.mcpServers, (_name, url) => ({ type: 'http', url }))
  assert.notEqual(text('mcp.json'), text('.mcp.json'))
})

test('Claude plugin and marketplace point to the same reviewed root package', () => {
  const plugin = json('.claude-plugin/plugin.json')
  assert.equal(plugin.name, 'flight-compare-kit')
  assert.equal(plugin.version, '1.0.0')
  assert.equal(plugin.license, 'MIT')
  const marketplace = json('.claude-plugin/marketplace.json')
  assert.equal(marketplace.name, plugin.name)
  assert.equal(marketplace.plugins.length, 1)
  assert.equal(marketplace.plugins[0].name, plugin.name)
  assert.equal(marketplace.plugins[0].source, './')
  assert.equal(existsSync(join(root, '.antigravity-plugin')), false)
  assert.equal(existsSync(join(root, 'openclaw.plugin.json')), false)
})

test('Gemini uses httpUrl and limits its adapter to the three flight-search tools', () => {
  const extension = json('gemini-extension.json')
  assert.equal(extension.name, 'flight-compare-kit')
  assert.equal(extension.version, '1.0.0')
  assert.equal(extension.contextFileName, 'GEMINI.md')
  checkMap(extension.mcpServers, (name, url) => ({ httpUrl: url, includeTools: [tools[name]] }))
  checkMap(json('config/gemini.settings.json').mcpServers, (name, url) => ({ httpUrl: url, includeTools: [tools[name]] }))
})

test('Cursor and legacy VS Code templates retain their different native top-level fields', () => {
  checkMap(json('.cursor/mcp.json').mcpServers, (_name, url) => ({ url }))
  checkMap(json('.vscode/mcp.json').servers, (_name, url) => ({ type: 'http', url }))
  assert.equal(json('.vscode/mcp.json').mcpServers, undefined)
  checkMap(json('config/generic.mcp.json').mcpServers, (_name, url) => ({ type: 'http', url }))
})

test('all generated client configs and native skill copies are current', () => {
  assert.equal(generatedFiles().size, 15)
  for (const [file, expectedText] of generatedFiles()) assert.equal(text(file), expectedText, file)
  for (const directory of ['.claude/skills/flight-compare', '.github/skills/flight-compare', 'adapters/dsh/skills/flight-compare']) {
    for (const file of ['SKILL.md', 'references/providers.md']) assert.equal(text(`${directory}/${file}`), text(`skills/flight-compare/${file}`))
  }
})

test('portable skill has a local reference and financial/privacy comparison guardrails', () => {
  const skill = text('skills/flight-compare/SKILL.md')
  assert.match(skill, /^---\nname: flight-compare\ndescription: .+\n---\n/u)
  for (const term of ['references/providers.md', '168 小时', '不同币种', '行李', '分票', '限流', '不创建购物车', '支付资料', '服务端强制只读']) assert.ok(skill.includes(term), term)
  assert.doesNotMatch(skill, /list_capabilities|request_secret|attach_capability|\/Users\//u)
  assert.ok(text('skills/flight-compare/references/providers.md').includes('Google Flights'))
  for (const url of Object.values(expected)) assert.ok(text('skills/flight-compare/references/providers.md').includes(url))
})

test('DSH is an optional adapter with its own MIT license and complete skill resources', () => {
  const pkg = json('adapters/dsh/package.json')
  assert.equal(pkg.name, '@local/flight-compare-mcp')
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dependencies, undefined)
  assert.equal(pkg.scripts, undefined)
  assert.ok(pkg.files.includes('skills'))
  assert.ok(pkg.files.includes('LICENSE'))
  assert.equal(text('adapters/dsh/LICENSE'), text('LICENSE'))
  const patch = text('adapters/dsh/cordis.patch.yml')
  assert.equal((patch.match(/^    - id:/gmu) ?? []).length, 4)
  for (const url of Object.values(expected)) assert.ok(patch.includes(url))
  for (const server of ['trip', 'lastminute', 'kiwi']) assert.ok(patch.includes(`serverName: ${server}`))
  assert.ok(text('adapters/dsh/README.md').includes('consent-required'))
})

test('documentation states client, permission, Google, and verification limits', () => {
  const guide = text('README.md') + text('docs/installation.md') + text('docs/compatibility.md')
  for (const term of ['aggregator server', 'End-to-end', 'legacy', 'Google Flights', 'untrusted', 'guarantee', 'nicolezy723-d', 'consent-required', 'Free']) assert.ok(guide.includes(term), term)
  assert.ok(text('docs/github.md').includes('private'))
  assert.ok(text('docs/github.md').includes('dotfiles'))
  assert.ok(text('README.md').includes('Repository and access'))
  assert.ok(text('README.md').startsWith('# Flight compare kit\n'))
})

test('the four translated project documents contain English text only', () => {
  for (const file of ['docs/VALIDATION.md', 'docs/compatibility.md', 'docs/installation.md', 'docs/security.md']) {
    assert.doesNotMatch(text(file), /\p{Script=Han}/u, `${file} still contains Chinese text`)
    assert.ok(text(file).length > 500, `${file} appears incomplete`)
  }
})

test('relative Markdown links resolve within the publication tree', () => {
  for (const file of files().filter(file => file.endsWith('.md'))) {
    const source = text(file).replace(/```[\s\S]*?```/gu, '')
    for (const match of source.matchAll(/\[[^\]]*\]\(([^)]+)\)/gu)) {
      const target = match[1].split('#')[0]
      if (!target || /^(https?:|mailto:)/u.test(target)) continue
      const absolute = resolve(root, dirname(file), target)
      assert.ok(absolute.startsWith(resolve(root) + '/') || absolute.startsWith(resolve(root) + '\\'), `${file}: external local link`)
      assert.ok(existsSync(absolute), `${file}: missing ${target}`)
    }
  }
})

test('publication whitelist excludes private state and every release file is text-safe', () => {
  const allowed = json('scripts/release-files.json').files
  assert.deepEqual(files().sort(), [...allowed].sort())
  const forbidden = ['/' + 'Users/', '/' + 'home/', '.dsh/' + 'bot/workspace', 'DSH_' + 'SECRET_', 'Bearer' + ' ']
  const token = /(?:ghp_|github_pat_|sk_live_)[A-Za-z0-9_]{20,}/u
  for (const file of allowed) {
    const content = text(file)
    for (const marker of forbidden) assert.equal(content.includes(marker), false, `${file}: private marker`)
    assert.equal(token.test(content), false, `${file}: token-shaped content`)
  }
})

test('original SVG is self-contained and CI uses pinned read-only offline actions', () => {
  const icon = text('icon.svg')
  assert.ok(icon.includes('viewBox="0 0 36 36"'))
  assert.doesNotMatch(icon, /<script|<image|foreignObject|<style|\bon\w+=/iu)
  assert.ok(Buffer.byteLength(icon) < 256 * 1024)
  const workflow = text('.github/workflows/validate.yml')
  assert.match(workflow, /actions\/checkout@[a-f0-9]{40}/u)
  assert.match(workflow, /actions\/setup-node@[a-f0-9]{40}/u)
  assert.ok(workflow.includes('contents: read'))
  assert.ok(workflow.includes('persist-credentials: false'))
  assert.ok(workflow.includes('npm run validate'))
  assert.equal(workflow.includes('npm run mcp:check'), false)
})
