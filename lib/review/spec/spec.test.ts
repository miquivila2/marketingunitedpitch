/** Every [T] rule in ../SPEC.md. Ported from oblivion-design src/bento/spec/spec.test.ts @ 2e5a944, plus v1.1. */
import { describe, expect, it } from 'vitest';
import { componentIdFromSelector, isValidId, parseComponentId, parseDomId, toComponentId, toDomId, toRelativePoint } from './ids';
import { applyPatch, bucketOf, MAX_TEXT, validateNewFeedback, validatePatch } from './feedback';
import { validateNewProposal } from './proposal';
import { clampPlacement, type GridSpec, validateSpec } from './layout';
import { fromReviewJs, isReviewJsExport, type ReviewJsExport } from './reviewjs';
import ops from './fixtures/ops.layout.json';

const NOW = '2026-11-06T12:00:00.000Z';
const base = {
  kind: 'comment',
  text: 'Axis labels collide at tablet width',
  target: { componentId: 'ob:ops/revenue', layoutId: 'ops', areaId: 'revenue', slot: 'area-chart', component: 'AreaChart', storyId: 'charts-areachart--default', breakpoint: 'md', placement: { col: 1, row: 1, colSpan: 4, rowSpan: 2 }, point: { x: 0.25, y: 0.8 } },
};

describe('§3 component ids', () => {
  it('accepts lowercase ids with single inner dashes, ≤ 64 chars', () => {
    for (const ok of ['ops', 'stat-1', 'a', 'a1-b2-c3', 'x'.repeat(64)]) expect(isValidId(ok)).toBe(true);
    for (const bad of ['', 'Ops', '-a', 'a-', 'a--b', 'a_b', 'a/b', 'x'.repeat(65), 5, null]) expect(isValidId(bad)).toBe(false);
  });

  it('round-trips component and DOM ids', () => {
    const cid = toComponentId('ops', 'release-rate');
    expect(cid).toBe('ob:ops/release-rate');
    expect(parseComponentId(cid)).toEqual({ layoutId: 'ops', areaId: 'release-rate' });
    const dom = toDomId('ops-q4', 'release-rate');
    expect(dom).toBe('ob--ops-q4--release-rate');
    expect(parseDomId(dom)).toEqual({ layoutId: 'ops-q4', areaId: 'release-rate' });
    expect(() => toDomId('a--b', 'c')).toThrow();
  });

  it('recovers the component from a Review.js cssPath selector', () => {
    expect(componentIdFromSelector('#ob--ops--revenue > div:nth-of-type(2) > svg:nth-of-type(1)')).toBe('ob:ops/revenue');
    expect(componentIdFromSelector('#ob--ops--revenue')).toBe('ob:ops/revenue');
    expect(componentIdFromSelector('body > main:nth-of-type(1) > div:nth-of-type(3)')).toBeNull();
    expect(componentIdFromSelector('#other-id > div')).toBeNull();
    expect(componentIdFromSelector(undefined)).toBeNull();
  });
});

describe('§4 layout file', () => {
  it('the shipped ops layout has no issues', () => {
    expect(validateSpec(ops as GridSpec)).toEqual([]);
  });

  it('reports overlap and overflow, which block saving', () => {
    const spec = structuredClone(ops) as GridSpec;
    spec.areas[1].placement.base = { ...spec.areas[0].placement.base };
    spec.areas[2].placement.base = { col: 2, row: 1, colSpan: 9, rowSpan: 1 };
    const kinds = validateSpec(spec).map((i) => i.kind);
    expect(kinds).toContain('overlap');
    expect(kinds).toContain('out-of-bounds');
  });

  it('area ids in the shipped layout are valid component ids', () => {
    for (const a of ops.areas) expect(isValidId(a.id)).toBe(true);
  });
});

