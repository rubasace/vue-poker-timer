import test from 'node:test'
import assert from 'node:assert/strict'
import { effectScope, ref } from 'vue'
import { toasts } from '../components/toast.js'
import { useLevelUndo } from '../components/undo.js'
import { changed, trackRemovals } from '../components/removals.js'

const table = (names, current = -1) => {
  // Every id the same, as in the levels the app starts with.
  const now = { rows: names.split('').map(name => ({ id: 1, name })), current }
  const { removed, forget } = trackRemovals(() => now, next => Object.assign(now, next))
  return {
    now, forget,
    /* What PkBlindsTable does. */
    remove(name) {
      const index = now.rows.findIndex(row => row.name === name)
      const undo = removed({ level: now.rows[index], index, current: now.current })
      if (index < now.current || (index === now.current && index === now.rows.length - 1)) now.current--
      now.rows = now.rows.filter((_, i) => i !== index)
      return undo
    },
    order: () => now.rows.map(row => row.name).join(''),
    playing: () => now.rows[now.current]?.name
  }
}
const orders = list => list.length < 2 ? [list] : list.flatMap((item, i) => orders(list.filter((_, j) => j !== i)).map(rest => [item, ...rest]))

test('levels undone in any order go back where they were, the one being played too', () => {
  for (const gone of [...orders(['B', 'C', 'D']), ...orders(['A', 'B', 'E']), ...orders(['A', 'C', 'E']), ...orders(['A', 'B', 'C', 'D', 'E'])]) {
    for (const back of orders(gone)) for (const playing of [0, 2, 4]) {
      const t = table('ABCDE', playing)
      const undo = Object.fromEntries(gone.map(name => [name, t.remove(name)]))
      back.forEach(name => undo[name]())
      const what = `removed ${gone}, undone ${back}, playing ${'ABCDE'[playing]}`
      assert.equal(t.order(), 'ABCDE', what)
      assert.equal(t.playing(), 'ABCDE'[playing], what)
    }
  }
})

test('a level goes back after the one it followed, though that one was moved and edited', () => {
  const t = table('ABCD', 0)
  const undo = t.remove('C')
  const [a, b, d] = t.now.rows
  t.now.rows = [a, d, changed(b, { minutes: 30 })]
  undo()
  assert.equal(t.order(), 'ADBC')
})

test('the level being played is not taken back if the clock has moved on', () => {
  const t = table('ABCD', 1)
  const undo = t.remove('B')
  t.now.current = 2
  undo()
  assert.deepEqual([t.order(), t.playing()], ['ABCD', 'D'])
})

test('an Undo works once, and not at all when the draft is gone', () => {
  const t = table('ABC')
  const undo = t.remove('B')
  undo()
  undo()
  assert.equal(t.order(), 'ABC')
  const late = t.remove('A')
  t.forget()
  late()
  assert.equal(t.order(), 'BC')
})

test('clearing the structure withdraws the Undos waiting, and the next ones work', () => {
  const [a, b] = [{ id: 1 }, { id: 2 }]
  const [levels, current, standing] = [ref([a, b]), ref(0), ref(true)]
  const offerUndo = effectScope().run(() => useLevelUndo(levels, current, { while: standing }))
  offerUndo({ level: a, index: 0, current: 0 })
  standing.value = false
  levels.value = []
  standing.value = true
  assert.deepEqual(toasts.map(toast => toast.open), [false])
  toasts[0].action.run()
  assert.equal(levels.value.length, 0)
  levels.value = [b]
  offerUndo({ level: b, index: 0, current: 0 })
  levels.value = []
  toasts[1].action.run()
  assert.equal(levels.value.length, 1)
})
