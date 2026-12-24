/* Reads the theme files as they ship and holds each to WCAG AA, pair by pair. `npm run test:design-system`; with
 * PK_REPORT=1 it prints every ratio. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { contrast, parseColor } from '../theme/color.js'
import { shades } from '../theme/grounds.js'
import { themes } from '../theme/themes.js'

const css = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const declarations = text => Object.fromEntries(
  [...text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--pk-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]))

const raw = declarations(css('../tokens/raw.css'))
const roles = declarations(css('../tokens/roles.css'))

function resolver(own) {
  const all = { ...raw, ...roles, ...own }
  return function resolve(value) {
    const name = value.match(/^var\((--pk-[\w-]+)\)$/)?.[1] ?? (value.startsWith('--') ? value : null)
    if (name) {
      assert.ok(all[name], `${name} is not defined`)
      return resolve(all[name])
    }
    const mix = value.match(/^color-mix\(in srgb, (.+) (\d+)%, (.+)\)$/)
    if (!mix) return value
    const [a, b] = [parseColor(resolve(mix[1])), parseColor(resolve(mix[3]))]
    return `rgb(${[0, 1, 2].map(i => a[i] * mix[2] / 100 + b[i] * (1 - mix[2] / 100)).join(', ')})`
  }
}

const surfaces = ['--pk-canvas', '--pk-surface', '--pk-surface-raised', '--pk-surface-sunken']
const text = ['--pk-ink', '--pk-ink-muted', '--pk-accent', '--pk-positive', '--pk-warning', '--pk-danger']
const stage = ['--pk-event-series', '--pk-event-name', '--pk-clock-level', '--pk-clock-digits', '--pk-clock-separator', '--pk-blinds-label',
  '--pk-blinds-value', '--pk-stat-label', '--pk-stat-value', '--pk-next-value', '--pk-state-urgent', '--pk-state-break', '--pk-clock-control',
  '--pk-clock-control-hover']
const pairs = [
  ...text.flatMap(ink => surfaces.map(ground => [ink, ground, 4.5])),
  ...stage.map(ink => [ink, '--pk-stage-bg', 4.5]),
  ...['accent', 'positive', 'warning', 'danger', 'state-paused', 'state-break', 'state-urgent'].map(c => [`--pk-on-${c}`, `--pk-${c}`, 4.5]),
  ['--pk-on-accent', '--pk-accent-hover', 4.5], ['--pk-on-accent', '--pk-accent-press', 4.5],
  ...['accent', 'positive', 'warning', 'danger'].map(c => [`--pk-${c}`, `--pk-${c}-tint`, 4.5]),
  ...['--pk-ink', '--pk-ink-muted'].map(ink => [ink, '--pk-accent-tint', 4.5]),
  // Shapes: a control's edge, the focus ring, the chips of the progress.
  ...surfaces.flatMap(ground => [['--pk-line-strong', ground, 3], ['--pk-focus', ground, 3]]),
  ['--pk-progress', '--pk-stage-bg', 3]
]

test('every theme file is listed, and every listed theme has a file', () => {
  const files = readdirSync(new URL('../themes', import.meta.url)).filter(f => f.endsWith('.css')).map(f => f.slice(0, -4))
  assert.deepEqual(files.sort(), themes.map(t => t.id).sort())
})

const required = Object.keys(declarations(css('../themes/hundred.css')))
for (const { id } of themes) {
  const own = declarations(css(`../themes/${id}.css`))
  test(`${id} sets every role a theme must`, () => {
    assert.deepEqual(required.filter(role => !own[role]), [])
    assert.deepEqual(Object.keys(own).filter(role => !required.includes(role) && !roles[role]), [])
  })
  test(`${id} passes WCAG AA`, () => {
    const resolve = resolver(own)
    const measured = pairs.map(([a, b, min]) => ({ a, b, min, ratio: contrast(resolve(a), resolve(b)) }))
    if (process.env.PK_REPORT) for (const m of measured) console.log(id, m.ratio.toFixed(1), m.min, m.a, 'on', m.b)
    assert.deepEqual(measured.filter(m => !(m.ratio >= m.min)).map(m => `${m.a} on ${m.b}: ${m.ratio?.toFixed(2)} < ${m.min}`), [])
  })
  test(`${id}: the last minute stands out from the running clock`, () => {
    const resolve = resolver(own)
    assert.ok(contrast(resolve('--pk-state-urgent'), resolve('--pk-clock-digits')) >= 1.9)
  })
}

test('no class of ours is a PrimeFlex utility, and nothing here uses Prime', () => {
  const root = new URL('..', import.meta.url)
  const files = readdirSync(root, { recursive: true }).filter(file => /\.(vue|js|css)$/.test(file))
  const text = files.map(file => readFileSync(new URL(file, root), 'utf8')).join('\n')
  assert.ok(files.length > 50)
  assert.doesNotMatch(text, /primevue|primeflex|primeicons|@primeuix|\bpi pi-/i)
  assert.doesNotMatch(text, /\bpt-/)
})

test('a gradient counts between its colours, but not across a hard edge', () => {
  const count = gradient => [shades(gradient).stops.length, shades(gradient).mixes.length]
  assert.deepEqual(count('linear-gradient(90deg, rgb(0, 0, 0), rgb(255, 255, 255))'), [2, 7])
  assert.deepEqual(count('linear-gradient(rgb(0, 0, 0) 50%, rgb(255, 255, 255) 50%)'), [2, 0])
  assert.deepEqual(count('repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.03) 0px, rgba(255, 255, 255, 0.03) 2px, rgba(0, 0, 0, 0) 2px, rgba(0, 0, 0, 0) 14px)'), [4, 0])
  assert.deepEqual(count('radial-gradient(circle at 30% 20%, rgb(0, 0, 0) 0%, 30%, rgb(9, 9, 9) 70%)'), [2, 7])
  assert.match(shades('linear-gradient(to right in hsl longer hue, rgb(255, 0, 0), rgb(0, 0, 255))').mixes[0], /^color-mix\(in hsl longer hue, /)
  assert.match(shades('linear-gradient(oklch(0.9 0 0), rgb(0, 0, 0))').mixes[0], /in oklab/)
})
