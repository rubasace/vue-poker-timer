/* The built-in themes, as the interface lists them. The look of each is its CSS file in ../themes. */
export const themes = [
  { id: 'hundred', name: 'Hundred', scheme: 'dark', note: 'Black clay, tangerine and mint spots. The default, for a dim room.' },
  { id: 'quarter', name: 'Quarter', scheme: 'dark', note: 'Deep green, butter and sky. Baize without the brass.' },
  { id: 'nickel', name: 'Nickel', scheme: 'dark', note: 'Oxblood and pale blue. The warmest room.' },
  { id: 'ten', name: 'Ten', scheme: 'dark', note: 'Blue and butter: the safest for colour vision and weak projectors.' },
  { id: 'one', name: 'One', scheme: 'light', note: 'White and cobalt, for daylight and for setting up.' }
]
export const defaultTheme = 'hundred'
export const isTheme = id => themes.some(theme => theme.id === id)
