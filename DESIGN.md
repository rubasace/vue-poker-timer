# Design

The design system of Poker Clock: what it looks like, why, and how to work with it. It lives in `src/design-system`; see it live at
`/design-system.html` (`npm run dev`). The clock screen and the settings do not use it yet.

## The idea: a clock made of chips

Two people use this app. A player glances at a television from across a dim room. A director, at a laptop or a phone, fixes something in a
hurry. Both already know how to read a poker chip, so the system is built from one.

- **On its edge, a chip is a minute.** Under the clock is a rack with one chip for each minute left, cut in fives, the way a dealer cuts
  them to count. How much is left reads as a length, from further away than any digit.
- **From above, a chip is a theme.** Clay body, printed inlay, edge spots: the ground, the ink, the accents. The five themes are chips
  you could be handed, and picking one is picking a chip.
- **Numbers get narrower before they get smaller.** There is one typeface, Georama, because it has figures of equal width and a width axis
  from 62% to 150%. Height is what carries across a room, so a clock over an hour or blinds in the millions give up width first.

What follows from it:

- **Flat clay.** No glass, glow or gradient. In a dark room a surface rises by being lighter.
- **Round means chip.** Theme picker, switch thumb, round play button. Anything that merely holds something has a small corner.
- **A state is a word.** Paused, last minute and break are a plate with text, always in the same corner, plus a colour. Nothing depends
  on telling red from green, and pausing never covers the blinds.
- **Sentence case.** Capitals are slower to read, and the size already does the shouting.

## Tokens

| Layer | File | Who reads it | Who changes it |
|---|---|---|---|
| Raw values: palettes and spot colours | `tokens/raw.css` | Theme files only | Nobody, except to add a palette |
| Roles: colour | `themes/*.css`, `tokens/roles.css` | Components | Themes and people |
| Roles: type, space, shape, motion, stage sizes | `tokens/system.css` | Components | Nobody |

There is no third file of component tokens: a component that needs one keeps it private, as `--_name`.

### Colour roles

- **Surfaces:** `canvas` (the page, the stage), `surface` (cards, dialogs), `surface-raised` (menus, notices, buttons), `surface-sunken`
  (fields, wells).
- **Ink:** `ink`, `ink-muted`. Lines: `line` divides and carries no meaning; `line-strong` is a control's edge and has 3:1.
- **Accent:** the next step and what is chosen. `positive`, `warning`, `danger` are answers. Each has its `on-…` (what is written on
  it) and its `…-tint` (worked out).
- **The clock's states:** `state-paused`, `state-urgent`, `state-break`.
- **The stage:** `stage-bg`, `event-series`, `event-name`, `clock-level`, `clock-digits`, `clock-separator`, `blinds-label`,
  `blinds-value`, `next-value`, `stat-label`, `stat-value`, `progress`, `clock-control`, `clock-control-hover`. They exist because people
  can set each one today.
- **Focus** is the ink and cannot be overridden: an accent changed into the background would otherwise take the focus ring with it.

### Two scales

`--pt-text-*` is for the desk, in rem. `--pt-stage-*` is for the room, in `--pt-u`, which is 1% of the stage's width (19.2px at 1920). The
smallest text on the stage is 2.6 units. On a 55-inch television six metres away, that looks about as big as 12px text on a laptop. The
floors in rem are for a phone in the hand. Never mix the two scales in one component.

### Browsers

Container query units and `color-mix()` set the minimum: Chrome 111, Safari 16.4, Firefox 113. An older television browser needs a laptop
or a stick beside it.

## Themes

| Theme | For |
|---|---|
| Hundred (default) | A dim room. Today's black, orange, green and purple, made readable |
| Quarter | Green, without the brass |
| Nickel | Oxblood. Nothing can warn in red on red, so the last minute is yellow |
| Ten | Blue and yellow: the safest for colour vision and weak projectors |
| One | White, for daylight |

### Add one

1. Pick a chip: a body, an inlay and two spots. If its body is a new hue, add a palette to `tokens/raw.css`.
2. Copy `themes/hundred.css` to `themes/<id>.css`, change the selector to `[data-pt-theme="<id>"]`, and set every role it sets. Any role in
   `tokens/roles.css` may be set too.
3. Import it in `styles.css` and list it in `theme/themes.js`. The picker in the catalogue also wants its number, in `ThemeRack.vue`.
4. Run `npm run test:design-system`. It fails on a missing role, an unknown one, or any pair under WCAG AA. `PT_REPORT=1` prints the ratios.
5. Look at all four states in the catalogue. The last minute must stand out from the running clock without its plate.

