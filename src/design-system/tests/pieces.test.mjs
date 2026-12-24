import test from 'node:test'
import assert from 'node:assert/strict'
import { chipWorth, clockState, formatChips, formatClock, mostLeft } from '../clock/format.js'
import { readNumber } from '../components/number.js'
import { onTop, push } from '../components/toast.js'

test('what a chip is worth comes from the planned length', () => {
  assert.deepEqual([5, 20, 60, 61, 90, 300, 301].map(minutes => chipWorth(minutes * 60)), [60, 60, 60, 300, 300, 300, 900])
})

test('time taken back takes its chips, and the next level starts with its own', () => {
  const run = steps => steps.map(([seconds, added = 0, duration = 1200]) => ({ seconds, added, duration }))
    .reduce(({ most, before }, now) => ({ most: before ? mostLeft(most, now, before) : now.seconds, before: now }), {}).most
  assert.equal(run([[1200], [1260], [1259], [1258]]), 1260, 'added past the plan, and running')
  assert.equal(run([[1200], [1260], [1259], [1199]]), 1200, 'taken back')
  assert.equal(run([[1200], [1260, 60], [1200, 0]]), 1200)
  assert.equal(run([[1190], [1250, 60], [1249, 60], [1189, 0]]), 1189, 'taken back, saying so')
  assert.equal(run([[1200], [1320], [1319], [1200]]), 1200, 'the next level')
  assert.equal(run([[1200], [1320], [400], [1199]]), 1199, 'the next level, seen a second late')
  assert.equal(run([[1200], [1320], [0], [599, 0, 600]]), 599)
})

test('a million is never written like a minute', () => {
  const short = (value, locale) => formatChips(value, { compactFrom: 1000, locale })
  assert.equal(short(1500000, 'en-GB'), '1.5M')
  assert.equal(short(150000, 'en-GB'), '150K')
  assert.equal(short(1500000, 'en-US'), '1.5M')
  assert.equal(short(1500000, 'es-ES'), '1,5M', 'the letters are the same everywhere')
  assert.equal(short(50000, 'es-ES'), '50K')
  assert.equal(short(999960, 'en-GB'), '1M')
  const exact = value => formatChips(value, { compactFrom: 1000, exact: true, locale: 'en-GB' })
  assert.deepEqual([1250000, 1125000, 12500, 12345, 500].map(exact), ['1.25M', '1,125K', '12.5K', '12,345', '500'], 'blinds are never rounded')
  assert.equal(formatChips(1500000, { locale: 'en-GB' }), '1,500,000')
})

test('a number is read as it was meant, whatever the language', () => {
  for (const [text, number] of [
    ['12.5', 12.5], ['12,5', 12.5], ['€12.50', 12.5], ['12,50 €', 12.5], ['1250,5', 1250.5], ['.5', 0.5], ['0.125', 0.125], ['0,125', 0.125],
    ['1.500', 1500], ['1,500', 1500], ['25.000', 25000], ['1 500', 1500], ['1.250.000', 1250000], ['1,250,000', 1250000],
    ['1.500,50', 1500.5], ['1,500.50', 1500.5], ['1.250.000,5', 1250000.5], ['€7', 7], ['-5', -5], ['0', 0], ['', null], ['abc', null]
  ]) assert.equal(readNumber(text), number, text)
})

test('digits added to the amount a field shows leave its decimal sign alone', () => {
  assert.equal(readNumber('12.505', false, true), 12.505)
  assert.equal(readNumber('12,505', false, true), 12.505)
  assert.equal(readNumber('1,500.50', false, true), 1500.5)
  assert.equal(readNumber('12.505'), 12505)
})

test('a whole number has no decimals', () => {
  for (const [text, number] of [
    ['12.5', 12], ['12,50', 12], ['1.500', 1500], ['1,500.50', 1500], ['1,2500', 12500], ['25,0000', 250000], ['0.125', 0], ['1250', 1250], ['', null]
  ]) assert.equal(readNumber(text, true), number, text)
})

test('the clock', () => {
  assert.equal(formatClock(4268), '1:11:08')
  assert.equal(formatClock(5002, { hours: false }), '83:22')
  assert.equal(clockState({ seconds: 48, onBreak: true }), 'urgent')
  assert.equal(clockState({ seconds: 48, paused: true }), 'paused')
})

test('the newest notice is always seen, and no Undo or error is lost', () => {
  const list = []
  const say = (id, more) => push(list, { id, ...more })
  const undo = { action: {} }
  const seen = () => onTop(list).map(toast => toast.id)
  for (const id of [1, 2, 3]) say(id, undo)
  say('saved')
  assert.deepEqual(seen(), [2, 3, 'saved'])
  say('error', { tone: 'danger' })
  assert.deepEqual(seen(), [2, 3, 'error'])
  for (const id of [4, 5, 6, 7, 8, 9]) say(id, undo)
  assert.deepEqual(seen(), ['error', 8, 9])
  assert.deepEqual(list.map(toast => toast.id), [1, 2, 3, 'error', 4, 5, 6, 7, 8, 9])
})
