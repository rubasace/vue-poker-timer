/* What a person means by the number they typed. A comma or a point used the way another language uses it is still a decimal sign: 12.5 in
 * Spanish is twelve and a half, not 125. Only a well formed group (1.250, 1,250,000) is read as one. */
const signs = locale => {
  const parts = new Intl.NumberFormat(locale, { useGrouping: 'always' }).formatToParts(12345.6)
  const of = kind => parts.find(({ type }) => type === kind)?.value
  return { decimal: of('decimal'), group: of('group') }
}

/** '12.5', '€1.250,50' or '1,250' to a number; null when there is none in it. */
export function readNumber(text, locale) {
  const { decimal } = signs(locale)
  const clean = String(text).normalize('NFKC').replace(/[^\d.,-]/g, '')
  if (!/\d/.test(clean)) return null
  const minus = clean.startsWith('-') ? -1 : 1
  const digits = clean.replaceAll('-', '')
  const [point, comma] = [digits.lastIndexOf('.'), digits.lastIndexOf(',')]
  let mark = null
  if (point >= 0 && comma >= 0) mark = point > comma ? '.' : ','          // both: the last one is the decimal
  else if (point >= 0 || comma >= 0) {
    const used = point >= 0 ? '.' : ','
    const grouped = /^\d{1,3}([.,]\d{3})+$/.test(digits)
    const once = digits.indexOf(used) === digits.lastIndexOf(used)
    if (once && (used === decimal || !grouped)) mark = used
  }
  const at = mark ? digits.lastIndexOf(mark) : digits.length
  return minus * Number(`${digits.slice(0, at).replace(/\D/g, '') || 0}.${digits.slice(at).replace(/\D/g, '') || 0}`)
}

/** Listeners for whatever contains a Reka number input: they rewrite what was typed, before Reka reads it, as this language writes it.
 *  Digits of other scripts are left to Reka, which knows them. */
export function typedNumber(locale) {
  const rewrite = event => {
    const input = event.target
    if (!(input instanceof HTMLInputElement) || /[^\P{Nd}0-9]/u.test(input.value)) return
    const number = readNumber(input.value, locale())
    if (number !== null) input.value = new Intl.NumberFormat(locale(), { useGrouping: false, maximumFractionDigits: 10 }).format(number)
  }
  return {
    onBlurCapture: rewrite,
    onKeydownCapture: event => /^(Enter|Arrow(Up|Down)|Page(Up|Down))$/.test(event.key) && rewrite(event),
    // Reka refuses a sign it does not expect here, without a word, and the digits after it are then read as something else.
    onBeforeinputCapture: event => event.data && !/\p{L}/u.test(event.data) && event.stopPropagation()
  }
}
