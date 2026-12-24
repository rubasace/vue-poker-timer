/* The demo: two believable tournaments, and the moments of them worth judging. Concept only. */
const play = (minutes, rows) => rows.map(row => row === 'break' ? { break: true, minutes: 15 } : { smallBlind: row[0], bigBlind: row[1], ante: row[2] ?? row[1], minutes })
const number = levels => levels.map((level, i) => ({ id: 1000 + i, ...level }))

const club = {
  info: {
    tournamentSeries: 'Winter League', tournamentName: 'Friday Deepstack', entryFee: 20, entryRake: 5, initialStack: 25000,
    addonEnabled: true, doubleAddonEnabled: false, addonFee: 10, addonRake: 0, addonStack: 25000, reentryEnabled: true, reentryFee: 20, reentryRake: 5,
    addedPrize: 0, guaranteedPrize: 1000, estimatedDurationHours: 6,
    levels: number(play(20, [
      [100, 100, 0], [100, 200], [200, 300], [200, 400], 'break', [300, 600], [400, 800], [500, 1000], [600, 1200], 'break', [800, 1600], [1000, 2000],
      [1500, 3000], [2000, 4000], 'break', [3000, 6000], [4000, 8000], [5000, 10000], [6000, 12000], [8000, 16000], 'break', [10000, 20000], [15000, 30000], [20000, 40000], [30000, 60000]
    ]))
  },
  entries: { entries: 64, reentries: 12, addons: 18, doubleAddons: 0 },
  prizes: '520\n350\n240\n170\n120\n6-7: 80'
}
const major = {
  info: {
    ...club.info, tournamentSeries: 'City Poker Festival', tournamentName: 'Main Event', entryFee: 500, entryRake: 50, initialStack: 60000,
    addonEnabled: false, reentryFee: 500, reentryRake: 50, guaranteedPrize: 1000000, estimatedDurationHours: 40,
    levels: number(play(90, [
      [100, 200], [200, 300], [200, 400], 'break', [300, 500], [300, 600], [400, 800], 'break', [500, 1000], [600, 1200], [800, 1600], 'break', [1000, 2000], [1500, 3000], [2000, 4000], 'break',
      [3000, 6000], [5000, 10000], [10000, 20000], 'break', [20000, 40000], [30000, 60000], [50000, 100000], 'break', [100000, 200000], [200000, 400000], [300000, 600000], 'break',
      [500000, 1000000], [750000, 1500000], [1000000, 2000000], [1250000, 2500000], 'break', [1500000, 3000000]
    ]))
  },
  entries: { entries: 2140, reentries: 610, addons: 0, doubleAddons: 0 },
  prizes: '240000\n160000\n112000\n80000\n58000\n42000\n30000\n21000\n15500\n10-12: 11200\n13-15: 9000\n16-20: 7200'
}
export const samplePrizes = [club.prizes, major.prizes]
export const sampleClosesAfter = 8
export const sampleText = 'Kitchen open until midnight'

/** `level` is the number the players see, or `break` for the one after it. */
export const moments = [
  { id: 'running', label: 'Running', of: club, level: 7, seconds: 1066, remaining: 23 },
  { id: 'last-minute', label: 'Last minute', of: club, level: 7, seconds: 48, remaining: 23 },
  { id: 'break-next', label: 'Break comes next', of: club, level: 8, seconds: 754, remaining: 21 },
  { id: 'break', label: 'On a break', of: club, level: 8, onBreak: true, seconds: 642, remaining: 21 },
  { id: 'paused', label: 'Paused', of: club, level: 7, seconds: 754, remaining: 23, paused: true },
  { id: 'hour', label: 'Over an hour', of: major, level: 9, seconds: 5002, remaining: 1386 },
  { id: 'millions', label: 'Blinds in millions', of: major, level: 25, seconds: 2830, remaining: 9 },
  { id: 'final', label: 'Final table', of: club, level: 17, seconds: 431, remaining: 5 }
]

/** Where in the structure a moment is. */
export function indexOf({ level, onBreak }, levels) {
  let played = 0
  const index = levels.findIndex(entry => !entry.break && ++played === level)
  return onBreak ? index + 1 : index
}
