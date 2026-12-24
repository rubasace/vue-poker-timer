import test from 'node:test'
import assert from 'node:assert/strict'
import { chipWorth, clockState, formatChips, formatClock } from '../clock/format.js'
import { readNumber } from '../components/number.js'

test('what a chip is worth comes from the planned length', () => {
  assert.deepEqual([5, 20, 60, 61, 90, 300, 301].map(minutes => chipWorth(minutes * 60)), [60, 60, 60, 300, 300, 300, 900])
})

test('a million is never written like a minute', () => {
  const short = (value, locale) => formatChips(value, { compactFrom: 1000, locale })
  assert.equal(short(1500000, 'en-GB'), '1.5M')
  assert.equal(short(150000, 'en-GB'), '150K')
  assert.equal(short(1500000, 'en-US'), '1.5M')
  assert.match(short(1500000, 'es-ES'), /^1,5\sM$/)
  assert.equal(formatChips(1250000, { compactFrom: 1000, digits: 3, locale: 'en-GB' }), '1.25M', 'blinds are never rounded')
  assert.equal(formatChips(1500000, { locale: 'en-GB' }), '1,500,000')
})

test('a number is read as it was meant, whichever sign it has', () => {
  for (const [text, locale, number] of [
    ['12.5', 'es-ES', 12.5], ['12,5', 'es-ES', 12.5], ['12,5', 'en-GB', 12.5], ['12.5', 'en-GB', 12.5],
    ['1.250', 'es-ES', 1250], ['1,250', 'en-GB', 1250], ['1.250', 'en-GB', 1.25], ['1.250.000', 'en-GB', 1250000],
    ['1.250,50', 'en-GB', 1250.5], ['1,250.50', 'es-ES', 1250.5], ['€7', 'en-GB', 7], ['-5', 'en-GB', -5], ['1250,5', 'es-ES', 1250.5], ['.5', 'es-ES', 0.5],
    ['', 'en-GB', null], ['abc', 'en-GB', null]
  ]) assert.equal(readNumber(text, locale), number, `${text} in ${locale}`)
})

test('the clock', () => {
  assert.equal(formatClock(4268), '1:11:08')
  assert.equal(formatClock(5002, { hours: false }), '83:22')
  assert.equal(clockState({ seconds: 48, onBreak: true }), 'urgent')
  assert.equal(clockState({ seconds: 48, paused: true }), 'paused')
})
