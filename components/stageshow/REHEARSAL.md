# Stageshows — rehearsal notes

> **Purpose.** What was filmed, what was changed from the gold examples, and what was not checked. Template: `.claude/skills/stageshow/references/verify.md`.

| Show | Journey step | Gold it starts from | Layout | Story |
|---|---|---|---|---|
| `solicitud` | 1 · Solicitud (Cliente) | `form-error`, `overlap` | The client's form window off the right and the bottom, the team's list card over its photo column | She types the goal and sends; the request drops into the team's list as "Nueva" |
| `propuesta` | 2 · Propuesta (Equipo) | `table-edit` | The quote window off the right and the bottom, the totals card a gutter in | The last line gets its price; total, profit, margin and VAT roll; sent |
| `anticipo` | 3 · Aceptación y anticipo (Cliente) | `table-edit` (still), `form-error` (button) | The proposal window, photo off the bottom | Accept and pay the 50% deposit; the step moves to Plan |
| `plan` | 4 · Plan (Equipo) | `share` (menu), `static-card` | The plan window, four plaza cards and a confirm bar | Puebla gets its lead from a menu; the plan can then be confirmed |
| `en-plaza` | 5 · En plaza (Equipo) | `device-pair` (mirrored), `subscriptions` (Fly) | Device pair: the brand's window off the right and the bottom, the phone over its sidebar | Two taps on + and a photo reach the brand's "En vivo" page |
| `en-vivo` | 6 · En vivo (Cliente) | `payout-flow` (no cursor), `subscriptions` | The live window: the Paper's map with a pill per plaza, Alameda Central at right | Counts tick up by themselves and a new photo slides into the strip |
| `cobro` | 7 · Cierre y cobro (Equipo) | `form-error` (button) | The closing window, the charge card a gutter in | Send the report, then the invoice |
| `reporte` | 8 · Reporte y pago final (Cliente) | `many-of-one` (photo mosaic) | The report window, the photo mosaic off the right and the bottom | Pay what is left; the page says it is paid |


### Paneles (`/paneles`, review layout `panels`)

| Show | Panel · screen | Gold it starts from | Layout | Story |
|---|---|---|---|---|
| `admin-campanas` | Panel admin · 1 Campañas | `solicitud` (Collapse drop), `plan` (frame), motion.md page-swap recipe | The office's window (`AdminPage`, Campañas tab) off the right and the bottom; the list card, then the campaign page swapped in the same window | A new request drops in as "Nueva" and the active count rolls 4 → 5; a click on Lumbre Frío opens its page; Alameda Central and Zócalo tick up, the total rolls |
| `admin-calendario` | Panel admin · 2 Calendario | `plan` (menu and assign), `calendar` (populated month) | Month grid card and the open day's card side by side, both off the bottom | "+ Asignar responsable" on Angelópolis, Carla Núñez picked from the menu; the Banca Nube bar rolls "falta 1" → "3 plazas" and the stat rolls 1 → 0 |

The worker's panel ("panel de usuario", `trabajador-turnos`) is on hold until its Paper screens are drawn; it goes in `PANELS` in `catalog.tsx` as a second panel.

## How to film

1. `npm run dev`, then from `.claude/skills/stageshow`: `CHROME_PATH=<chromium> node scripts/film.mjs "http://localhost:3000/stageshows/<id>" --select '#example' --gate --out shots/<id>.png`.
2. Stills: add `?still=1` to the URL and `--still`. Phone: `--width 390`.
3. `scripts/` needs `playwright-core` (not a project dependency; install or link it in the skill folder, do not commit it).

## Checked (2026-12-02, in-app browser)

- `en-plaza`: the poster still and the live loop at the wide size, frame by frame through every beat (taps, rolls, flash, strip, flight, landing).
- The other seven: the poster still at the wide size in the dark theme, and `propuesta` in the light theme too. Every number matches its Paper board.
- `npm run lint`, `npm run build`, `npm test`: green.

Only what the Paper shows and can be built: forms, sums, a select, buttons that send or pay through a payment provider, a page that reads live counts. No AI, no invented integrations.

### Paneles (2026-12-02, in-app browser, dev server)

- `admin-campanas`: the poster still at the wide size (dark) and at 375 (compact); the live loop at the wide size through the arrival, the page swap and the ticks, and the compact Ficha.
- `admin-calendario`: the poster still and the live loop at the wide size (menu open, assigned, stat at 0) and the compact poster at 375.
- Data from the Paper file 01M8W5859CW66WQDEAHA9A204F, page "J · Admin" (boards Admin 1, 2, 3, 5). Two departures: the day card lists Banca Nube before Lumbre Frío so Angelópolis stays in the frame, and the Tenis Vuelo bar drops "sin confirmar" (it did not fit two cells); its dashed edge says it.
- The Paneles tab in the shell, and `npm run lint`, `npm run build`, `npm test`: green.

## Not checked

- `film.mjs --gate`: `playwright-core` is not installed, so the gate has not run.
- The live loop of the seven new shows: the in-app browser pane was hidden while they were built, so the page never ran its scripts. Watch each one before showing the pitch.
- The compact (358) design: all eight have one, switched on below 600. The seven window shows stack their two columns under the header; their posters were checked at 375, and the `plan` and `solicitud` loops watched there, not the other five.
- Real devices and touch input; Safari and Firefox.
- Paneles: the light theme; the loop seam (fade and snap) frame by frame; `film.mjs --gate`; the compact loop of `admin-calendario` (menu position in the column).
