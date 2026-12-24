import { copyFileSync, mkdirSync, rmSync, lstatSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { files, root } from './files.mjs'
import assert from 'node:assert/strict'

const destination = 'artifacts/unpacked'
mkdirSync('artifacts', { recursive: true })
assert(lstatSync('artifacts').isDirectory())
rmSync(destination, { recursive: true, force: true })
for (const path of files) {
  const target = join(destination, path)
  const source = path === 'LICENSE' ? path : join(root, path)
  assert(lstatSync(source).isFile(), 'Expected a regular file at ' + source)
  mkdirSync(dirname(target), { recursive: true })
  copyFileSync(source, target)
}
console.log('Staged', files.length, 'files in', destination)
