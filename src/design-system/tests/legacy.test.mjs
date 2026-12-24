import test from 'node:test'
import assert from 'node:assert/strict'
import { fromLegacy, legacyBackground, legacyColors, readLegacyExport, readLegacyStorage } from '../theme/legacy.js'
import { overridable } from '../theme/overrides.js'
import { contrast, parseColor, readableOn, toHex } from '../theme/color.js'

test('each of the fourteen colours of the current store has one role', () => {
  assert.deepEqual(overridable.map(o => o.legacy).filter(Boolean).sort(), Object.keys(legacyColors).sort())
  assert.equal(new Set(overridable.map(o => o.token)).size, overridable.length)
})

test('what the current app saves by itself is not a choice', () => {
  assert.deepEqual(fromLegacy({ colors: legacyColors, background: legacyBackground }), { overrides: {}, background: null })
})

test('every colour that was changed is kept', () => {
  const colors = Object.fromEntries(Object.keys(legacyColors).map((name, i) => [name, `#1234${(16 + i).toString(16)}`]))
  const { overrides } = fromLegacy({ colors })
  assert.equal(Object.keys(overrides).length, 14)
  for (const { key, legacy } of overridable) if (legacy) assert.equal(overrides[key], colors[legacy])
})

test('localStorage is read with the names the current app writes, with or without the #', () => {
  const saved = {
    'vue-poker-timer-clock-number-color': 'ffee00',
    'vue-poker-timer-paused-box-color': '#AA0000',
    'vue-poker-timer-hover-color': legacyColors.hover,
    'vue-poker-timer-background-setting': JSON.stringify({ ...legacyBackground, type: 'solid', color: '#003355' })
  }
  assert.deepEqual(readLegacyStorage({ getItem: key => saved[key] ?? null }), {
    overrides: { clockDigits: '#ffee00', statePaused: '#aa0000' },
    background: { type: 'solid', value: '#003355' }
  })
  assert.deepEqual(readLegacyStorage({ getItem: () => '{broken' }), { overrides: {}, background: null })
})

test('an exported file is read, with colours or without', () => {
  const custom = { type: 'custom', customCSS: 'background: teal' }
  assert.deepEqual(readLegacyExport({ theme: { backgroundSetting: custom } }).background, { type: 'custom', value: 'background: teal' })
  assert.deepEqual(readLegacyExport({ theme: { paletteColors: { level: '#00ff00' } } }).overrides, { clockLevel: '#00ff00' })
  assert.deepEqual(readLegacyExport({}), { overrides: {}, background: null })
})

test('colour arithmetic', () => {
  assert.equal(toHex('abc'), '#aabbcc')
  assert.equal(toHex('nope'), null)
  assert.deepEqual(parseColor('rgba(255, 0, 0, .5)'), [255, 0, 0, 0.5])
  assert.equal(Math.round(contrast('#000', '#fff')), 21)
  for (const fill of ['#777777', '#d46f00', '#0b5404', '#ffff00']) assert.ok(contrast(fill, readableOn(fill)) >= 4.5)
})
