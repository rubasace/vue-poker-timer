/* Rows taken out of a list that can be put back in any order, each beside the one it followed, and the level being played with them.
 * An index would not do: it is another row's as soon as something else goes, comes back or moves. */
import { toRaw } from 'vue'

/* A row is replaced by a copy each time a field of it changes, and ids can repeat (the levels the app starts with share one). So what a
 * row is known by goes from copy to copy. */
const marks = new WeakMap()
const NOBODY = Symbol('no row')
const markOf = row => {
  if (!row) return NOBODY
  const raw = toRaw(row)
  if (!marks.has(raw)) marks.set(raw, Symbol())
  return marks.get(raw)
}
/** A copy of a row with some fields changed, which is still that row. */
export function changed(row, fields) {
  const copy = { ...row, ...fields }
  marks.set(copy, markOf(row))
  return copy
}

/** `get()` gives `{ rows, current }` as they are now and `set({ rows, current })` takes what they become. */
export function trackRemovals(get, set) {
  let gone = []   // in the order they went

  /* Right after the nearest row that came before it; if none is left, right before the nearest that came after. */
  function placeFor({ order, mark, index }, now) {
    const at = order.indexOf(mark)
    for (let i = at - 1; i >= 0; i--) if (now.includes(order[i])) return now.indexOf(order[i]) + 1
    for (let i = at + 1; i < order.length; i++) if (now.includes(order[i])) return now.indexOf(order[i])
    return Math.min(index, now.length)
  }

  /** Call it with what PkBlindsTable emits on `remove`, before the row goes. Returns what puts it back. */
  function removed({ level, index, current }) {
    const now = get().rows.map(markOf)
    // Those already gone keep their place among the rest, or two neighbours could come back swapped.
    const order = [...now]
    for (const other of gone) order.splice(placeFor(other, order), 0, other.mark)
    const heir = now[index + 1] ?? now[index - 1] ?? NOBODY
    const it = { level, mark: now[index], index, order, heir: index === current ? heir : null }
    if (it.heir) for (const other of gone) if (other.heir === it.mark) other.heir = heir
    gone.push(it)
    return () => {
      const i = gone.indexOf(it)
      if (i < 0) return
      gone.splice(i, 1)
      const { rows, current: playing } = get()
      const now = rows.map(markOf)
      if (now.includes(it.mark)) return
      const place = placeFor(it, now)
      // It was being played, and nobody has moved on from the one that took its place.
      const back = it.heir === markOf(rows[playing])
      if (back) for (const earlier of gone.slice(0, i)) if (earlier.heir === it.heir) earlier.heir = it.mark
      set({ rows: [...rows.slice(0, place), level, ...rows.slice(place)], current: back ? place : playing >= place ? playing + 1 : playing })
    }
  }
  return { removed, forget: () => gone = [] }
}
