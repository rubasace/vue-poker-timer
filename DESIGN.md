# Design

The design system of Poker Clock: what it looks like, why, and how to work with it. It lives in `src/design-system`. The clock screen and
the settings do not use it yet.

It replaces PrimeVue, PrimeFlex and PrimeIcons: nothing here uses them, and the app drops them as it adopts these components. Everything is
prefixed `Pk` (components), `pk-` (classes) and `--pk-` (tokens), which none of the three uses, so both can be on one screen meanwhile.

## See it

The catalogue is an internal page. It is not in the clock's build, so it never reaches production.

| | |
|---|---|
| `npm run dev` | Serves it at `/internal/design-system.html` |
| `npm run build:internal` | Builds every internal page into `dist-internal/`, at the same addresses, without the service worker: a folder to serve privately |
| `npm run preview:internal` | Serves that folder on this machine |

The other page there is `/internal/timer-concept.html`, a first concept of the new clock screen (`src/timer-concept`): these pieces on the real
stores, with sections to choose and place. It is a proposal, and nothing here depends on it.

To add an internal page, put its `.html` in `internal/`, with its script as `/src/…`. Nothing else has to know.

## The idea: a clock made of chips

Two people use this app. A player glances at a television from across a dim room. A director, at a laptop or a phone, fixes something in a
hurry. Both already know how to read a poker chip, so the system is built from one.

- **From the side, a chip is a minute.** Under the clock are the minutes left, in piles of five, the way a dealer cuts chips to count them.
  How much is left reads as a length, from further away than any digit. A chip has one size: a short level has fewer, not wider ones.
- **From above, a chip is a theme.** Clay body, printed inlay, edge spots: the ground, the ink, the accents. The five themes are chips
  you could be handed, and picking one is picking a chip.
- **Numbers get narrower before they get smaller.** There is one typeface, Georama, because it has figures of equal width and a width axis
  from 62% to 150%. Height is what carries across a room, so a clock over an hour or blinds in the millions give up width first.

What follows from it:

- **Flat clay.** No glass, glow or gradient. In a dark room a surface rises by being lighter.
- **Round means chip.** Theme picker, switch thumb, round play button. Anything that merely holds something has a small corner.
- **A state is a word.** Paused, last minute and break are a plate with text, always in the same corner, plus a colour. Nothing depends
  on telling red from green, and pausing never covers the blinds.
- **Facts have ranks.** The time and the blinds first, then the next level, then the rest, smaller and quieter. On a break nobody plays the
  current blinds, so the time to be back and the next blinds take their place.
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

`--pk-text-*` is for the desk, in rem. `--pk-stage-*` is for the room, in `--pk-u`, which is 1% of the stage's width (19.2px at 1920). The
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
| Nickel | Oxblood. Nothing can warn in red on red, and yellow is too near the digits' own white, so the last minute is flame orange |
| Ten | Blue and yellow: the safest for colour vision and weak projectors |
| One | White, for daylight |

### Add one

1. Pick a chip: a body, an inlay and two spots. If its body is a new hue, add a palette to `tokens/raw.css`.
2. Copy `themes/hundred.css` to `themes/<id>.css`, change the selector to `[data-pk-theme="<id>"]`, and set every role it sets. Any role in
   `tokens/roles.css` may be set too.
3. Import it in `styles.css` and list it in `theme/themes.js`. `PkThemePicker` also wants its number.
4. Run `npm run test:design-system`. It fails on a missing role, an unknown one, or any pair under WCAG AA, and a last minute too like the running clock. `PK_REPORT=1` prints the ratios.
5. Look at all four states in the catalogue. The last minute must stand out from the running clock without its plate.

## What people change

`theme/overrides.js` lists it: the fourteen colours of today, plus the accent, the last minute and the break. An override is an inline role on
the themed element, over the theme. `applyTheme` also works out what is written on it. The background paints the stage only, on its own
layer, so panels stay readable.

`hardToRead(element, look)` gives `{ items, unsure }`: what will be hard to read on the stage or on the panels, with its contrast. The browser
resolves the background's colours, however they are written, and what is translucent is laid over what is under it. A gradient counts between
its colours too: grey on black to white is lost in the middle. With an image in sight nobody can tell, and `unsure` says so. It warns; it never refuses.

```js
const look = useTheme({ theme: 'ten', overrides: { clockDigits: '#ffe08a' }, background: null })
look.theme = 'nickel'   // the override stays
```

### Nothing saved is lost

| Setting today | Role |
|---|---|
| `series` | `--pk-event-series` |
| `tournament` | `--pk-event-name` |
| `level` | `--pk-clock-level` |
| `clockNumber` | `--pk-clock-digits` |
| `clockSeparator` | `--pk-clock-separator` |
| `blindsTitle` | `--pk-blinds-label` |
| `blindsValue` | `--pk-blinds-value` |
| `infoTitle` | `--pk-stat-label` |
| `infoValue` | `--pk-stat-value` |
| `nextLevel` | `--pk-next-value` |
| `pausedBox` | `--pk-state-paused` |
| `decorationLines` | `--pk-progress` (the side lines become the rack) |
| `controls` | `--pk-clock-control` |
| `hover` | `--pk-clock-control-hover` |
| `backgroundSetting` (solid, gradient, custom CSS) | `--pk-stage-bg`, or a rule on the stage's ground for custom CSS |
| New level, new break and one minute sounds | Not visual: they stay in the store, set with `PkFileField` |

