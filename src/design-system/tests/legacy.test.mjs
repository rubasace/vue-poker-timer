import test from 'node:test'
import assert from 'node:assert/strict'
import { fromLegacy, legacyBackground, legacyColors, readLegacyExport, readLegacyStorage } from '../theme/legacy.js'
import { overridable } from '../theme/overrides.js'
import { blend, contrast, parseColor, readableOn, toHex } from '../theme/color.js'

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

const roleColors = colors => Object.fromEntries(overridable.filter(o => o.legacy).map(o => [o.key, colors[o.legacy]]))

test('one colour changed keeps the other thirteen: they were picked to go together', () => {
  const dark = '#1a1a1a'
  const colors = { ...legacyColors, clockNumber: dark, clockSeparator: dark, blindsValue: dark, infoValue: dark, nextLevel: dark }
  const background = { ...legacyBackground, type: 'solid', color: '#ffffff' }
  const look = fromLegacy({ colors, background })
  assert.deepEqual(look, { overrides: roleColors(colors), background: { type: 'solid', value: '#ffffff' } })
  assert.ok(contrast(look.overrides.eventName, look.background.value) > 9)
})

test('the background alone changed keeps the fourteen colours; a colour alone keeps the old background', () => {
  assert.deepEqual(fromLegacy({ colors: legacyColors, background: { type: 'solid', color: '#0a5c2b' } }).overrides, roleColors(legacyColors))
  assert.deepEqual(fromLegacy({ colors: { ...legacyColors, level: '#ffcc00' }, background: legacyBackground }).background, { type: 'gradient', value: legacyBackground.gradient })
})

test('localStorage is read with the names the current app writes, with or without the #', () => {
  const saved = {
    'vue-poker-timer-clock-number-color': 'ffee00',
    'vue-poker-timer-paused-box-color': '#AA0000',
    'vue-poker-timer-hover-color': legacyColors.hover,
    'vue-poker-timer-background-setting': JSON.stringify({ ...legacyBackground, type: 'solid', color: '#003355' })
  }
  assert.deepEqual(readLegacyStorage({ getItem: key => saved[key] ?? null }), {
    overrides: roleColors({ ...legacyColors, clockNumber: '#ffee00', pausedBox: '#aa0000' }),
    background: { type: 'solid', value: '#003355' }
  })
  assert.deepEqual(readLegacyStorage({ getItem: () => null }), { overrides: {}, background: null })
})

test('an exported file is read: without colours only the background is known', () => {
  const custom = { type: 'custom', customCSS: 'background: teal' }
  assert.deepEqual(readLegacyExport({ theme: { backgroundSetting: custom } }), { overrides: {}, background: { type: 'custom', value: 'background: teal' } })
  assert.deepEqual(readLegacyExport({ theme: { paletteColors: { level: '#00ff00' } } }).overrides, roleColors({ ...legacyColors, level: '#00ff00' }))
  assert.deepEqual(readLegacyExport({}), { overrides: {}, background: null })
})

test('colour arithmetic', () => {
  assert.equal(toHex('abc'), '#aabbcc')
  assert.equal(toHex('nope'), null)
  assert.deepEqual(parseColor('rgba(255, 0, 0, .5)'), [255, 0, 0, 0.5])
  assert.equal(Math.round(contrast('#000', '#fff')), 21)
  assert.ok(contrast(blend('#ffffff08', '#000000'), '#000000') < 1.1)
  for (const fill of ['#777777', '#d46f00', '#0b5404', '#ffff00']) assert.ok(contrast(fill, readableOn(fill)) >= 4.5)
})
