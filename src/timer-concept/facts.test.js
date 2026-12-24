import {describe, expect, it} from 'vitest'
import {moments} from './demo.js'
import {ahead, places, prizeRows, readPrizes, secondsToEndOf} from './facts.js'

const levels = [{minutes: 20}, {minutes: 20}, {break: true, minutes: 15}, {minutes: 30}]

describe('late registration', () => {
    it('counts to the end of a level, breaks on the way included', () => {
        const at = {levels, index: 0, seconds: 300}
        expect(secondsToEndOf(1, at)).toBe(300)
        expect(secondsToEndOf(2, at)).toBe(1500)
        expect(secondsToEndOf(3, at)).toBe(300 + 1200 + 900 + 1800)
    })
    it('can take in the break after the level', () => {
        expect(secondsToEndOf(2, {levels, index: 1, seconds: 60}, true)).toBe(60 + 900)
        expect(secondsToEndOf(2, {levels, index: 2, seconds: 60}, true)).toBe(60)
        expect(secondsToEndOf(1, {levels, index: 0, seconds: 60}, true)).toBe(60)
    })
    it('is over once the level is, and unknown past the structure', () => {
        expect(secondsToEndOf(1, {levels, index: 1, seconds: 10})).toBeNull()
        expect(secondsToEndOf(2, {levels, index: 2, seconds: 10})).toBeNull()
        expect(secondsToEndOf(9, {levels, index: 0, seconds: 10})).toBeNull()
    })
})

describe('prizes', () => {
    it('reads one a line, and several equal ones', () => {
        expect(readPrizes('1.250\n800\n\n3-5: 1,000')).toEqual({amounts: [1250, 800, 1000, 1000, 1000], wrong: []})
        expect(readPrizes(undefined)).toEqual({amounts: [], wrong: []})
    })
    it('reads them as people write them', () => {
        const one = line => readPrizes(line).amounts[0]
        for (const line of ['500', '500€', '500 €', '€500', '€ 500', 'EUR 500', '500 EUR', '1st 500', '1st: €500', '1: 500', '1. 500', '1) 500', '1º 500']) expect(one(line), line).toBe(500)
        expect(['12,50', '12.50 €', '500.50', '1 500', '1.500', '1,500', '1.250,50', '1,000,000'].map(one)).toEqual([12.5, 12.5, 500.5, 1500, 1500, 1500, 1250.5, 1000000])
        expect(readPrizes('1st 500\n2nd 300\n3rd-4th 100\n5–6 50').amounts).toEqual([500, 300, 100, 100, 50, 50])
        for (const line of ['1.5K', '500 30', '2nd 500', '-50', '1st', '0']) expect(readPrizes(line).wrong, line).toEqual([line])
    })
    it('says which lines it cannot read, and does not guess', () => {
        expect(readPrizes('500\nfirst\n7-9: 20\n300')).toEqual({amounts: [500, 300], wrong: ['first', '7-9: 20']})
    })
    it('lists only what is still to be won, with the next one marked', () => {
        const amounts = [500, 300, 200, 100, 100, 100]
        expect(prizeRows(amounts, 20)).toHaveLength(4)
        expect(prizeRows(amounts, 20).some(row => row.next)).toBe(false)
        expect(prizeRows(amounts, 5).at(-1)).toEqual({from: 4, to: 5, amount: 100, next: true})
        expect(prizeRows(amounts, 2)).toEqual([{from: 1, to: 1, amount: 500}, {from: 2, to: 2, amount: 300, next: true}])
    })
    it('keeps the first and the last when there is not room', () => {
        const rows = prizeRows([9, 8, 7, 6, 5], 5, 3)
        expect(rows.map(row => row.from)).toEqual([1, 2, 5])
        expect(rows.at(-1)).toMatchObject({next: true, skipped: true})
    })
    it('names the places', () => {
        expect([1, 2, 3, 4, 11, 21, 112].map(n => places({from: n, to: n}))).toEqual(['1st', '2nd', '3rd', '4th', '11th', '21st', '112th'])
        expect(places({from: 4, to: 6})).toBe('4–6th')
    })
})

it('has a demo whose prizes add up to its pool', () => {
    for (const {info, entries} of [...new Set(moments.map(moment => moment.of))]) {
        const of = moments.find(moment => moment.of.info === info).of
        const pool = info.entryFee * entries.entries + info.reentryFee * entries.reentries + info.addonFee * entries.addons
        expect(readPrizes(of.prizes)).toMatchObject({wrong: []})
        expect(readPrizes(of.prizes).amounts.reduce((sum, amount) => sum + amount)).toBe(pool)
    }
})

it('numbers the levels ahead as the players do', () => {
    expect(ahead(levels, 0, 3).map(level => level.number)).toEqual([2, null, 3])
})