When the app adopts the system, `readLegacyStorage(localStorage)` gives `{ overrides, background }` for `useTheme`, and
`readLegacyExport(json)` does it for an exported file. Both only read. The current store writes all fourteen colours the first time it runs,
changed or not. So if every colour and the background are still the old defaults, nobody chose anything and the theme's own are used. If one
was changed, all fourteen and the background are kept, because they were picked to go together; offer "Use the theme's colours" beside it
(`look.overrides = {}` and `look.background = null`), with an Undo. Files exported today carry the background and no colours: `overrides` comes
back empty, so keep the ones there are. The last minute and the break had no colour of their own before, so on a pale background
they may need one: `hardToRead` tells.

## Which component

| To | Use | Not |
|---|---|---|
| Act | `PkButton`: one `primary` a region, `tonal` for what repeats, `secondary` beside a primary and for Cancel, `ghost` for quiet helpers, `danger` only to confirm | Two primaries |
| Act, in little room | `PkIconButton`, with its label | An icon with no name |
| Type | `PkTextField`; `PkNumberField` for money, and with `whole` for chips and minutes | |
| Count by one, again and again | `PkStepper` | `PkNumberField` |
| Choose from two to four short things | `PkSegmented` | `PkSelect` |
| Choose from more | `PkSelect` | |
| Turn on, at once | `PkSwitch` | `PkCheckbox` |
| Tick, to take effect later or several together | `PkCheckbox` | `PkSwitch` |
| Split one panel | `PkTabs` | |
| Do a task apart | `PkDialog` | |
| Ask before what cannot be undone | `useConfirm` | A dialog for what can be undone: do it, and offer Undo in a toast |
| Say it was done | `useToast`, which returns what takes the notice away | |
| Name an icon | `PkTooltip` | For anything needed: touch has no hover |
| Group | `PkCard` | A card in a card |
| Show a state in a word | `PkBadge` | |
| Set a colour, a sound, a file | `PkColorField`, `PkFileField` | |
| Choose a theme | `PkThemePicker` | |
| Edit the structure | `PkBlindsTable`, with `v-model:current` so the level being played stays the same one when rows move, and `useLevelUndo` on its `remove` | |

On the stage, all inside a `PkStage`, which needs a size: `PkClock` (title, state, `PkClockDigits`, `PkLevelProgress`), `PkBlinds`,
`PkNextLevel`, `PkNextBreak`, `PkStat`, `PkEventTitle`, `PkBackAt` for a break, `PkClockControls` for the director, and `PkFit` for any other
line that must fit. They take props, send events and know nothing of the stores.

For a screen that keeps the blinds right under the time and shows the state around the digits, `PkBlinds` has `inline` (one line, the ante
attached) and `PkClockDigits` has `steady` (the digits keep their colour) and `:hours="false"` (83:22). Blinds written short are never rounded.

The chips need two numbers besides the time left: `duration`, the seconds the level was planned to last, and `added`, the seconds given to it
since. What a chip is worth comes from the plan alone (a minute up to an hour, then five, then fifteen, and it says so beside the piles), so
adding time only adds chips. Keep `added` with the level, so a reload draws the same piles, and put it back to 0 when the level changes.

Numbers show their thousands apart, and none while the field has the focus. 1.500 and 1,500 are fifteen hundred in any language, 12.5 and 12,5
twelve and a half; a `whole` field and `PkStepper` drop the decimals.

`useLevelUndo(levels, current, { while: open })` puts each removed level back beside the one it followed, whatever the order. With `while`, the
Undos still waiting go when the dialog closes, because the draft they belong to is gone.

Mount `PkConfirmHost` and `PkToaster` once, at the root. Three notices show at a time. The newest is always one of them, and errors go first; what
has an Undo waits its turn behind a count, with its time stopped. Menus, dialogs and tooltips are drawn at the end of `<body>`, so put the theme on
`<html>`, not on a part of the page.

## Keyboard, motion, touch

The hard behaviours (focus trap and return, typing to find an option, arrow keys, spin buttons) are Reka UI's, a Vue library without a
look of its own. A form dialog opens on its first field, a confirm on Cancel. In a stepper Tab goes from number to number and the arrows
change it; the two buttons are for the pointer. F8 goes to the notices and
opens the ones folded; Escape there goes back to where the focus was, and never closes the dialog under them. While a dialog is open they are drawn inside it, so their Undo can be reached.

With reduced motion nothing travels, the chips step instead of shortening, and colours still fade. On a touch screen controls grow to 40-56px.

## Where it came from

The craft of the controls and the motion started in Sidevoice, and the way themes and overrides layer in Arao, two projects by the same
author. The idea, the look, the clock pieces and the themes are this app's own. The font is Georama (OFL-1.1), the icons Lucide (ISC), the
behaviours Reka UI (MIT). `build:internal` writes their licences to `licenses.txt`; the clock's build should do the same once it ships them.
