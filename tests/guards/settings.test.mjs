import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const settings = JSON.parse(readFileSync('.claude/settings.json'))
test('shared settings retain the local safeguards and stop check', () => {
  const cases = [
    'Read(./.env.local)', 'Read(./secrets/foo)', 'Bash(git push --force origin main)',
    'Bash(git push -f origin main)', 'Bash(git push --no-verify)',
    'Bash(git commit --no-verify)', 'Bash(git commit --amend)',
    'Bash(git reset --hard HEAD)', 'Bash(git clean -fd)', 'Bash(gh release create v1)'
  ]
  const patterns = settings.permissions.deny.map(rule =>
    new RegExp('^' + rule.replace(/[.()]/g, '\\$&').replace(/\*+/g, '.*') + '$'))
  for (const action of cases) assert(patterns.some(pattern => pattern.test(action)), action)
  assert.equal(settings.hooks.Stop[0].hooks[0].command, 'npm run typecheck 1>&2 || exit 2')
})
