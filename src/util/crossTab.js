/** Runs fn while no other tab is running one with the same name. */
export const exclusively = async (name, fn) =>
    navigator.locks ? navigator.locks.request(name, fn) : fn()

export function readJson(storage, key) {
    try {
        return JSON.parse(storage.getItem(key))
    } catch {
        return null
    }
}
