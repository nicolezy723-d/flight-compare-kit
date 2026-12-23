import { readFileSync, lstatSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../', import.meta.url))

export function crc32(data) {
  let crc = 0xffffffff
  for (const byte of data) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function checkedName(name) {
  assert.equal(typeof name, 'string')
  assert.ok(name && !name.includes('\\') && !name.includes('\0'))
  assert.ok(!name.startsWith('/') && !/^[a-z]:/iu.test(name))
  assert.ok(name.split('/').every(part => part && part !== '.' && part !== '..'))
  return name
}

// Standard non-ZIP64, UTF-8, stored ZIP; no platform tools, npm dependencies,
// filesystem timestamps, user IDs or hidden OS metadata are included.
export function createZip(entries) {
  assert.ok(entries.length <= 65535)
  const locals = []
  const central = []
  const seen = new Set()
  let offset = 0
  for (const entry of entries) {
    const name = checkedName(entry.name)
    assert.equal(seen.has(name.toLowerCase()), false, 'Duplicate archive name')
    seen.add(name.toLowerCase())
    const filename = Buffer.from(name, 'utf8')
    const data = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data)
    assert.ok(filename.length <= 65535 && data.length <= 0xffffffff)
    const checksum = crc32(data)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x800, 6)
    local.writeUInt16LE(33, 12) // fixed 1980-01-01 date
    local.writeUInt32LE(checksum, 14)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(filename.length, 26)
    locals.push(local, filename, data)
    const record = Buffer.alloc(46)
    record.writeUInt32LE(0x02014b50, 0)
    record.writeUInt16LE(20, 4)
    record.writeUInt16LE(20, 6)
    record.writeUInt16LE(0x800, 8)
    record.writeUInt16LE(33, 14)
    record.writeUInt32LE(checksum, 16)
    record.writeUInt32LE(data.length, 20)
    record.writeUInt32LE(data.length, 24)
    record.writeUInt16LE(filename.length, 28)
    record.writeUInt32LE(offset, 42)
    central.push(record, filename)
    offset += local.length + filename.length + data.length
    assert.ok(offset <= 0xffffffff)
  }
  const directory = Buffer.concat(central)
  assert.ok(directory.length <= 0xffffffff)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, directory, end])
}

export function releaseEntries() {
  const { files } = JSON.parse(readFileSync(join(root, 'scripts/release-files.json'), 'utf8'))
  return [...files].sort().map(file => {
    checkedName(file)
    const absolute = resolve(root, file)
    assert.ok(absolute.startsWith(resolve(root) + sep))
    assert.ok(lstatSync(absolute).isFile(), `Release file must be regular: ${file}`)
    return { name: file, data: readFileSync(absolute) }
  })
}

export function buildRelease(directory = join(root, 'dist')) {
  const packageInfo = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  assert.match(packageInfo.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/u)
  assert.match(packageInfo.version, /^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/iu)
  const base = `${packageInfo.name}-${packageInfo.version}`
  const output = resolve(directory)
  const targets = [join(output, `${base}-source.zip`), join(output, `${base}-plugin.zip`)]
  for (const target of targets) assert.equal(existsSync(target), false, `Refuse to overwrite existing archive: ${target}`)
  const entries = releaseEntries()
  const buffers = [createZip(entries.map(entry => ({ ...entry, name: `${packageInfo.name}/${entry.name}` }))), createZip(entries)]
  mkdirSync(output, { recursive: true })
  return targets.map((path, index) => {
    writeFileSync(path, buffers[index], { flag: 'wx' })
    return { path, bytes: buffers[index].length, files: entries.length, sha256: createHash('sha256').update(buffers[index]).digest('hex') }
  })
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2)
  if (args.length !== 0 && !(args.length === 2 && args[0] === '--out-dir')) {
    console.error('Usage: node scripts/build-release.mjs [--out-dir directory]')
    process.exitCode = 2
  } else {
    console.log(JSON.stringify({ archives: buildRelease(args.length ? args[1] : undefined) }, null, 2))
  }
}
