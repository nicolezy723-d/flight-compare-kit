import test from 'node:test'
import assert from 'node:assert/strict'
import { crc32, createZip, releaseEntries } from '../scripts/build-release.mjs'

function localEntries(zip) {
  const end = zip.subarray(zip.length - 22)
  assert.equal(end.readUInt32LE(0), 0x06054b50)
  const count = end.readUInt16LE(10)
  const centralOffset = end.readUInt32LE(16)
  const result = []
  let offset = 0
  for (let index = 0; index < count; index += 1) {
    assert.equal(zip.readUInt32LE(offset), 0x04034b50)
    assert.equal(zip.readUInt16LE(offset + 8), 0)
    const bytes = zip.readUInt32LE(offset + 18)
    const nameBytes = zip.readUInt16LE(offset + 26)
    const extraBytes = zip.readUInt16LE(offset + 28)
    const name = zip.subarray(offset + 30, offset + 30 + nameBytes).toString('utf8')
    const start = offset + 30 + nameBytes + extraBytes
    const data = zip.subarray(start, start + bytes)
    assert.equal(crc32(data), zip.readUInt32LE(offset + 14))
    result.push({ name, data })
    offset = start + bytes
  }
  assert.equal(offset, centralOffset)
  assert.equal(zip.readUInt32LE(centralOffset), 0x02014b50)
  return result
}

test('CRC32 matches the standard test vector', () => {
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926)
})

test('ZIP stores UTF-8 paths, exact data, central counts and fixed timestamps', () => {
  const entries = [{ name: 'README.md', data: Buffer.from('test') }, { name: 'skills/航班.md', data: Buffer.from('合成内容') }]
  const zip = createZip(entries)
  assert.equal(zip.readUInt16LE(6), 0x800)
  assert.equal(zip.readUInt16LE(12), 33)
  assert.deepEqual(localEntries(zip), entries)
})

test('ZIP refuses unsafe and colliding archive paths', () => {
  for (const name of ['/absolute', '../outside', 'x/../outside', 'C:\\outside', 'x\\outside', 'x//y', '']) {
    assert.throws(() => createZip([{ name, data: Buffer.alloc(0) }]))
  }
  assert.throws(() => createZip([{ name: 'x', data: '' }, { name: 'X', data: '' }]), /Duplicate/)
})

test('both source-folder and flat-plugin layouts retain all publication files', () => {
  const entries = releaseEntries()
  const flat = localEntries(createZip(entries))
  const source = localEntries(createZip(entries.map(entry => ({ ...entry, name: `flight-compare-kit/${entry.name}` }))))
  assert.equal(flat.length, entries.length)
  assert.ok(flat.some(entry => entry.name === '.claude-plugin/plugin.json'))
  assert.ok(flat.some(entry => entry.name === 'skills/flight-compare/references/providers.md'))
  assert.ok(source.every(entry => entry.name.startsWith('flight-compare-kit/')))
  assert.ok(source.some(entry => entry.name === 'flight-compare-kit/.github/workflows/validate.yml'))
})
