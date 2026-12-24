import test from 'node:test'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { files, manifest } from '../../scripts/files.mjs'
import assert from 'node:assert/strict'

test('all runtime files are tracked, and only intended assets ship', () => {
  const paths = execFileSync('git', ['ls-files', '-z', 'extension/'], {encoding:'utf8'})
    .split('\0').filter(Boolean).map(path => path.slice('extension/'.length))
  assert.deepEqual(paths.sort(), files.filter(path => path !== 'LICENSE'))
  const themes = Object.keys(JSON.parse(readFileSync('tests/visual/themes.json')))
  assert.equal(themes.length, 30)
  for (const id of themes) {
    assert(files.includes('previews/' + id + '.png'), id)
    if (id !== 'ivory') assert(files.includes('themes/' + id + '.css'), id)
  }
  assert.equal(JSON.parse(readFileSync('package-lock.json')).packages[''].version, manifest.version)
})

test('release ZIP round-trips and is identical across time zones', () => {
  const build = TZ => {
    execFileSync(process.execPath, ['scripts/package.mjs'], {env: {...process.env, TZ}})
    return readFileSync('artifacts/Folio-' + manifest.version + '.zip')
  }
  assert(build('Pacific/Auckland').equals(build('America/Los_Angeles')))
})
