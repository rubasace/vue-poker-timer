# What came from where

Parts of this design system are adapted from two projects by the same author, both under the Apache License 2.0
(full text: [licenses/Apache-2.0.txt](licenses/Apache-2.0.txt)). Everything listed was changed: ported from React where it was
React, renamed, cut to what this app needs and redrawn. Files that carry adapted work say so at their top.

**Sidevoice** (https://github.com/sidevoice/sidevoice-web, commit `cd7a394`), Copyright 2026 Ruben Pahino

| Here | From | What was taken |
|---|---|---|
| `tokens/system.css` | `apps/web/src/ui/styles/tokens.css` | The motion scale, its curves and the "snappy" spring; the control heights; one focus ring for all |
| `components/PtButton.vue` | `ui/primitives/Button.tsx`, `ui/styles/components.css` | The hierarchy of roles, the recipe of custom properties a role fills in, loading that keeps the width and waits 150 ms |
| `components/PtDialog.vue` | `ui/primitives/Dialog.tsx` | The frame: head and foot that stay, a body that alone scrolls |
| `components/PtField.vue` | `ui/primitives/Field.tsx`, `ui/styles/components.css` | One box for every field; the error in the hint's place |
| `components/PtSwitch.vue` | `ui/styles/components.css` | The thumb's spring |

Its name, logo, creatures, colours and typefaces are not used.

**Arao** (https://github.com/rubasace/araojs, commit `69c61ad`), Copyright 2026 Ruben Pahino

| Here | From | What was taken |
|---|---|---|
| `tokens/*.css`, `themes/*.css` | `src/styles/tokens.css`, `themes/*.css`, `docs/reference/theme-tokens.md` | Defaults with zero specificity, themes that only set tokens under a `data-` attribute, and roles worked out again on every themed element so an override reaches what depends on it |

Neither repository has a NOTICE file to carry over.

**Bundled with the build**

- Georama, Copyright 2020 The Georama Project Authors, SIL Open Font License 1.1: [licenses/Georama-OFL.txt](licenses/Georama-OFL.txt).
- Reka UI (MIT) and Lucide (ISC), as npm dependencies with their own licence files.
