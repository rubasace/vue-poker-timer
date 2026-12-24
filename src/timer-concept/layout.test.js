import {describe, expect, it} from 'vitest'
import {clean, fromPreset, inSlot, leftOver, newSection, place, presets, step, typedIn} from './layout.js'
import {read} from './sections.js'

const list = [['a', 'left'], ['b', 'left'], ['c', 'right']].map(([id, slot]) => ({id, type: 'players', slot, options: {}}))
const show = (sections) => ['left', 'right', 'bottom'].map(slot => inSlot(sections, slot).map(section => section.id).join('')).join('|')

describe('moving sections', () => {
    it('steps within a slot, into the next one, and stops at the ends', () => {
        const down = step(list, 'a', 1)
        expect(show(down)).toBe('ba|c|')
        expect(show(step(down, 'a', 1))).toBe('b|ac|')
        expect(show(step(list, 'c', 1))).toBe('ab||c')
        expect(show(step(list, 'c', -1))).toBe('abc||')
        expect(step(list, 'a', -1)).toBe(list)
        expect(step(step(list, 'c', 1), 'c', 1)).toHaveLength(3)
    })
    it('drops before another one, at the end, or where it was', () => {
        expect(show(place(list, 'c', 'left', 'a'))).toBe('cab||')
        expect(show(place(list, 'a', 'bottom'))).toBe('b|c|a')
        expect(place(list, 'a', 'left', 'a')).toBe(list)
    })
})

describe('layouts', () => {
    const layoutOf = (...sections) => ({preset: null, sections, core: {}, typed: {}})
    it('keep what somebody typed', () => {
        const typed = typedIn(layoutOf(newSection('prizes', 'left', {places: '50', max: 4})))
        expect(typed).toEqual({prizes: [{places: '50'}]})
        const prizes = fromPreset('final', {typed}).sections.find(section => section.type === 'prizes')
        expect(prizes.options).toEqual({places: '50', max: 9})
    })
    it('keep every own text, there and back', () => {
        const mine = layoutOf(newSection('text', 'left', {text: 'one'}), newSection('text', 'bottom', {text: 'two'}))
        const home = fromPreset('home', {typed: typedIn(mine)})
        expect(home.typed.text).toHaveLength(2)
        const club = fromPreset('club', {typed: typedIn(home)})
        expect(club.sections.filter(section => section.type === 'text').map(section => section.options.text)).toEqual(['one', 'two'])
        expect(club.typed.text).toBeUndefined()
    })
    it('keep removed prizes for when they are added again, not every letter', () => {
        const layout = layoutOf(newSection('prizes', 'left', {places: '50'}), newSection('text', 'left', {text: 'one'}))
        const typing = [{...layout.sections[0], options: {places: '500', max: 6}}, layout.sections[1]]
        expect(leftOver(layout, typing)).toEqual({})
        const typed = leftOver(layout, [])
        expect(typed).toEqual({prizes: [{places: '50'}]})
        expect(leftOver({...layout, sections: [], typed}, [newSection('prizes', 'left', {places: '50'})])).toEqual({prizes: []})
    })
    it('are all drawable, and what comes from storage too', () => {
        for (const {id} of presets) {
            const layout = fromPreset(id)
            expect(clean(JSON.parse(JSON.stringify(layout)))).toEqual(layout)
        }
    })
    it('drop what this version does not know', () => {
        const saved = {sections: [null, {type: 'gone', slot: 'left'}, {type: 'players', slot: 'top'}, {id: 'x', type: 'structure', slot: 'left', options: {count: 'many', odd: 1}}, {id: 'x', type: 'text', slot: 'left'}]}
        const {sections, core} = clean(saved)
        expect(sections.map(section => section.options)).toEqual([{count: 4}, {text: ''}])
        expect(new Set(sections.map(section => section.id)).size).toBe(2)
        expect(core.title).toBe(true)
        expect(clean({sections: [{type: 'constructor', slot: 'left'}, {type: 'players', slot: 'toString'}]}).sections).toEqual([])
        const odd = clean({preset: 7, core: {title: 'no', short: false}, sections: [{type: 'stat', slot: 'left', options: {label: 'Bounty', value: 50}}, {type: 'prizes', slot: 'left', options: {max: '4', places: null}}, {type: 'structure', slot: 'left', options: {count: 1e9}}], typed: {text: {text: 'old way'}, stat: 'x', constructor: {}, prizes: [null]}})
        expect(odd.sections.map(section => section.options)).toEqual([{label: 'Bounty', value: '50'}, {places: '', max: 4}, {count: 4}])
        expect(odd).toMatchObject({preset: null, core: {title: true, hours: false, short: false}, typed: {text: [{text: 'old way'}]}})
        expect(Object.keys(odd.typed)).toEqual(['text'])
        expect(clean('x')).toBeNull()
        expect(clean({})).toBeNull()
    })
})

describe('a section', () => {
    const empty = {levels: [], index: 0, number: 0, seconds: 0, entries: 0, remaining: 0, totalChips: 0, prizePool: {amount: 0}, currency: 'EUR', now: new Date(), breakIn: 0}
    it('is not on the screen without data', () => {
        for (const type of ['players', 'average', 'nextBreak', 'prizePool', 'prizes', 'registration', 'returns', 'totalChips', 'buyIn', 'structure', 'stat', 'text']) {
            expect(read(newSection(type, 'left'), empty), type).toBeNull()
        }
        expect(read(newSection('time', 'left'), empty)).not.toBeNull()
    })
    it('gives the average in the blinds being played', () => {
        const game = {...empty, remaining: 2, totalChips: 139130, bigBlind: 800}
        expect(read(newSection('average', 'left'), game).sub).toBe('87 BB')
        expect(read(newSection('average', 'left', {as: 'blinds'}), game).value).toBe('87 BB')
    })
    it('writes a wait over an hour in hours, and keeps the minutes and seconds under it', () => {
        const next = breakIn => read(newSection('nextBreak', 'left'), {...empty, breakIn, breakMinutes: 15})
        expect(next(17130)).toMatchObject({value: '4:45', note: 'h'})
        expect(next(3599)).toMatchObject({value: '59:59'})
    })
})
