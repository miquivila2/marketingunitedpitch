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

| `admin-equipo` | Panel admin · 3 Equipo | `plan` (menu and assign), `calendar` (bars over day cells) | The office's window (Equipo tab) off the right and the bottom; the week card, one row per person, running off the bottom | "+ Asignar" on Carla's Saturday and Sunday, Banca Nube · Angelópolis picked; the bar wipes in and the stats roll 16 → 17 en plaza, 8 → 7 libres; Carla's card opens with her phone, WhatsApp and Rol: Trabajador |
| `admin-cobros` | Panel admin · 4 Cobros | `payout-flow` (a payment landing on its own, no cursor) | The office's window (Cobros tab); the list of charges and the profit card side by side, both off the bottom | Motos Brío pays its 50% balance: its row flashes and turns "Pagado", cobrado rolls $820,120 → $1,021,960, por cobrar $350,320 → $148,480, the filter counts move 2 → 1 and 4 → 5 |
| `trabajador-turnos` | App del trabajador · 1 Mis turnos, 2 Turno del día | `window-row` (screens in a row), `phone-touch` (touch cursor) | Three phones in a row (Mis turnos, Turno del día, En plaza), the one in use full size, its neighbors set back and cut by the stage | A tap on Sáb 6 slides the row to Turno del día (campaign, plaza, hours, team); a tap on "Empezar turno" slides it to En plaza |
| `en-plaza` (reused) | App del trabajador · 3 En plaza | as in Recorrido | as in Recorrido | The same show as Recorrido step 5, listed as the worker's third screen |

The tab opens with one intro card per panel (`panel-intro.tsx`): the admin panel as a tab bar of its four tabs (web, computer icon, filled pill), the worker app as a numbered sequence of three screens (mobile, phone icon, outlined pill). Each stop opens its show.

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
- `admin-equipo`, `admin-cobros`, `trabajador-turnos`: the poster still and the live loop at the wide size (dark); the poster still at 375 in the light theme, and the `admin-equipo` compact loop (menu and card) at 375.
- The `/paneles` page with both intro cards: wide (dark), and at 375 in light and dark.
- Data from the Paper boards Admin 3 Equipo, Admin 3b Equipo · Persona, Admin 4 Cobros and the worker screens. Departures: Equipo drops the city filters and the week navigator, and moves Andrés Gil under Carla (the row the stage cuts); its 17 / 7 after assigning are derived from the board's 16 / 8. Cobros drops "Recordar pago a Motos Brío" (no room in the profit card) and the "Por facturar al cerrar" list; "Pagado con tarjeta hoy" is our wording for the landed payment. Turno del día puts "Empezar turno" right under the card instead of at the bottom of the screen. Photos are from `public/photos`.

## Not checked

- `film.mjs --gate`: `playwright-core` is not installed, so the gate has not run.
- The live loop of the seven new shows: the in-app browser pane was hidden while they were built, so the page never ran its scripts. Watch each one before showing the pitch.
- The compact (358) design: all eight have one, switched on below 600. The seven window shows stack their two columns under the header; their posters were checked at 375, and the `plan` and `solicitud` loops watched there, not the other five.
- Real devices and touch input; Safari and Firefox.
- Paneles: the wide size in the light theme; the compact loops of `admin-cobros` and `trabajador-turnos`; the loop seam (fade and snap) frame by frame; `film.mjs --gate`; the compact loop of `admin-calendario` (menu position in the column).
