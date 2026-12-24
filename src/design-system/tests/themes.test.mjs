/* Reads the theme files as they ship and holds each to WCAG AA, pair by pair. `npm run test:design-system`; with
 * PT_REPORT=1 it prints every ratio. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { contrast, parseColor } from '../theme/color.js'
import { themes } from '../theme/themes.js'

const css = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const declarations = text => Object.fromEntries(
  [...text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--pt-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]))

const raw = declarations(css('../tokens/raw.css'))
const roles = declarations(css('../tokens/roles.css'))

function resolver(own) {
  const all = { ...raw, ...roles, ...own }
  return function resolve(value) {
    const name = value.match(/^var\((--pt-[\w-]+)\)$/)?.[1] ?? (value.startsWith('--') ? value : null)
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

const surfaces = ['--pt-canvas', '--pt-surface', '--pt-surface-raised', '--pt-surface-sunken']
const text = ['--pt-ink', '--pt-ink-muted', '--pt-accent', '--pt-positive', '--pt-warning', '--pt-danger']
const stage = ['--pt-event-series', '--pt-event-name', '--pt-clock-level', '--pt-clock-digits', '--pt-clock-separator', '--pt-blinds-label',
  '--pt-blinds-value', '--pt-stat-label', '--pt-stat-value', '--pt-next-value', '--pt-state-urgent', '--pt-state-break', '--pt-clock-control',
  '--pt-clock-control-hover']
const pairs = [
  ...text.flatMap(ink => surfaces.map(ground => [ink, ground, 4.5])),
  ...stage.map(ink => [ink, '--pt-stage-bg', 4.5]),
  ...['accent', 'positive', 'warning', 'danger', 'state-paused', 'state-break', 'state-urgent'].map(c => [`--pt-on-${c}`, `--pt-${c}`, 4.5]),
  ['--pt-on-accent', '--pt-accent-hover', 4.5], ['--pt-on-accent', '--pt-accent-press', 4.5],
  ...['accent', 'positive', 'warning', 'danger'].map(c => [`--pt-${c}`, `--pt-${c}-tint`, 4.5]),
  ...['--pt-ink', '--pt-ink-muted'].map(ink => [ink, '--pt-accent-tint', 4.5]),
  // Shapes: a control's edge, the focus ring, the chips of the progress.
  ...surfaces.flatMap(ground => [['--pt-line-strong', ground, 3], ['--pt-focus', ground, 3]]),
  ['--pt-progress', '--pt-stage-bg', 3]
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
    if (process.env.PT_REPORT) for (const m of measured) console.log(id, m.ratio.toFixed(1), m.min, m.a, 'on', m.b)
    assert.deepEqual(measured.filter(m => !(m.ratio >= m.min)).map(m => `${m.a} on ${m.b}: ${m.ratio?.toFixed(2)} < ${m.min}`), [])
  })
}
