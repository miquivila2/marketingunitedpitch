# Stageshows — rehearsal notes

> **Purpose.** What was filmed, what was changed from the gold examples, and what was not checked. Template: `.claude/skills/stageshow/references/verify.md`.

| Show | Journey step | Gold it starts from | Layout | Story |
|---|---|---|---|---|
| `en-plaza` | 5 · En plaza (Equipo) | `device-pair` (mirrored), `subscriptions` (Fly) | Device pair: the brand's window off the right and the bottom, the phone over its sidebar | Two taps on + and a photo reach the brand's "En vivo" page |

## How to film

1. `npm run dev`, then from `.claude/skills/stageshow`: `CHROME_PATH=<chromium> node scripts/film.mjs "http://localhost:3000/stageshows/<id>" --select '#example' --gate --out shots/<id>.png`.
2. Stills: add `?still=1` to the URL and `--still`. Phone: `--width 390`.
3. `scripts/` needs `playwright-core` (not a project dependency; install or link it in the skill folder, do not commit it).

## Checked (2026-12-02, in-app browser)

- `en-plaza`: the poster still and the live loop at the wide size, frame by frame through every beat (taps, rolls, flash, strip, flight, landing).
- `npm run lint`, `npm run build`, `npm test`: green.

## Not checked

- `film.mjs --gate`: `playwright-core` is not installed, so the gate has not run.
- The compact (358) design and the dark theme.
- Real devices and touch input; Safari and Firefox.