## What people change

`theme/overrides.js` lists it: the fourteen colours of today, plus the accent, the last minute and the break. An override is an inline role on
the themed element, over the theme. `applyTheme` also works out what is written on it, and `hardToRead` names the ones that will not be seen
from a distance. It warns; it never refuses. The background paints the stage only, on its own layer, so panels stay readable.

```js
const look = useTheme({ theme: 'ten', overrides: { clockDigits: '#ffe08a' }, background: null })
look.theme = 'nickel'   // the override stays
```

### Nothing saved is lost

| Setting today | Role |
|---|---|
| `series` | `--pt-event-series` |
| `tournament` | `--pt-event-name` |
| `level` | `--pt-clock-level` |
| `clockNumber` | `--pt-clock-digits` |
| `clockSeparator` | `--pt-clock-separator` |
| `blindsTitle` | `--pt-blinds-label` |
| `blindsValue` | `--pt-blinds-value` |
| `infoTitle` | `--pt-stat-label` |
| `infoValue` | `--pt-stat-value` |
| `nextLevel` | `--pt-next-value` |
| `pausedBox` | `--pt-state-paused` |
| `decorationLines` | `--pt-progress` (the side lines become the rack) |
| `controls` | `--pt-clock-control` |
| `hover` | `--pt-clock-control-hover` |
| `backgroundSetting` (solid, gradient, custom CSS) | `--pt-stage-bg`, or a rule on the stage's ground for custom CSS |
| New level, new break and one minute sounds | Not visual: they stay in the store, set with `PtFileField` |

When the app adopts the system, `readLegacyStorage(localStorage)` gives `{ overrides, background }` for `useTheme`, and
`readLegacyExport(json)` does it for an exported file. Both only read. The current store writes all fourteen colours the first time it runs,
so a saved colour equal to its old default was never a choice and gives way to the theme; any other is kept.

## Which component

| To | Use | Not |
|---|---|---|
| Act | `PtButton`: one `primary` a region, `tonal` for what repeats, `secondary` beside a primary and for Cancel, `ghost` for quiet helpers, `danger` only to confirm | Two primaries |
| Act, in little room | `PtIconButton`, with its label | An icon with no name |
| Type | `PtTextField`; `PtNumberField` for money, chips, minutes | |
| Count by one, again and again | `PtStepper` | `PtNumberField` |
| Choose from two to four short things | `PtSegmented` | `PtSelect` |
| Choose from more | `PtSelect` | |
| Turn on, at once | `PtSwitch` | `PtCheckbox` |
| Tick, to take effect later or several together | `PtCheckbox` | `PtSwitch` |
| Split one panel | `PtTabs` | |
| Do a task apart | `PtDialog` | |
| Ask before what cannot be undone | `useConfirm` | A dialog for what can be undone: do it, and offer Undo in a toast |
| Say it was done | `useToast` | |
| Name an icon | `PtTooltip` | For anything needed: touch has no hover |
| Group | `PtCard` | A card in a card |
| Show a state in a word | `PtBadge` | |
| Set a colour, a sound, a file | `PtColorField`, `PtFileField` | |
| Edit the structure | `PtBlindsTable` | |

On the stage, all inside a `PtStage`: `PtClock` (title, state, `PtClockDigits`, `PtLevelProgress`), `PtBlinds`, `PtNextLevel`,
`PtNextBreak`, `PtStat`, `PtEventTitle`, and `PtFit` for any other line that must fit. They take props and know nothing of the stores.

Mount `PtConfirmHost` and `PtToaster` once, at the root. Menus, dialogs and tooltips are drawn at the end of `<body>`, so put the theme on
`<html>`, not on a part of the page.

## Keyboard, motion, touch

The hard behaviours (focus trap and return, typing to find an option, arrow keys, spin buttons) are Reka UI's, a Vue library without a
look of its own. A form dialog opens on its first field, a confirm on Cancel. In a stepper Tab goes from number to number and the arrows
change it; the two buttons are for the pointer. F8 goes to the notices.

With reduced motion nothing travels, the rack steps instead of draining, and colours still fade. On a touch screen controls grow to 40-56px.

## Where it came from

The craft of the controls and the motion is adapted from Sidevoice, and the way themes and overrides layer from Arao, both Apache-2.0. The
details and the notices are in `src/design-system/NOTICE.md`. The idea, the look, the clock pieces, the themes and the catalogue are this
app's own.
