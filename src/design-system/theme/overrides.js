/* What a person may change over a theme: semantic roles, never a raw value or a component's own token.
 * `legacy` is the setting's name in today's customizationStore; every one of its fourteen colours is here.
 * `on` is what gets written on the colour, worked out again whenever the colour is overridden.
 * `ground` is what the colour is read against, and `min` the contrast it needs there: 3:1 for what is always large
 * on the stage or is a shape, 4.5:1 for the rest. The paused plate needs none: what is read is the word on it. */
export const overridable = [
  { key: 'eventSeries', token: '--pt-event-series', label: 'Series name', group: 'Title', legacy: 'series', min: 3 },
  { key: 'eventName', token: '--pt-event-name', label: 'Tournament name', group: 'Title', legacy: 'tournament', min: 3 },
  { key: 'clockLevel', token: '--pt-clock-level', label: 'Level', group: 'Clock', legacy: 'level', min: 3 },
  { key: 'clockDigits', token: '--pt-clock-digits', label: 'Digits', group: 'Clock', legacy: 'clockNumber', min: 3 },
  { key: 'clockSeparator', token: '--pt-clock-separator', label: 'Separator', group: 'Clock', legacy: 'clockSeparator', min: 3 },
  { key: 'blindsLabel', token: '--pt-blinds-label', label: 'Blinds label', group: 'Clock', legacy: 'blindsTitle', min: 3 },
  { key: 'blindsValue', token: '--pt-blinds-value', label: 'Blinds', group: 'Clock', legacy: 'blindsValue', min: 3 },
  { key: 'nextValue', token: '--pt-next-value', label: 'Next level and break', group: 'Clock', legacy: 'nextLevel', min: 3 },
  { key: 'statLabel', token: '--pt-stat-label', label: 'Stat label', group: 'Stats', legacy: 'infoTitle', min: 3 },
  { key: 'statValue', token: '--pt-stat-value', label: 'Stat value', group: 'Stats', legacy: 'infoValue', min: 3 },
  { key: 'statePaused', token: '--pt-state-paused', on: '--pt-on-state-paused', label: 'Paused plate', group: 'Details', legacy: 'pausedBox', min: 1 },
  { key: 'progress', token: '--pt-progress', label: 'Level progress', group: 'Details', legacy: 'decorationLines', min: 3 },
  { key: 'clockControl', token: '--pt-clock-control', label: 'Clock buttons', group: 'Details', legacy: 'controls', min: 3 },
  { key: 'clockControlHover', token: '--pt-clock-control-hover', label: 'Clock buttons, hovered', group: 'Details', legacy: 'hover', min: 3 },
  { key: 'accent', token: '--pt-accent', on: '--pt-on-accent', label: 'Accent', group: 'New', min: 4.5 },
  { key: 'stateUrgent', token: '--pt-state-urgent', on: '--pt-on-state-urgent', label: 'Last minute', group: 'New', min: 3 },
  { key: 'stateBreak', token: '--pt-state-break', on: '--pt-on-state-break', label: 'Break', group: 'New', min: 3 }
]
export const overrideGroups = [...new Set(overridable.map(item => item.group))]
