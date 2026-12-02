# Review layer: component feedback and layout spec (v1.1)

> **Purpose.** The contract for the OBLIVION review shell's feedback and layout records. Change this file first, then `lib/review/spec/*.ts` and `spec.test.ts`. Rules ending in **[T]** have a unit test (`npm test`).
> **Origin.** Based on oblivion-design `src/bento/SPEC.md` v1 @ `2e5a944`. **v1.1 is amended here, in NEXORA** (decision 2026-11-09); backport to oblivion-design later. `lib/review/spec/MANIFEST.json` records the origin and the hashes, and `npm run build` fails on unrecorded drift.
> **Status.** Spec modules and tests: done (Phase 0). `Reviewable` IDs, menu, API and stores: see `docs/plans/review-convergence.md` for which phase lands them. Sections 1–4 and 9 are unchanged from v1 and still describe the oblivion-design board.

**What changed in v1.1**

| Change | Section |
|---|---|
| `target.anchor: 'component' \| 'story' \| 'page'`, plus `target.path` and `target.page` | §5 |
| `componentId` required only for component anchors | §5 |
| Stickers `like` / `dislike` (Me gusta / No me gusta); clients use only those two | §5, §8 |
| `recipient: 'team' \| 'sakura'` | §5 |
| `{ text }` patch edits a comment; `{ point }` / `{ page }` move a pin | §5 |
| `LayoutProposal` record | §5.1 |
| Storage buckets: by layout or by route | §7 |

## 1. Why this exists

Dashboards are built from design-system components in a bento grid. The people reviewing them need two things, and nothing else in the frame:

1. **Arrange**: move and resize cells, then save. No sidebar, inspector or breakpoint picker.
2. **Comment on components, not pixels**: feedback and stickers attach to a component's stable ID, so they survive re-layout, restyling, and a new Storybook build.

Everything starts from a right-click on the board (the **palette**).

## 2. Build vs. adopt: why we don't use Review.js as the foundation

