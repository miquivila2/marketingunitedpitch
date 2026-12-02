# Stageshows — rehearsal notes

> **Purpose.** What was filmed, what was changed from the gold examples, and what was not checked. Template: `.claude/skills/stageshow/references/verify.md`.

| Show | Wireframe | Gold it starts from | Layout | Story |
|---|---|---|---|---|
| `resumen` | 02 · Resumen | `subscriptions` | Corner bleed + satellite on the sidebar | System story, no cursor: AI events feed the funnel |
| `clinicas` | 03 · Clínicas | `share` | Corner bleed | Invite a clinic, it lands "En configuración" |
| `consumo` | 04 · Consumo y planes | `table-edit` | Corner bleed | "Ampliar plan": Básico to Pro, 94% to 47% |
| `clinica` | 06 · Clínica | `form-error` | Corner bleed | Connect Instagram, assistant goes "Activo" |
| `conversaciones` | 08 · Conversaciones | `messages` | Corner bleed | "Tomar control" after a medical question |
| `agenda` | 09 · Agenda | `subscriptions` (Fly) | Corner bleed | A request crosses to "Confirmadas" |
| `instagram` | Patient side | `device-pair`, `messages` | Device pair, phone cropped from the top | A comment gets a public reply and a private message |
| `web` | Patient side | `ai-cards` | Pinned, bottom bleed | The website widget books with two quick replies |
| `voz` | Patient side (tentative) | `panel-annotation` | Two whole cards on the ground (film flags the gutters: accepted, the picker must read whole) | Name, face and voice style for the receptionist |
| `whatsapp` | Patient side | `device-pair`, `telegram` | Device pair, phone cropped from the top | After-hours booking, with the AI's trace behind |

## How to film

1. `npm run dev`, then from `.claude/skills/stageshow`: `CHROME_PATH=<chromium> node scripts/film.mjs "http://localhost:3000/stageshows/<id>" --select '#example' --gate --out shots/<id>.png`.
2. Stills: add `?still=1` to the URL and `--still`. Phone: `--width 390`.
3. `scripts/` needs `playwright-core` (not a project dependency; install or link it in the skill folder, do not commit it).

## Checked (2026-11-12, Chromium headless)

- Every show: wide loop contact sheet, wide still, 390 still, read frame by frame. Gallery and shell tab in light and dark at 1440.
- `npm run lint`, `npm run build`, `npm run build-storybook`, `npm test`: green.

## Known, and why

| Film line | Verdict |
|---|---|
| `kit override: .ss-phone…` (6 lines, every show) | False positive. Film tells kit CSS from ours by a `/kit/` URL; Next bundles the kit's CSS into chunks. No show restyles a kit part's geometry. The gate therefore never prints `rehearsal passed` here. |
| `touching` / `jump` on `Count` digits | The kit's own digit strips. |
| `fat row` on chat bubbles | Wrapped two- and three-line messages read as one-line rows. |
| `settle snap` on `Field` while typing | The kit's field, per keystroke. |

## Not checked

- Real devices and touch input; Safari and Firefox.
- Reduced motion beyond the poster state used for stills.
- `--states` sheets and a second, fresh-eye review (`references/review.md`).
- Compact loops in motion (stills only at 390).
