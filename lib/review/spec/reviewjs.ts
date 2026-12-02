/**
 * Review.js interop (SPEC.md §2). Based on oblivion-design src/bento/spec/reviewjs.ts @ 2e5a944; v1.1 adds anchor, path, recipient.
 * Maps an `@reviewjs/annotate` FeedbackExport
 * (schema 2) into our records, re-keying each comment to a component through
 * the `#ob--<layout>--<area>` prefix Review.js's cssPath produces.
 */
import { componentIdFromSelector, isValidId, parseComponentId } from './ids';
import { type AnnotateGeom, type FeedbackRecord, type FeedbackStatus, isResolved, isValidPath, MAX_TEXT, newId, STATUSES } from './feedback';

interface AnnotateComment {
  id: string;
  url?: string;
  type?: string;
  author?: string;
  authorId?: string | null;
  text?: string;
  anchor?: { exact: string; prefix: string; suffix: string } | null;
  geom?: AnnotateGeom | null;
  status?: string;
  replies?: { id: string; author: string; authorId: string | null; text: string; createdAt: string; editedAt: string | null }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewJsExport {
  kind: 'annotate-export';
  schema: 2;
  url?: string;
  comments: AnnotateComment[];
}

/** The route of a Review.js comment URL, without query or hash (rule 8), or null. */
function pathOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const p = new URL(url, 'http://x').pathname;
    return isValidPath(p) ? p : null;
  } catch {
    return null;
  }
}

export function isReviewJsExport(v: unknown): v is ReviewJsExport {
  const o = v as ReviewJsExport;
  return Boolean(o && o.kind === 'annotate-export' && o.schema === 2 && Array.isArray(o.comments));
}

/** Records from a Review.js export, for one layout. Comments that point at another layout are dropped. */
export function fromReviewJs(exp: ReviewJsExport, layoutId: string, now = new Date().toISOString()): FeedbackRecord[] {
  if (!isValidId(layoutId)) throw new Error('Invalid layout id');
  const out: FeedbackRecord[] = [];
  for (const c of exp.comments.slice(0, 500)) {
    if (!c || typeof c.id !== 'string') continue;
    const selector = c.geom && 'selector' in c.geom ? c.geom.selector : undefined;
    const componentId = componentIdFromSelector(selector);
    const ref = componentId ? parseComponentId(componentId) : null;
    if (ref && ref.layoutId !== layoutId) continue;
    const status: FeedbackStatus = (STATUSES as string[]).includes(c.status ?? '') ? (c.status as FeedbackStatus) : 'open';
    out.push({
      schema: 2,
      ob: 1,
      // Keep Review.js's id so a re-import is idempotent.
      id: `rjs_${String(c.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || newId('x')}`,
      kind: 'comment',
      text: String(c.text ?? '').slice(0, MAX_TEXT),
      sticker: null,
      recipient: 'team',
      target: {
        anchor: ref ? 'component' : 'page',
        path: pathOf(c.url ?? exp.url),
        page: null,
        componentId: ref ? componentId : null,
        layoutId,
        areaId: ref?.areaId ?? null,
        slot: null,
        component: null,
        storyId: null,
        breakpoint: null,
        placement: null,
        point: null,
      },
      context: { surface: 'app', url: String(c.url ?? exp.url ?? '').slice(0, 2000), build: null },
      author: String(c.author ?? 'Reviewer').slice(0, 80),
      authorId: c.authorId ?? null,
      status,
      resolved: isResolved(status),
      replies: Array.isArray(c.replies) ? c.replies.slice(0, 200) : [],
      anchor: c.anchor ?? null,
      geom: c.geom ?? null,
      source: 'reviewjs',
      external: {},
      createdAt: c.createdAt ?? now,
      updatedAt: c.updatedAt ?? now,
    });
  }
  return out;
}