describe('§5 feedback record', () => {
  it('builds a full record from a valid comment', () => {
    const r = validateNewFeedback(base, { now: NOW, id: 'fb_test' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toMatchObject({ schema: 2, ob: 1, id: 'fb_test', kind: 'comment', status: 'open', resolved: false, source: 'oblivion', createdAt: NOW, author: 'Anonymous' });
    expect(r.value.target).toMatchObject({ componentId: 'ob:ops/revenue', areaId: 'revenue', breakpoint: 'md', point: { x: 0.25, y: 0.8 } });
  });

  it('accepts a sticker without text', () => {
    const r = validateNewFeedback({ ...base, kind: 'sticker', text: '', sticker: 'approve' });
    expect(r.ok && r.value.sticker).toBe('approve');
  });

  it.each([
    ['unknown kind', { ...base, kind: 'vote' }],
    ['unknown sticker', { ...base, kind: 'sticker', sticker: 'party' }],
    ['empty comment', { ...base, text: '   ' }],
    ['text too long', { ...base, text: 'x'.repeat(MAX_TEXT + 1) }],
    ['point outside 0..1', { ...base, target: { ...base.target, point: { x: 1.2, y: 0 } } }],
    ['malformed component id', { ...base, target: { ...base.target, componentId: 'revenue' } }],
    ['component id disagrees with area', { ...base, target: { ...base.target, areaId: 'other' } }],
    ['component id disagrees with layout', { ...base, target: { ...base.target, layoutId: 'home' } }],
  ])('rejects %s', (_, input) => {
    expect(validateNewFeedback(input).ok).toBe(false);
  });

  it('derives resolved from status', () => {
    const r = validateNewFeedback(base, { now: NOW });
    if (!r.ok) throw new Error('setup');
    for (const [status, resolved] of [['resolved', true], ['wont_fix', true], ['in_progress', false], ['open', false]] as const) {
      const p = validatePatch({ status });
      if (!p.ok) throw new Error(status);
      expect(applyPatch(r.value, p.value, NOW).resolved).toBe(resolved);
    }
    expect(validatePatch({ status: 'done' }).ok).toBe(false);
  });

  it('appends replies', () => {
    const r = validateNewFeedback(base, { now: NOW });
    const p = validatePatch({ reply: { text: 'Fixed in the next build', author: 'Felipe' } });
    if (!r.ok || !p.ok) throw new Error('setup');
    const next = applyPatch(r.value, p.value, NOW);
    expect(next.replies).toHaveLength(1);
    expect(next.replies[0]).toMatchObject({ text: 'Fixed in the next build', author: 'Felipe' });
    expect(validatePatch({ reply: { text: '' } }).ok).toBe(false);
  });
});

describe('§8–9 palette points and arranging', () => {
  it('stores the click as a fraction of the component box, clamped', () => {
    const rect = { left: 100, top: 50, width: 400, height: 200 };
    expect(toRelativePoint(200, 150, rect)).toEqual({ x: 0.25, y: 0.5 });
    expect(toRelativePoint(0, 999, rect)).toEqual({ x: 0, y: 1 });
  });

  it('clamps placement to the grid', () => {
    const t = { minWidth: 0, columns: 4, rows: 3, rowHeight: 100, gap: 8 };
    expect(clampPlacement({ col: 4, row: 3, colSpan: 3, rowSpan: 2 }, t)).toEqual({ col: 2, row: 2, colSpan: 3, rowSpan: 2 });
    expect(clampPlacement({ col: -2, row: 0, colSpan: 9, rowSpan: 0 }, t)).toEqual({ col: 1, row: 1, colSpan: 4, rowSpan: 1 });
  });
});

describe('§2 Review.js import', () => {
  const exp = {
    annotate: '1.6.0', schema: 2, kind: 'annotate-export', exportedAt: NOW, page: '/board', url: 'http://localhost:3000/board', project: 'oblivion',
    exportedViewport: { vw: 1440, vh: 900, dpr: 2 },
    comments: [
      { schema: 2, id: 'c1', page: '/board', url: 'http://localhost:3000/board', type: 'shape', author: 'Ana', authorId: null, text: 'Too dense', color: '#f00', anchor: null, geom: { kind: 'rect', selector: '#ob--ops--revenue > div:nth-of-type(1)', x: 0, y: 0, w: 10, h: 10 }, visibility: 'shared', status: 'in_progress', resolved: false, resolvedBy: null, resolvedAt: null, assignee: null, assignedAt: null, replies: [], createdAt: NOW, updatedAt: NOW, editedAt: null },
      { schema: 2, id: 'c2', page: '/board', url: '', type: 'highlight', author: 'Ana', authorId: null, text: 'Wording', color: '#f00', anchor: { exact: 'Releases', prefix: '', suffix: '' }, geom: null, visibility: 'shared', status: 'open', resolved: false, resolvedBy: null, resolvedAt: null, assignee: null, assignedAt: null, replies: [], createdAt: NOW, updatedAt: NOW, editedAt: null },
      { schema: 2, id: 'c3', page: '/x', url: '', type: 'pin', author: 'Ana', authorId: null, text: 'Elsewhere', color: '#f00', anchor: null, geom: { kind: 'pin', selector: '#ob--home--hero', x: 1, y: 1 }, visibility: 'shared', status: 'open', resolved: false, resolvedBy: null, resolvedAt: null, assignee: null, assignedAt: null, replies: [], createdAt: NOW, updatedAt: NOW, editedAt: null },
    ],
  } as const;

  it('recognises an export', () => {
    expect(isReviewJsExport(exp)).toBe(true);
    expect(isReviewJsExport({ comments: [] })).toBe(false);
  });

  it('re-keys shapes to components, keeps text highlights unattached, drops other layouts', () => {
    const recs = fromReviewJs(structuredClone(exp) as unknown as ReviewJsExport, 'ops', NOW);
    expect(recs.map((r) => r.id)).toEqual(['rjs_c1', 'rjs_c2']);
    expect(recs[0].target.componentId).toBe('ob:ops/revenue');
    expect(recs[0]).toMatchObject({ status: 'in_progress', resolved: false, source: 'reviewjs' });
    expect(recs[1].target.componentId).toBeNull();
    expect(recs[0].target).toMatchObject({ anchor: 'component', path: '/board' });
    expect(recs[1].target.anchor).toBe('page');
    expect(recs[1].anchor?.exact).toBe('Releases');
  });
});

describe('§5 v1.1 anchors, stickers and recipient', () => {
  const page = { kind: 'comment', text: 'Falta el total', target: { anchor: 'page', path: '/consola', page: { x: 640.4, y: 1210 } } };
  const story = { kind: 'sticker', sticker: 'like', target: { anchor: 'story', storyId: 'nexora-console-funnel--all-clinics', point: { x: 0.5, y: 0.5 } } };

  it('defaults to a component anchor and the team, so v1 bodies still validate', () => {
    const r = validateNewFeedback(base, { now: NOW });
    expect(r.ok && r.value.target.anchor).toBe('component');
    expect(r.ok && r.value.recipient).toBe('team');
  });

  it('accepts a page anchor with path and page pixels, rounded, and no component', () => {
    const r = validateNewFeedback(page, { now: NOW });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.target).toMatchObject({ anchor: 'page', path: '/consola', page: { x: 640, y: 1210 }, componentId: null, layoutId: null, point: null });
  });

  it('accepts a story anchor with a story id', () => {
    const r = validateNewFeedback(story, { now: NOW });
    expect(r.ok && r.value.target).toMatchObject({ anchor: 'story', storyId: 'nexora-console-funnel--all-clinics', componentId: null, point: { x: 0.5, y: 0.5 } });
  });

  it('accepts the like / dislike stickers and a note for Sakura', () => {
    expect(validateNewFeedback({ ...base, kind: 'sticker', sticker: 'dislike' }).ok).toBe(true);
    const r = validateNewFeedback({ ...page, recipient: 'sakura' });
    expect(r.ok && r.value.recipient).toBe('sakura');
  });

  it.each([
    ['page anchor without path', { ...page, target: { ...page.target, path: undefined } }],
    ['page anchor without coordinates', { ...page, target: { ...page.target, page: null } }],
    ['negative page coordinates', { ...page, target: { ...page.target, page: { x: -1, y: 0 } } }],
    ['a path with a query (rule 8)', { ...page, target: { ...page.target, path: '/consola?paciente=123' } }],
    ['a path that is a full URL', { ...page, target: { ...page.target, path: 'https://evil.example/consola' } }],
    ['story anchor without a story id', { ...story, target: { anchor: 'story' } }],
    ['malformed story id', { ...story, target: { ...story.target, storyId: 'Funnel' } }],
    ['component id on a page anchor', { ...page, target: { ...page.target, componentId: 'ob:ops/revenue' } }],
    ['unknown anchor', { ...base, target: { ...base.target, anchor: 'pixel' } }],
    ['unknown recipient', { ...base, recipient: 'rodrigo' }],
  ])('rejects %s', (_, input) => {
    expect(validateNewFeedback(input).ok).toBe(false);
  });

  it('buckets component records by layout and page/story records by route', () => {
    expect(bucketOf({ anchor: 'component', layoutId: 'ops', path: '/x' })).toEqual({ kind: 'layout', id: 'ops' });
    expect(bucketOf({ anchor: 'page', layoutId: null, path: '/consola' })).toEqual({ kind: 'path', id: '/consola' });
    expect(bucketOf({ anchor: 'story', layoutId: null, path: null })).toEqual({ kind: 'path', id: '/design' });
    expect(bucketOf({ anchor: 'page', layoutId: null, path: null })).toBeNull();
  });

  it('edits a comment text, never a sticker', () => {
    const c = validateNewFeedback(base, { now: NOW });
    const s = validateNewFeedback({ ...base, kind: 'sticker', sticker: 'like', text: '' }, { now: NOW });
    const p = validatePatch({ text: ' Mejor así ' });
    if (!c.ok || !s.ok || !p.ok) throw new Error('setup');
    expect(applyPatch(c.value, p.value, NOW).text).toBe('Mejor así');
    expect(applyPatch(s.value, p.value, NOW)).toBe(s.value);
    expect(validatePatch({ text: '  ' }).ok).toBe(false);
  });
});

describe('§5 v1.1 moving pins', () => {
  it('moves a component pin by point and a page pin by page, never the other way round', () => {
    const c = validateNewFeedback(base, { now: NOW });
    const pg = validateNewFeedback({ kind: 'comment', text: 'x', target: { anchor: 'page', path: '/consola', page: { x: 1, y: 2 } } }, { now: NOW });
    const toPoint = validatePatch({ point: { x: 0.1, y: 0.9 } });
    const toPage = validatePatch({ page: { x: 10.6, y: 20 } });
    if (!c.ok || !pg.ok || !toPoint.ok || !toPage.ok) throw new Error('setup');
    expect(applyPatch(c.value, toPoint.value, NOW).target.point).toEqual({ x: 0.1, y: 0.9 });
    expect(applyPatch(pg.value, toPage.value, NOW).target.page).toEqual({ x: 11, y: 20 });
    expect(applyPatch(c.value, toPage.value, NOW)).toBe(c.value);
    expect(applyPatch(pg.value, toPoint.value, NOW)).toBe(pg.value);
    expect(validatePatch({ point: { x: 2, y: 0 } }).ok).toBe(false);
    expect(validatePatch({ page: { x: -5, y: 0 } }).ok).toBe(false);
  });
});

describe('§5.1 layout proposals', () => {
  it('accepts a valid arrangement of the layout', () => {
    const r = validateNewProposal({ layoutId: 'ops', spec: ops, note: 'Embudo arriba', author: 'Rodrigo' }, { now: NOW, id: 'lp_test' });
    expect(r.ok && r.value).toMatchObject({ schema: 1, id: 'lp_test', layoutId: 'ops', author: 'Rodrigo', note: 'Embudo arriba', createdAt: NOW });
  });

  it('rejects arrangements with overlaps, the wrong layout, or a malformed spec', () => {
    const bad = structuredClone(ops) as GridSpec;
    bad.areas[1].placement.base = { ...bad.areas[0].placement.base };
    const overlap = validateNewProposal({ layoutId: 'ops', spec: bad });
    expect(overlap.ok).toBe(false);
    expect(overlap.issues?.some((i) => i.kind === 'overlap')).toBe(true);
    expect(validateNewProposal({ layoutId: 'home', spec: ops }).ok).toBe(false);
    expect(validateNewProposal({ layoutId: 'ops', spec: { ...ops, areas: [{ id: 'a', slot: 's', placement: { base: { col: 'x' } } }] } }).ok).toBe(false);
    expect(validateNewProposal({ layoutId: 'ops', spec: { ...ops, tracks: { ...ops.tracks, md: { columns: 'many' } } } }).ok).toBe(false);
    expect(validateNewProposal({ layoutId: 'ops', spec: ops, note: 'x'.repeat(501) }).ok).toBe(false);
  });
});
