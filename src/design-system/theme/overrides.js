/* What a person may change over a theme: semantic roles, never a raw value or a component's own token.
 * `legacy` is the setting's name in today's customizationStore; every one of its fourteen colours is here.
 * `on` is what gets written on the colour, worked out again whenever the colour is overridden.
 * `min` is the contrast it needs on the stage, over the person's background, where all of it is large or a shape: 3:1.
 * `panel` is the one it needs on the theme's own surfaces, where it is small text: 4.5:1.
 * The paused plate needs none: what is read is the word on it. */
export const overridable = [
  { key: 'eventSeries', token: '--pk-event-series', label: 'Series name', group: 'Title', legacy: 'series', min: 3 },
  { key: 'eventName', token: '--pk-event-name', label: 'Tournament name', group: 'Title', legacy: 'tournament', min: 3 },
  { key: 'clockLevel', token: '--pk-clock-level', label: 'Level', group: 'Clock', legacy: 'level', min: 3 },
  { key: 'clockDigits', token: '--pk-clock-digits', label: 'Digits', group: 'Clock', legacy: 'clockNumber', min: 3 },
  { key: 'clockSeparator', token: '--pk-clock-separator', label: 'Separator', group: 'Clock', legacy: 'clockSeparator', min: 3 },
  { key: 'blindsLabel', token: '--pk-blinds-label', label: 'Blinds label', group: 'Clock', legacy: 'blindsTitle', min: 3 },
  { key: 'blindsValue', token: '--pk-blinds-value', label: 'Blinds', group: 'Clock', legacy: 'blindsValue', min: 3 },
  { key: 'nextValue', token: '--pk-next-value', label: 'Next level and break', group: 'Clock', legacy: 'nextLevel', min: 3 },
  { key: 'statLabel', token: '--pk-stat-label', label: 'Stat label', group: 'Stats', legacy: 'infoTitle', min: 3 },
  { key: 'statValue', token: '--pk-stat-value', label: 'Stat value', group: 'Stats', legacy: 'infoValue', min: 3 },
  { key: 'statePaused', token: '--pk-state-paused', on: '--pk-on-state-paused', label: 'Paused plate', group: 'Details', legacy: 'pausedBox' },
  { key: 'progress', token: '--pk-progress', label: 'Level progress', group: 'Details', legacy: 'decorationLines', min: 3 },
  { key: 'clockControl', token: '--pk-clock-control', label: 'Clock buttons', group: 'Details', legacy: 'controls', min: 3 },
  { key: 'clockControlHover', token: '--pk-clock-control-hover', label: 'Clock buttons, hovered', group: 'Details', legacy: 'hover', min: 3 },
  { key: 'accent', token: '--pk-accent', on: '--pk-on-accent', label: 'Accent', group: 'New', panel: 4.5 },
  { key: 'stateUrgent', token: '--pk-state-urgent', on: '--pk-on-state-urgent', label: 'Last minute', group: 'New', min: 3 },
  { key: 'stateBreak', token: '--pk-state-break', on: '--pk-on-state-break', label: 'Break', group: 'New', min: 3, panel: 4.5 }
]
export const overrideGroups = [...new Set(overridable.map(item => item.group))]
