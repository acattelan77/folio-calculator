import './build.mjs'
import { files, manifest } from './files.mjs'
import { zipSync, unzipSync } from 'fflate'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import assert from 'node:assert/strict'

const version = manifest.version
assert.match(version, /^\d+\.\d+\.\d+$/)
assert.equal(JSON.parse(readFileSync('package.json')).version, version)
const name = 'Folio-' + version + '.zip'
const inputs = Object.fromEntries(files.map(path => [
  path, readFileSync(join('artifacts/unpacked', path))
]))
// ZIP encodes local time. Use the same calendar fields in every timezone.
const bytes = zipSync(inputs, { level: 9, mtime: new Date(2000, 0, 1) })
const output = join('artifacts', name)
writeFileSync(output, bytes)
const extracted = unzipSync(readFileSync(output))
assert.deepEqual(Object.keys(extracted).sort(), files)
const target = 'artifacts/extracted'
rmSync(target, {recursive: true, force: true})
for (const path of files) {
  assert(inputs[path].equals(extracted[path]), path)
  const dest = join(target, path)
  mkdirSync(dirname(dest), {recursive: true})
  writeFileSync(dest, extracted[path])
}
const checksum = createHash('sha256').update(bytes).digest('hex') + '  ' + name
writeFileSync(output + '.sha256', checksum + '\n')
console.log(checksum)
