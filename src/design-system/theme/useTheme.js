import { reactive, watch } from 'vue'
import { applyTheme } from './apply.js'
import { defaultTheme } from './themes.js'

/** A look kept in step with an element: change `look.theme`, `look.overrides` or `look.background` and it is applied.
 *  Where it is saved is the caller's business. */
export function useTheme(initial = {}, target = document.documentElement) {
  const look = reactive({ theme: defaultTheme, overrides: {}, background: null, ...initial })
  watch(look, value => applyTheme(target, value), { deep: true, immediate: true, flush: 'sync' })
  return look
}
