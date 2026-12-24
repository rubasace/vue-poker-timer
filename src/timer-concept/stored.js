/* A small object in the browser's storage, with whatever is not of its kind taken for the default: a page must open with anything there. */
import { useLocalStorage } from '@vueuse/core'

export const useStored = (key, defaults, read = found => Object.fromEntries(Object.entries(defaults).map(([name, value]) => [name, typeof found?.[name] === typeof value ? found[name] : value]))) =>
  useLocalStorage(key, defaults, {
    serializer: {
      read(text) {
        try {
          return read(JSON.parse(text))
        } catch {
          return defaults
        }
      },
      write: JSON.stringify
    }
  })
