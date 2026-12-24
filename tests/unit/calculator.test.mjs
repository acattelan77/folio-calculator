import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { text } from '../../scripts/files.mjs'

// Classic scripts also work in the offline file gallery. No DOM or Chrome mocks.
const {fresh, applyKey} = vm.runInNewContext(text('js/engine.js') + '\n;({fresh, applyKey})')
function run(keys) {
  const state = fresh()
  for (const key of keys) applyKey(state, key)
  return state
}

for (const [keys, expected] of [
  ['2+3×4=', '20'], ['1÷3=', '0.33333333333333'], ['0.1+0.2=', '0.3'],
  ['200+10%=', '220'], ['200−10%=', '180'], ['200×10%=', '20'],
  ['8÷0=', 'Error'], ['8÷0=7', '7'], ['1±×3=', '-3'], ['123⌫', '12'],
  ['123456789012345', '12345678901234'], ['9+×2=', '18'], ['1..2', '1.2']
]) test(keys + ' → ' + expected, () => assert.equal(run(keys).entry, expected))

test('tape retains successful intermediate results in chronological storage order', () => {
  const state = run('2+3×4=÷0=')
  assert.deepEqual(Array.from(state.history, row => row[1]), ['5', '20'])
})
