/**
 * Feedback record v1.1 (lib/review/SPEC.md §5). A superset of Review.js AnnotateComment
 * schema 2, so records move between the two without loss.
 *
 * Based on oblivion-design src/bento/spec/feedback.ts @ 2e5a944 (v1). v1.1, amended in NEXORA:
 * anchors (component | story | page), `path`, `page`, the like/dislike stickers and `recipient`.
 */
import { type Breakpoint, BREAKPOINTS, type Placement } from './layout';
import { isValidId, parseComponentId } from './ids';

export const STICKERS = {
  approve: { glyph: '✓', label: 'Approve' },
  question: { glyph: '?', label: 'Question' },
  fix: { glyph: '✎', label: 'Needs a fix' },
  love: { glyph: '♥', label: 'Love it' },
  blocker: { glyph: '⛔', label: 'Blocker' },
  like: { glyph: '👍', label: 'Me gusta' },
  dislike: { glyph: '👎', label: 'No me gusta' },
} as const;
export type StickerGlyph = keyof typeof STICKERS;
export const STICKER_KEYS = Object.keys(STICKERS) as StickerGlyph[];
/** The stickers a client reviewer may use (SPEC.md §8). The rest are team-only for now. */
export const CLIENT_STICKERS: StickerGlyph[] = ['like', 'dislike'];

export type FeedbackStatus = 'open' | 'in_progress' | 'resolved' | 'wont_fix';
export const STATUSES: FeedbackStatus[] = ['open', 'in_progress', 'resolved', 'wont_fix'];
export type Surface = 'app' | 'storybook' | 'chromatic';
export type Anchor = 'component' | 'story' | 'page';
export const ANCHORS: Anchor[] = ['component', 'story', 'page'];
export type Recipient = 'team' | 'sakura';

export const MAX_TEXT = 2000;
/** Page coordinates are CSS pixels; anything past this is a bug, not a page. */
const MAX_PAGE_PX = 100_000;

/* Review.js shapes we carry through untouched (from @reviewjs/annotate 1.6 annotate.d.ts). */
export interface TextAnchor { exact: string; prefix: string; suffix: string }
export type AnnotateGeom =
  | { kind: 'rect' | 'circle'; selector: string; x: number; y: number; w: number; h: number; vw?: number; vh?: number }
  | { kind: 'pin'; selector?: string; x: number; y: number; vw?: number; vh?: number }
  | { kind: 'pen'; selector: string; points: Array<[number, number]>; vw?: number; vh?: number }
  | { kind: 'block'; selector: string };

export interface FeedbackReply {
  id: string;
  author: string;
  authorId: string | null;
  text: string;
  createdAt: string;
  editedAt: string | null;
}

export interface FeedbackTarget {
  /** What the record hangs on. `component`: a `data-ob-id`; `story`: a Storybook story; `page`: page pixels on a route. */
  anchor: Anchor;
  /** Route the reviewer was on (`/consola`), without query or hash. Required for `page`. */
  path: string | null;
  /** Page coordinates (CSS px, document space) for `page` anchors; null otherwise. */
  page: { x: number; y: number } | null;
  /** Required for `component`, null for the other anchors (and for unattached Review.js imports). */
  componentId: string | null;
  layoutId: string | null;
  areaId: string | null;
  slot: string | null;
  component: string | null;
  /** Storybook story id. Required for `story`. */
  storyId: string | null;
  breakpoint: Breakpoint | null;
  placement: Placement | null;
  /** 0..1 inside the component (or the story canvas); null = the whole thing. */
  point: { x: number; y: number } | null;
}