[`@reviewjs/annotate`](https://github.com/reviewjs/annotate) v1.6.0 (MIT, no runtime dependencies) was evaluated on 2026-11-06.

| Need | Review.js 1.6 | This layer |
|---|---|---|
| Anchor to a component | No. Text quote (`exact/prefix/suffix`) or a `cssPath` that stops at the nearest `id` and uses `:nth-of-type` below it | `componentId` from `data-ob-id`, independent of DOM shape |
| Clean frame | Always mounts its own toolbar or launcher pill. No headless mode | Nothing visible until right-click |
| Iframe (Storybook / Chromatic) | Not addressed | Same component in the app and in the story iframe |
| Our backend | `postUrl` (export JSON) or its own wire protocol (`/v1/annotate/reviews/:id`) | `/api/feedback`, repo and Orbit stores |
| Free-form markup (highlight, rect, pen) | Excellent | Not in scope; import from Review.js |

**Decision:** we built the component layer ourselves and kept Review.js compatible:

- `FeedbackRecord` is a **superset of Review.js `AnnotateComment` schema 2**. It uses the same `status` lifecycle, `replies`, `anchor` and `geom` fields, so data moves both ways.
- `POST /api/feedback/import` accepts a Review.js `FeedbackExport`. Point Review.js `postUrl` at it. Each comment is re-keyed to a component by its selector **[T]**:
  - Every bento area renders with the DOM `id` `ob--<layoutId>--<areaId>`.
  - Review.js's `cssPath` stops at the nearest `id`, so its selectors start with `#ob--…`.
  - The importer parses that prefix back into a `componentId`. Text-only highlights (no selector) import unattached.
- **Later, if needed:** implement the Review.js wire protocol on our API, so Review.js can run in live-sync mode against our store. That is phase 2, not built.

## 3. Stable component IDs

```
componentId = "ob:" + layoutId + "/" + areaId        e.g. ob:ops/revenue
domId       = "ob--" + layoutId + "--" + areaId      e.g. ob--ops--revenue
```

- `layoutId` and `areaId` are lowercase letters, digits and single dashes (no `--`, no leading or trailing dash, ≤ 64 chars) **[T]**. The editor never renames an area, so its ID is stable across moves, resizes and slot changes.
- The DOM carries `id={domId}`, `data-ob-id={componentId}`, and `data-ob-slot={slot}`.
- `toComponentId`, `toDomId`, `parseComponentId` and `componentIdFromSelector` round-trip **[T]**.
- Each slot declares the DS component it renders and its Storybook story ID (`slots.tsx`). A record therefore also stores `component` (for example `AreaChart`) and `storyId` (for example `charts-areachart--default`). Those two fields are the link to Storybook and Chromatic.

## 4. Layout file

`src/bento/layouts/<layoutId>.layout.json`, `GridSpec` version 1. It was ported unchanged from the bento-grid tooling (`claude-ds/layout-grid/spec.ts`):

- Three breakpoints: `base`, `md`, `lg`. Tracks and placements cascade upward, and breakpoints are **container queries**.
- `validateSpec` reports out-of-bounds, overlap, duplicate ID and unknown slot. A layout with issues cannot be saved **[T]**.
- The editor edits the breakpoint the board is **currently showing** (measured from its own width), so there is no picker. A new override is written only for that breakpoint.

## 5. Feedback record (v1.1)

```ts
interface FeedbackRecord {
  schema: 2;                     // shared with Review.js AnnotateComment
  ob: 1;                         // our extension version (v1.1 is additive)
  id: string;                    // "fb_" + 12 base36 chars
  kind: 'comment' | 'sticker';
  text: string;                  // comment body; sticker caption, may be ""
  sticker: StickerGlyph | null;  // approve | question | fix | love | blocker | like | dislike
  recipient: 'team' | 'sakura';  // sakura = a note addressed to the agent; default team
  target: {
    anchor: 'component' | 'story' | 'page';   // default 'component' (v1 bodies)
    path: string | null;         // route, e.g. "/consola"; no query or hash (rule 8). Required for page
    page: { x: number; y: number } | null;    // CSS px in document space, rounded. page anchors only
    componentId: string | null;  // required for component; null otherwise
    layoutId: string | null;     // required for component
    areaId: string | null;
    slot: string | null;
    component: string | null;    // e.g. "Funnel"
    storyId: string | null;      // required for story; "<title>--<story>"
    breakpoint: 'base' | 'md' | 'lg' | null;
    placement: Placement | null; // component anchors only
    point: { x: number; y: number } | null; // 0..1 inside the component or story canvas; null for page anchors
  };
  context: { surface: 'app' | 'storybook' | 'chromatic'; url: string; build: string | null };
  author: string; authorId: string | null;
  status: 'open' | 'in_progress' | 'resolved' | 'wont_fix';
  resolved: boolean;             // derived: status is resolved or wont_fix [T]
  replies: { id; author; authorId; text; createdAt; editedAt }[];
  anchor: { exact; prefix; suffix } | null;   // Review.js text anchor, imports only
  geom: AnnotateGeom | null;                  // Review.js geometry, imports only
  source: 'oblivion' | 'reviewjs';
  external: { orbitTaskId?: string };
  createdAt: string; updatedAt: string;       // ISO 8601
}
```

`validateNewFeedback(input)` is the only way to create a record. It rejects **[T]**:

- unknown `kind`, sticker glyph, `anchor` or `recipient`
- a comment with empty text, or text over 2,000 characters
- a point outside 0..1
- component anchor: a malformed `componentId`, or one that disagrees with `layoutId`/`areaId`
- page anchor: no `path`, or no `page` with non-negative pixel coordinates
- story anchor: no `storyId`, or a malformed one
- a `componentId` on a story or page anchor
- a `path` with a query, a hash, or a scheme (rule 8: query strings can carry patient or conversation IDs)

**Rule 8.** Records never copy page text. No Review.js text quotes from views that show patients, conversations or clinic data. Anchors are IDs, routes and numbers only.

Patches **[T]**: `{ status }`, `{ reply: { text } }`, `{ text }` (edits a comment; ignored on stickers), `{ point }` (moves a component or story pin; 0..1) and `{ page }` (moves a page pin; px). A move that doesn't match the anchor is ignored.

### 5.1 Layout proposal

A reviewer's arrangement is feedback, never a write to the shipped layout (rule 7, change control). The team promotes a proposal through a PR.

```ts
interface LayoutProposal { schema: 1; id: string /* lp_… */; layoutId: string; spec: GridSpec; author: string; note: string; build: string | null; createdAt: string }
```

`validateNewProposal` rejects **[T]** an invalid `layoutId`, a spec that isn't a well-formed `GridSpec` v1 (≤ 64 areas, integer tracks and placements), a `spec.id` that differs from `layoutId`, a note over 500 characters, and any spec with `validateSpec` issues.

## 6. API (NEXORA, Phase 4)

Route handlers under `app/api/review/`. JSON in and out.

| Method | Path | Does |
|---|---|---|
| GET | `/api/review/feedback?layout=:id` or `?path=:route` | Records in one bucket, newest first |
| POST | `/api/review/feedback` | Creates a record (`NewFeedback`). **201** with the record |
| GET | `/api/review/feedback` (no query) | Every record, for the shell (small data set) |
| PATCH | `/api/review/feedback/:id?layout=:id` or `?path=:route` | Any patch in §5 |
| DELETE | `/api/review/feedback/:id?layout=:id` or `?path=:route` | Removes a record. Only its author, or the team |
| POST | `/api/review/feedback/import?layout=:id` | Review.js `FeedbackExport`, team only. **200** `{ imported, attached, unattached }`. Unattached text highlights are counted, never stored: they quote page text (rule 8) |
| GET | `/api/review/session` | `{ canWrite, author, role, store }` for this viewer |
| GET | `/api/review/invite?r=:token` | Sets the review cookie for a valid token and redirects to the shell (`/?r=` forwards here) |
| GET / POST | `/api/review/proposals?layout=:id` | List / create layout proposals |

Write access: anyone in `next dev`; in production, a signed review cookie set by an invite link (`/?r=<token>`, tokens in `REVIEW_TOKENS`), otherwise **401**. The cookie's name becomes `author`, so records always say who (rule 7).

| Role | May |
|---|---|
| `client` | Create comments and the client stickers (`like`, `dislike`); edit, move and delete **their own** records; reply |
| `team` | Everything, including any record's `status`, and imports |

The server always sets `author` from the session (the body's is ignored) and `context.build` from `VERCEL_GIT_COMMIT_SHA`. Bodies over 64 KB are rejected; a bucket holds at most 2,000 records.

## 7. Stores

`FeedbackStore` has `list`, `create`, `upsert` and `update`, all keyed by a **bucket** **[T]** (`bucketOf`): component records by `layoutId`, page and story records by route (story records default to `/design`).

| Store | When | Where |
|---|---|---|
| `RedisStore` | `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set | Upstash Redis `upstash-kv-lime-pebble`, keys prefixed `nexora:review:` (see the plan §7) |
| `RepoStore` | `next dev` without KV | `lib/review/feedback/<bucket>.json`. Never import these files client-side: Turbopack would reload in a loop |
| read-only | production without KV | Writes return **503** `store_read_only`; the shell falls back to the browser |

## 8. Marking menu (NEXORA shell)

The shell keeps Kokonut's radial marking menu (four to six items; crowding breaks it). Right-click inside the framed page opens it; the target is `e.target.closest('[data-ob-id]')`, else the page.

| Item | Creates | When |
|---|---|---|
| Feedback | `comment` | always |
| Me gusta / No me gusta | `sticker like / dislike` | always (the only stickers clients see) |
| Sakura | `comment`, `recipient: 'sakura'` | always |
| Organizar | — starts arranging | the page reports a layout (Phase 3) |
| Ver en Storybook | — opens the story in the UI Workshop tab | on a component with a story |

A note is placed at the clicked point as a fraction of the component's box (`toRelativePoint` **[T]**), so it follows the component across widths and layouts.

### Notes panel and general notes (2026-11-12)

- **"Revisar"** in the top bar opens a panel: every note grouped by where it was left (tab, then card or story), the switch that shows them on the page, a box for a note about the view on screen, and "Copiar todo" (plain text, same grouping).
- A **general note** is a `page` record at `page: { x: 0, y: 0 }`: listed and copied, never drawn. It is how feedback is left where nothing can be pinned (the quote's PDF, the Paper frame).
- Each stageshow in Demo is a card (`ob:stageshows/<id>`, `component` = its screen name), so notes group under it.

## 9. Arranging

- Drag a cell to move it. Drag its corner handle to resize. Arrow keys move the focused cell; Shift + arrow keys resize it. Escape leaves arranging. ⌘/Ctrl+Z undoes.
- Placement is clamped to the grid **[T]**.
- While arranging, a cell that overlaps another cell or overflows the grid is outlined. **Save** is disabled while any issue exists.
- Saving goes through `POST /api/layouts/:id`, with a browser draft (`localStorage`) as the fallback, exactly as in the original tooling.
