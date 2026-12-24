/* What a person means by the number they typed, and what a field shows while they type it.
 *
 * On screen a number has its thousands apart, in the way of the browser's language; while the field has the focus it has none, so a digit
 * added or taken off never leaves a sign in the wrong place. What is typed or pasted is read the same in every language: 1.500 and 1,500
 * are fifteen hundred, 12.5 and 12,5 are twelve and a half. */
import { computed, nextTick, ref } from 'vue'

/** '12.5', '€1.250,50' or '1,250' to a number; null when there is none in it. With `whole`, the decimals are dropped.
 *  `shown`: its sign is the one the field wrote, which is always a decimal: 12.505 is a 5 added to 12.50. */
export function readNumber(text, whole = false, shown = false) {
  const clean = String(text).normalize('NFKC').replace(/[^\d.,-]/g, '')
  if (!/\d/.test(clean)) return null
  const minus = clean.startsWith('-') ? -1 : 1
  const digits = clean.replaceAll('-', '')
  const marks = digits.match(/[.,]/g) ?? []
  const at = Math.max(digits.lastIndexOf('.'), digits.lastIndexOf(','))
  let decimal = false
  if (new Set(marks).size === 2) decimal = true            // both signs: the last one is the decimal
  else if (marks.length === 1) {
    const grouped = /^[1-9]\d{0,2}[.,]\d{3}$/.test(digits)
    // A chip count has no thousandths: three digits or more after the sign are part of it (1,2500 is a 0 added to 1,250).
    decimal = shown || !grouped && !(whole && /^[1-9]\d*[.,]\d{3,}$/.test(digits))
  }
  const [units, rest] = decimal ? [digits.slice(0, at), digits.slice(at + 1)] : [digits, '']
  return minus * Number(`${units.replace(/\D/g, '') || 0}.${whole ? 0 : rest || 0}`) || 0
}

/** For the root of a Reka number field: `typed` are listeners to bind on it, `format` its format options. The arguments are getters:
 *  `shown` is the format while nobody is typing. Digits of other scripts are left to Reka, which knows them. */
export function useTypedNumber({ locale, whole, shown, value }) {
  const typing = ref(false)
  let own = false   // the sign in the text is still the field's own
  const signAt = input => input.value.search(/[.,]/)
  const plain = () => ({ useGrouping: false, maximumFractionDigits: whole() ? 0 : 2 })
  const cents = () => shown().style === 'currency' && !Number.isInteger(value() ?? 0)
  const format = computed(() => typing.value ? { ...plain(), ...cents() && { minimumFractionDigits: 2 } } : shown())

  /* Before Reka reads the text, it is written the one way Reka cannot take for something else. */
  function rewrite({ currentTarget }) {
    const input = currentTarget.querySelector('input')
    if (!typing.value || /[^\P{Nd}0-9]/u.test(input.value)) return
    const number = readNumber(input.value, whole(), own)
    if (number !== null) input.value = new Intl.NumberFormat(locale(), plain()).format(number)
  }
  const typed = {
    async onFocusin({ target }) {
      if (!(target instanceof HTMLInputElement)) return
      const all = target.value && target.selectionStart === 0 && target.selectionEnd === target.value.length
      typing.value = true
      await nextTick()
      own = signAt(target) >= 0
      if (all) target.select()   // the text has just changed, and the selection went with it
    },
    onBlurCapture: rewrite,
    onFocusout: () => typing.value = false,   // comes after blur, when Reka has read it
    onKeydownCapture: event => /^(Enter|Arrow(Up|Down)|Page(Up|Down))$/.test(event.key) && (rewrite(event), nextTick(() => own = signAt(event.target) >= 0)),
    // A button beside the number acts before the field loses the focus.
    onPointerdownCapture: event => event.target instanceof HTMLInputElement || rewrite(event),
    // Reka refuses a sign it does not expect here, without a word, and the digits after it are then read as something else.
    onBeforeinputCapture: event => {
      const { target, data } = event
      const at = signAt(target)
      if (target.selectionStart <= at && target.selectionEnd > at) own = false   // about to be written over
      if (data && !/\p{L}/u.test(data)) event.stopPropagation()
    },
    onInputCapture: ({ target, data }) => {
      if (signAt(target) < 0 || /[.,]/.test(data ?? '')) own = false   // gone, or come with what was typed or pasted
    }
  }
  return { typed, format }
}
