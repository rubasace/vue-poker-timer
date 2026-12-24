import { onScopeDispose, watch } from 'vue'
import { trackRemovals } from './removals.js'
import { useToast } from './toast.js'

/** The Undo of PkBlindsTable: `<PkBlindsTable v-model="levels" v-model:current="current" @remove="offerUndo"/>` with
 *  `const offerUndo = useLevelUndo(levels, current)`, given the same two refs. Whatever the order they are undone in, each level goes back
 *  after the one it followed.
 *  Where the levels are a draft (a settings dialog), pass `{ while: open }`: when it turns false the Undos still waiting go with it. */
export function useLevelUndo(levels, current, { while: alive } = {}) {
  const toast = useToast()
  const { removed, forget } = trackRemovals(
    () => ({ rows: levels.value, current: current.value }),
    now => {
      levels.value = now.rows
      current.value = now.current
    }
  )
  let waiting = []
  function drop() {
    waiting.forEach(dismiss => dismiss())
    waiting = []
    forget()
  }
  if (alive) watch(alive, now => now || drop(), { flush: 'sync' })
  onScopeDispose(drop)
  return event => waiting.push(toast({ title: event.level.break ? 'Break removed' : 'Level removed', action: { label: 'Undo', run: removed(event) } }))
}
