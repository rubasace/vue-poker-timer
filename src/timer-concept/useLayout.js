/* The layout on screen: saved, in step between tabs, and with a way back from every change. */
import { computed, shallowRef } from 'vue'
import { samplePrizes, sampleRegistration, sampleText } from './demo.js'
import { clean, fromPreset, leftOver, typedIn } from './layout.js'
import { useStored } from './stored.js'
import { isDemo } from './tournament.js'

// Apart for the demo: the prizes typed there are not those of a real tournament.
const KEY = isDemo ? 'poker-clock-concept-demo-layout' : 'poker-clock-concept-layout'
const samples = isDemo ? { prizes: [{ places: samplePrizes[0] }], registration: [sampleRegistration], text: [{ text: sampleText }] } : {}
const first = () => fromPreset('home', { typed: samples })

const saved = useStored(KEY, first(), found => clean(found) ?? first())
const past = shallowRef([])
let lastTag = null

/** `tag` joins changes that are one to whoever makes them, like the letters of a word. */
function change(next, tag = null) {
  if (!tag || tag !== lastTag) past.value = [...past.value.slice(-49), saved.value]
  lastTag = tag
  saved.value = { ...saved.value, ...next }
}

export function useLayout() {
  return {
    layout: saved,
    canUndo: computed(() => past.value.length > 0),
    undo() {
      const before = past.value.at(-1)
      if (!before) return
      past.value = past.value.slice(0, -1)
      lastTag = null
      saved.value = before
    },
    setSections: (sections, tag) => sections !== saved.value.sections && change({ sections, preset: null, typed: leftOver(saved.value, sections) }, tag),
    setCore: core => change({ core: { ...saved.value.core, ...core } }),
    usePreset: id => change(fromPreset(id, { core: saved.value.core, typed: typedIn(saved.value) })),
    reset: () => change(first()),
    /** Not a change of whoever edits: the demo's own prizes follow the moment shown. */
    setSamplePrizes(places) {
      const swap = options => samplePrizes.includes(options?.places) ? { ...options, places } : options
      saved.value = {
        ...saved.value, typed: { ...saved.value.typed, prizes: (saved.value.typed.prizes ?? []).map(swap) },
        sections: saved.value.sections.map(section => section.type === 'prizes' ? { ...section, options: swap(section.options) } : section)
      }
    }
  }
}
