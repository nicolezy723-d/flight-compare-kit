import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, cpSync, rmSync, realpathSync } from 'node:fs'
import { dirname, basename, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import * as adapter from '../adapters/dsh/index.js'

const root = fileURLToPath(new URL('../', import.meta.url))

test('DSH provider loads only the fixed packaged skill and refuses a foreign locator', async () => {
  const provider = adapter.createFlightCompareProvider()
  const [candidate] = await provider.list()
  assert.equal(candidate.rank, 600)
  assert.equal(candidate.content, undefined)
  const loaded = await provider.get(candidate)
  assert.ok(loaded.content.includes('168 小时'))
  assert.ok(readFileSync(join(loaded.resourceBase.path, 'references/providers.md'), 'utf8').includes('https://mcp.kiwi.com'))
  assert.equal(await provider.get({ ...candidate, locator: '/synthetic/outside/file' }), undefined)
})

test('DSH adapter resolves its own resources after relocation', async t => {
  const parent = realpathSync(dirname(root.replace(/[\\/]$/u, '')))
  const temporary = mkdtempSync(join(parent, '.flight-compare-kit-test-'))
  t.after(() => {
    const absolute = realpathSync(temporary)
    assert.equal(absolute, resolve(temporary))
    assert.equal(dirname(absolute), parent)
    assert.ok(basename(absolute).startsWith('.flight-compare-kit-test-'))
    rmSync(absolute, { recursive: true, force: true })
  })
  cpSync(join(root, 'adapters/dsh'), join(temporary, 'adapter'), { recursive: true })
  const moved = await import(pathToFileURL(join(temporary, 'adapter/index.js')).href)
  const provider = moved.createFlightCompareProvider()
  const [candidate] = await provider.list()
  const loaded = await provider.get(candidate)
  assert.equal(realpathSync(loaded.resourceBase.path), realpathSync(join(temporary, 'adapter/skills/flight-compare')))
})

test('optional real DSH registry registers and withdraws the packaged skill', { skip: !process.env.DSH_INSTALL_DIR, timeout: 10000 }, async t => {
  const hostRequire = createRequire(join(process.env.DSH_INSTALL_DIR, 'package.json'))
  const { Context } = await import(pathToFileURL(hostRequire.resolve('@deepseek-ai/cordis')).href)
  const { default: SkillRegistry } = await import(pathToFileURL(hostRequire.resolve('@deepseek-ai/dsh-skill')).href)
  const ctx = new Context()
  t.after(async () => { await ctx.fiber.dispose() })
  await ctx.plugin(SkillRegistry)
  const fiber = ctx.plugin(adapter)
  await fiber
  assert.equal((await ctx.skills.get('flight-compare')).provider, 'flight-compare-bundle')
  await fiber.dispose()
  assert.equal(await ctx.skills.get('flight-compare'), undefined)
})