export interface FeedbackRecord {
  schema: 2;
  ob: 1;
  id: string;
  kind: 'comment' | 'sticker';
  text: string;
  sticker: StickerGlyph | null;
  /** `sakura`: a note addressed to the agent rather than the team. */
  recipient: Recipient;
  target: FeedbackTarget;
  context: { surface: Surface; url: string; build: string | null };
  author: string;
  authorId: string | null;
  status: FeedbackStatus;
  resolved: boolean;
  replies: FeedbackReply[];
  anchor: TextAnchor | null;
  geom: AnnotateGeom | null;
  source: 'oblivion' | 'reviewjs';
  external: { orbitTaskId?: string };
  createdAt: string;
  updatedAt: string;
}

/** What a client sends to create a record. Everything else is filled by the server. */
export interface NewFeedback {
  kind: 'comment' | 'sticker';
  text?: string;
  sticker?: StickerGlyph | null;
  recipient?: Recipient;
  author?: string;
  target: Partial<FeedbackTarget> & { anchor?: Anchor };
  context?: Partial<FeedbackRecord['context']>;
}

export type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export const isResolved = (s: FeedbackStatus) => s === 'resolved' || s === 'wont_fix';

export function newId(prefix = 'fb'): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let out = '';
  for (const b of bytes) out += (b % 36).toString(36);
  return `${prefix}_${out}`;
}

const str = (v: unknown, max = 500): string | null => (typeof v === 'string' ? v.slice(0, max) : null);
const isUnit = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
const isPagePx = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= MAX_PAGE_PX;

/** Storybook story ids: `<title-slug>--<story-slug>`. */
const STORY_RE = /^[a-z0-9][a-z0-9-]*--[a-z0-9][a-z0-9-]*$/;
export const isValidStoryId = (s: unknown): s is string => typeof s === 'string' && s.length <= 200 && STORY_RE.test(s);

/**
 * A route as the record keeps it: leading slash, URL path characters only, no query or hash.
 * Query strings can carry patient or conversation ids (rule 8), so they are rejected, not stripped silently.
 */
const PATH_RE = /^\/[A-Za-z0-9\-._~/%]*$/;
export const isValidPath = (s: unknown): s is string => typeof s === 'string' && s.length <= 300 && PATH_RE.test(s);

function readPlacement(v: unknown): Placement | null {
  if (!v || typeof v !== 'object') return null;
  const p = v as Record<string, unknown>;
  const ints = ['col', 'row', 'colSpan', 'rowSpan'].every((k) => Number.isInteger(p[k]) && (p[k] as number) >= 1 && (p[k] as number) <= 999);
  return ints ? { col: p.col as number, row: p.row as number, colSpan: p.colSpan as number, rowSpan: p.rowSpan as number, ...(p.hidden ? { hidden: true } : {}) } : null;
}

