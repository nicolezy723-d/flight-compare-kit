import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const name = 'flight-compare-bundle'
export const inject = ['skills']

const SKILL_NAME = 'flight-compare'
const PROVIDER = 'flight-compare-bundle'
const DIRECTORY = fileURLToPath(new URL('./skills/flight-compare/', import.meta.url))
const FILE = fileURLToPath(new URL('./skills/flight-compare/SKILL.md', import.meta.url))

// This package owns a fixed two-field frontmatter, not a general YAML parser.
// Reject unknown fields rather than silently ignoring invocation controls.
async function readBundledSkill(options = {}) {
  options.signal?.throwIfAborted()
  const raw = await readFile(FILE, { encoding: 'utf8', signal: options.signal })
  options.signal?.throwIfAborted()
  const frontmatter = raw.match(/^---\r?\nname: ([^\r\n]+)\r?\ndescription: ([^\r\n]+)\r?\n---(?:\r?\n|$)/u)
  if (!frontmatter || frontmatter[1].trim() !== SKILL_NAME || !frontmatter[2].trim()) {
    throw new Error('Invalid bundled flight-compare frontmatter: expected only name and description')
  }
  const content = raw.slice(frontmatter[0].length).trim()
  if (!content) throw new Error('Bundled flight-compare skill body is empty')
  return {
    name: SKILL_NAME,
    description: frontmatter[2].trim(),
    invocation: { modelInvocable: true, userInvocable: true },
    provider: PROVIDER,
    source: 'bundled',
    path: FILE,
    resourceBase: { kind: 'directory', path: DIRECTORY },
    content,
  }
}

export function createFlightCompareProvider() {
  return {
    name: PROVIDER,
    async list(options = {}) {
      const { content: _body, ...summary } = await readBundledSkill(options)
      return [{ ...summary, rank: 600, locator: FILE }]
    },
    async get(candidate, options = {}) {
      options.signal?.throwIfAborted()
      if (candidate.name !== SKILL_NAME || candidate.provider !== PROVIDER || candidate.locator !== FILE) {
        return undefined
      }
      return readBundledSkill(options)
    },
  }
}

export async function apply(ctx) {
  // Fail visibly during activation if the packaged skill is absent or malformed.
  await readBundledSkill()
  // DSH binds this provider to the current plugin fiber and removes it on unload.
  ctx.skills.registerProvider(() => createFlightCompareProvider())
}
