import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { protectedPaths, recordsApproval } from '../../scripts/review-monitor.mjs'

test('review monitor uses the same protected paths as CODEOWNERS', () => {
  const rules = readFileSync('.github/CODEOWNERS', 'utf8')
  for (const path of ['.github/workflows/ci.yml', '.codex/config.toml', 'package-lock.json', 'extension/js/engine.js']) {
    assert(protectedPaths(rules, [path]), path)
  }
  assert(!protectedPaths(rules, ['sub/package.json', '.github-notes.md', 'extension/previews/paper.png']))
  assert.throws(() => protectedPaths('**/engine.js @owner', ['engine.js']), /Unsupported/)
})

test('approval receipt must be from the recorder, unedited, current and dated before merge', () => {
  const recorder = 'folio-review[bot]'
  const sha = 'a'.repeat(40)
  const merged = '2026-12-29T11:00:00Z'
  const receipt = {
    user: {login:recorder, type:'Bot'},
    body: 'Folio owner approval for ' + sha + '\nQuoted owner decision.',
    created_at: '2026-12-29T10:00:00Z',
    updated_at: '2026-12-29T10:00:00Z'
  }
  assert(recordsApproval([receipt], recorder, sha, merged))
  assert(!recordsApproval([receipt], '', sha, merged))
  assert(!recordsApproval([receipt], recorder, 'b'.repeat(40), merged))
  assert(!recordsApproval([receipt], recorder, sha, '2026-12-29T09:00:00Z'))
  assert(!recordsApproval([{...receipt, updated_at:merged}], recorder, sha, merged))
  assert(!recordsApproval([{...receipt, user:{login:recorder, type:'User'}}], recorder, sha, merged))
})