/** The only way a record is born (SPEC.md §5). Pure: `now` and `id` are injectable for tests. */
export function validateNewFeedback(input: unknown, opts: { now?: string; id?: string } = {}): Result<FeedbackRecord> {
  const errors: string[] = [];
  if (!input || typeof input !== 'object') return { ok: false, errors: ['Body must be an object'] };
  const b = input as Record<string, unknown>;
  const t = (b.target && typeof b.target === 'object' ? b.target : {}) as Record<string, unknown>;

  const kind = b.kind;
  if (kind !== 'comment' && kind !== 'sticker') errors.push('kind must be "comment" or "sticker"');

  const text = typeof b.text === 'string' ? b.text.trim() : '';
  if (text.length > MAX_TEXT) errors.push(`text is longer than ${MAX_TEXT} characters`);
  if (kind === 'comment' && !text) errors.push('a comment needs text');

  let sticker: StickerGlyph | null = null;
  if (kind === 'sticker') {
    if (typeof b.sticker === 'string' && (STICKER_KEYS as string[]).includes(b.sticker)) sticker = b.sticker as StickerGlyph;
    else errors.push(`sticker must be one of ${STICKER_KEYS.join(', ')}`);
  }

  let recipient: Recipient = 'team';
  if (b.recipient != null) {
    if (b.recipient === 'team' || b.recipient === 'sakura') recipient = b.recipient;
    else errors.push('recipient must be "team" or "sakura"');
  }

  // v1 records had no anchor: they were all component-anchored.
  const anchor = (t.anchor ?? 'component') as Anchor;
  if (!ANCHORS.includes(anchor)) errors.push(`target.anchor must be one of ${ANCHORS.join(', ')}`);

  let path: string | null = null;
  if (t.path != null) {
    if (isValidPath(t.path)) path = t.path;
    else errors.push('target.path must be a route like /consola, without query or hash');
  }

  let componentId: string | null = null;
  let layoutId: string | null = null;
  let areaId: string | null = null;
  let page: { x: number; y: number } | null = null;
  const storyId = t.storyId != null ? (isValidStoryId(t.storyId) ? t.storyId : (errors.push('target.storyId is invalid'), null)) : null;

  if (anchor === 'component') {
    componentId = str(t.componentId, 140);
    const ref = componentId ? parseComponentId(componentId) : null;
    if (!ref) errors.push('target.componentId must look like ob:<layout>/<area>');
    if (!isValidId(t.layoutId)) errors.push('target.layoutId is invalid');
    if (ref && (ref.layoutId !== t.layoutId || (t.areaId != null && ref.areaId !== t.areaId))) {
      errors.push('target.componentId disagrees with layoutId/areaId');
    }
    layoutId = isValidId(t.layoutId) ? t.layoutId : null;
    areaId = ref?.areaId ?? null;
  } else {
    if (t.componentId != null) errors.push(`target.componentId must be null for a ${anchor} anchor`);
    if (anchor === 'story' && !storyId) errors.push('a story anchor needs target.storyId');
    if (anchor === 'page') {
      if (!path) errors.push('a page anchor needs target.path');
      const p = (t.page && typeof t.page === 'object' ? t.page : null) as Record<string, unknown> | null;
      if (p && isPagePx(p.x) && isPagePx(p.y)) page = { x: Math.round(p.x as number), y: Math.round(p.y as number) };
      else errors.push('a page anchor needs target.page with x and y in CSS pixels');
    }
  }

  let point: { x: number; y: number } | null = null;
  if (t.point != null) {
    const p = t.point as Record<string, unknown>;
    if (isUnit(p.x) && isUnit(p.y)) point = { x: p.x as number, y: p.y as number };
    else errors.push('target.point must have x and y between 0 and 1');
  }

  const bp = (BREAKPOINTS as readonly string[]).includes(t.breakpoint as string) ? (t.breakpoint as Breakpoint) : null;
  const c = (b.context && typeof b.context === 'object' ? b.context : {}) as Record<string, unknown>;
  const surface: Surface = c.surface === 'storybook' || c.surface === 'chromatic' ? c.surface : 'app';

  if (errors.length) return { ok: false, errors };

  const now = opts.now ?? new Date().toISOString();
  return {
    ok: true,
    value: {
      schema: 2,
      ob: 1,
      id: opts.id ?? newId(),
      kind: kind as FeedbackRecord['kind'],
      text,
      sticker,
      recipient,
      target: {
        anchor,
        path,
        page,
        componentId,
        layoutId,
        areaId,
        slot: anchor === 'component' ? str(t.slot, 64) : null,
        component: str(t.component, 64),
        storyId,
        breakpoint: bp,
        placement: anchor === 'component' ? readPlacement(t.placement) : null,
        point: anchor === 'page' ? null : point,
      },
      context: { surface, url: str(c.url, 2000) ?? '', build: str(c.build, 120) },
      author: (str(b.author, 80) ?? '').trim() || 'Anonymous',
      authorId: null,
      status: 'open',
      resolved: false,
      replies: [],
      anchor: null,
      geom: null,
      source: 'oblivion',
      external: {},
      createdAt: now,
      updatedAt: now,
    },
  };
}

/**
 * Where a record is stored and listed (SPEC.md §7): component records by layout, page and story records by route.
 * Story records live under the Storybook route (`/design`) unless they carry their own path.
 */
