import test from 'node:test'
import assert from 'node:assert/strict'
import { readLook } from '../catalogue/readLook.js'

test('a shared look is read by parts, and what it lacks is left alone', () => {
  assert.deepEqual(readLook({ theme: 'one' }), { theme: 'one' })
  assert.deepEqual(readLook({ theme: 'gold', overrides: { clockDigits: 'FFE08A', nonsense: '#fff', accent: 'x' }, background: { type: 'image', value: 3 } }), { overrides: { clockDigits: '#ffe08a' } })
  assert.deepEqual(readLook({ overrides: {}, background: null }), { overrides: {}, background: null })
  for (const wrong of [null, undefined, 'one', [], {}]) assert.deepEqual(readLook(wrong), {})
})
