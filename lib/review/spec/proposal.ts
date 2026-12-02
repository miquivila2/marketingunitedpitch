/**
 * Layout proposal (lib/review/SPEC.md §5.1, new in v1.1). A reviewer's arrangement of a layout is feedback, never a
 * write to the shipped layout file: the team promotes a proposal through a PR (rule 7, change control).
 */
import { newId, type Result } from './feedback';
import { isValidId } from './ids';
import { BREAKPOINTS, type GridSpec, type SpecIssue, validateSpec } from './layout';

export const MAX_NOTE = 500;
const MAX_AREAS = 64;

export interface LayoutProposal {
  schema: 1;
  id: string;
  layoutId: string;
  spec: GridSpec;
  author: string;
  note: string;
  /** Commit the proposal was made against (NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA), or null. */
  build: string | null;
  createdAt: string;
}

export interface NewLayoutProposal {
  layoutId: string;
  spec: GridSpec;
  note?: string;
  author?: string;
  build?: string | null;
}

/** Structural check before `validateSpec`, so a hostile body can't throw inside it. */
function isGridSpecShape(v: unknown): v is GridSpec {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  const tracks = s.tracks as Record<string, unknown> | undefined;
  const base = tracks?.base as Record<string, unknown> | undefined;
  const nums = (o: Record<string, unknown> | undefined, keys: string[]) => !!o && keys.every((k) => Number.isInteger(o[k]) && (o[k] as number) >= 0 && (o[k] as number) <= 4000);
  if (s.version !== 1 || typeof s.id !== 'string' || !Array.isArray(s.areas) || s.areas.length > MAX_AREAS) return false;
  const TRACK_KEYS = ['minWidth', 'columns', 'rows', 'rowHeight', 'gap'];
  if (!nums(base, TRACK_KEYS)) return false;
  // md / lg tracks are partial overrides: every key they do carry must be a number.
  const partialOk = (o: unknown) => o == null || (typeof o === 'object' && Object.entries(o as object).every(([k, v]) => TRACK_KEYS.includes(k) && Number.isInteger(v) && v >= 0 && v <= 4000));
  if (!partialOk(tracks?.md) || !partialOk(tracks?.lg)) return false;
  const placementOk = (p: unknown) => nums(p as Record<string, unknown> | undefined, ['col', 'row', 'colSpan', 'rowSpan']);
  return s.areas.every((a) => {
    const area = a as Record<string, unknown> | null;
    const pl = area?.placement as Record<string, unknown> | undefined;
    if (!area || typeof area.id !== 'string' || typeof area.slot !== 'string' || !pl) return false;
    return placementOk(pl.base) && BREAKPOINTS.slice(1).every((bp) => pl[bp] == null || placementOk(pl[bp]));
  });
}

/** The only way a proposal is born. Rejects specs with issues: what was saved must render. */
export function validateNewProposal(
  input: unknown,
  opts: { now?: string; id?: string; slotKeys?: string[] } = {},
): Result<LayoutProposal> & { issues?: SpecIssue[] } {
  if (!input || typeof input !== 'object') return { ok: false, errors: ['Body must be an object'] };
  const b = input as Record<string, unknown>;
  const errors: string[] = [];
  if (!isValidId(b.layoutId)) errors.push('layoutId is invalid');
  if (!isGridSpecShape(b.spec)) errors.push('spec is not a GridSpec v1');
  else if (b.spec.id !== b.layoutId) errors.push('spec.id disagrees with layoutId');
  const note = typeof b.note === 'string' ? b.note.trim() : '';
  if (note.length > MAX_NOTE) errors.push(`note is longer than ${MAX_NOTE} characters`);
  if (errors.length) return { ok: false, errors };

  const spec = b.spec as GridSpec;
  const issues = validateSpec(spec, opts.slotKeys);
  if (issues.length) return { ok: false, errors: issues.map((i) => i.message), issues };

  return {
    ok: true,
    value: {
      schema: 1,
      id: opts.id ?? newId('lp'),
      layoutId: b.layoutId as string,
      spec,
      author: (typeof b.author === 'string' ? b.author.slice(0, 80) : '').trim() || 'Anonymous',
      note,
      build: typeof b.build === 'string' ? b.build.slice(0, 120) : null,
      createdAt: opts.now ?? new Date().toISOString(),
    },
  };
}