export type Bucket = { kind: 'layout'; id: string } | { kind: 'path'; id: string };
export function bucketOf(target: Pick<FeedbackTarget, 'anchor' | 'layoutId' | 'path'>): Bucket | null {
  if (target.anchor === 'component') return target.layoutId && isValidId(target.layoutId) ? { kind: 'layout', id: target.layoutId } : null;
  const path = target.path ?? (target.anchor === 'story' ? '/design' : null);
  return path && isValidPath(path) ? { kind: 'path', id: path } : null;
}

export type FeedbackPatch =
  | { status: FeedbackStatus }
  | { reply: { text: string; author?: string } }
  | { text: string }
  /** Moves a pin inside its component or story canvas. */
  | { point: { x: number; y: number } }
  /** Moves a page-anchored pin. */
  | { page: { x: number; y: number } };

export function validatePatch(input: unknown): Result<FeedbackPatch> {
  if (!input || typeof input !== 'object') return { ok: false, errors: ['Body must be an object'] };
  const b = input as Record<string, unknown>;
  if (typeof b.status === 'string') {
    return (STATUSES as string[]).includes(b.status)
      ? { ok: true, value: { status: b.status as FeedbackStatus } }
      : { ok: false, errors: [`status must be one of ${STATUSES.join(', ')}`] };
  }
  if (b.reply && typeof b.reply === 'object') {
    const r = b.reply as Record<string, unknown>;
    const text = typeof r.text === 'string' ? r.text.trim() : '';
    if (!text) return { ok: false, errors: ['reply.text is required'] };
    if (text.length > MAX_TEXT) return { ok: false, errors: [`reply.text is longer than ${MAX_TEXT} characters`] };
    return { ok: true, value: { reply: { text, author: str(r.author, 80) ?? undefined } } };
  }
  if (typeof b.text === 'string') {
    const text = b.text.trim();
    if (!text) return { ok: false, errors: ['text is required'] };
    if (text.length > MAX_TEXT) return { ok: false, errors: [`text is longer than ${MAX_TEXT} characters`] };
    return { ok: true, value: { text } };
  }
  if (b.point && typeof b.point === 'object') {
    const p = b.point as Record<string, unknown>;
    return isUnit(p.x) && isUnit(p.y) ? { ok: true, value: { point: { x: p.x as number, y: p.y as number } } } : { ok: false, errors: ['point must have x and y between 0 and 1'] };
  }
  if (b.page && typeof b.page === 'object') {
    const p = b.page as Record<string, unknown>;
    return isPagePx(p.x) && isPagePx(p.y) ? { ok: true, value: { page: { x: Math.round(p.x as number), y: Math.round(p.y as number) } } } : { ok: false, errors: ['page must have x and y in CSS pixels'] };
  }
  return { ok: false, errors: ['Send { status }, { reply: { text } }, { text }, { point } or { page }'] };
}

/** Apply a validated patch. Pure. A `text` edit only applies to comments; `point` / `page` only to the matching anchor. */
export function applyPatch(rec: FeedbackRecord, patch: FeedbackPatch, now = new Date().toISOString()): FeedbackRecord {
  if ('point' in patch) return rec.target.anchor === 'page' ? rec : { ...rec, target: { ...rec.target, point: patch.point }, updatedAt: now };
  if ('page' in patch) return rec.target.anchor === 'page' ? { ...rec, target: { ...rec.target, page: patch.page }, updatedAt: now } : rec;
  if ('status' in patch) return { ...rec, status: patch.status, resolved: isResolved(patch.status), updatedAt: now };
  if ('text' in patch) return rec.kind === 'comment' ? { ...rec, text: patch.text, updatedAt: now } : rec;
  const reply: FeedbackReply = { id: newId('re'), author: patch.reply.author?.trim() || 'Anonymous', authorId: null, text: patch.reply.text, createdAt: now, editedAt: null };
  return { ...rec, replies: [...rec.replies, reply], updatedAt: now };
}
