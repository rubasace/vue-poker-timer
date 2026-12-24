/* Which tournament this page shows, decided before any store reads a thing.
 *
 * The stores keep everything in localStorage under fixed names. The demo keeps its own copy: here those names get a prefix on the way in
 * and out, so the demo runs the real stores, saves and stays in step between tabs, and cannot touch a tournament of this browser.
 * Imported first by main.js. */
const OWN = 'vue-poker-timer-'
const DEMO = 'poker-clock-concept-demo/'

const saved = key => {
  try {
    return JSON.parse(localStorage.getItem(OWN + key))
  } catch {
    return null
  }
}
/** The app writes its defaults as soon as it opens, so keys alone prove nothing: a tournament is one that was started or has players. */
export const hasSaved = [saved('clock')?.startTime, saved('tournament-start-time'), saved('entries')].some(Boolean)

const asked = new URLSearchParams(location.search).get('tournament')
export const isDemo = asked ? asked === 'demo' : !hasSaved

/** Reads what the current clock saved, past the demo's prefix. */
export const realStorage = { getItem: Storage.prototype.getItem.bind(localStorage) }

if (isDemo) {
  for (const name of ['getItem', 'setItem', 'removeItem']) {
    const plain = Storage.prototype[name]
    Storage.prototype[name] = function (key, ...rest) {
      return plain.call(this, this === localStorage && String(key).startsWith(OWN) ? DEMO + key : key, ...rest)
    }
  }
  // Registered before any store's listener: news of the real tournament stops here, and the demo's arrives under the name it expects.
  window.addEventListener('storage', event => {
    if (!event.isTrusted) return
    if (event.key?.startsWith(OWN)) event.stopImmediatePropagation()
    else if (event.key?.startsWith(DEMO)) {
      window.dispatchEvent(new StorageEvent('storage', {
        key: event.key.slice(DEMO.length), oldValue: event.oldValue, newValue: event.newValue, storageArea: event.storageArea, url: event.url
      }))
    }
  })
}

export function openTournament(which) {
  location.search = `?tournament=${which}`
}
