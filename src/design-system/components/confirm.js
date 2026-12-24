import { shallowRef } from 'vue'

/** The question on screen, for PkConfirmHost. */
export const question = shallowRef(null)

/** `if (await confirm({ title, description, action, destructive })) …`. Resolves to false when it is called off. */
export function useConfirm() {
  return options => new Promise(resolve => {
    question.value?.answer(false)
    question.value = { action: 'Continue', cancel: 'Cancel', destructive: false, ...options, answer: resolve }
  })
}
