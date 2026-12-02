/**
 * Wireframe boards (docs/plans/review-convergence.md §9): screens drawn from real Storybook stories. Each screen is a
 * surface's shipped chrome (sidebar, header, tab bar) plus a `GridSpec` whose areas render stories by id, so a screen
 * can later be promoted into a page's layout file. Framework-free and pure, so the canvas, the API and the tests
 * share it.
 */
import { isValidId } from "../review/spec/ids";
import { clampPlacement, findFreeSpot, type GridArea, type GridSpec, type GridTracks, type Placement, validateSpec } from "../review/spec/layout";
import { isValidPath, isValidStoryId, newId } from "../review/spec/feedback";

/** consola / plataforma wear the shipped chrome; libre is a blank frame for anything else. */
export type Surface = "consola" | "plataforma" | "libre";
export type Viewport = "desktop" | "phone";
export const SURFACES: Surface[] = ["consola", "plataforma", "libre"];
export const SURFACE_NAME: Record<Surface, string> = { consola: "Consola", plataforma: "Plataforma", libre: "Pantalla libre" };
export const VIEWPORTS: Record<Viewport, { width: number; height: number; tracks: GridTracks; span: { colSpan: number; rowSpan: number } }> = {
  desktop: { width: 1440, height: 900, tracks: { minWidth: 0, columns: 12, rows: 12, rowHeight: 64, gap: 16 }, span: { colSpan: 6, rowSpan: 4 } },
  phone: { width: 390, height: 844, tracks: { minWidth: 0, columns: 4, rows: 16, rowHeight: 64, gap: 12 }, span: { colSpan: 4, rowSpan: 3 } },
};
/** The frame story per surface (components/wireframe/wire-frame.stories.tsx). */
export const FRAME_STORY: Record<Exclude<Surface, "libre">, string> = { consola: "wireframe-frame--consola", plataforma: "wireframe-frame--plataforma" };
export const SURFACE_PATH: Record<Surface, string> = { consola: "/consola", plataforma: "/plataforma", libre: "/" };

/** A cell renders one story. Kept as a GridSpec area so screens and page layouts share one format. */
export const STORY_SLOT = "story";
export type StoryArea = GridArea & { slot: typeof STORY_SLOT; props: { storyId: string; args?: CellArgs } };
/**
 * Per-cell copy and values over the story's own args (e.g. `{ title: "Resumen" }` on PageHeader). Sent to the cell's
 * story through Storybook's preview channel (`updateStoryArgs`), so any text works, accents included. Flat and plain:
 * strings, numbers, booleans, null.
 */
export type CellArgs = Record<string, string | number | boolean | null>;

export interface WireScreen {
  id: string;
  name: string;
  surface: Surface;
  viewport: Viewport;
  /** The route this screen proposes, e.g. /consola/clinicas. */
  path: string;
  /** Position on the board, in board px. */
  x: number;
  y: number;
  layout: GridSpec;
}

export interface WireBoard {
  schema: 1;
  id: string;
  name: string;
  /** Bumped on every save; the store refuses a save based on an older rev. */
  rev: number;
  screens: WireScreen[];
  /** Arrows between screens: the flows. Optional so boards saved before flows still load. */
  flows?: WireFlow[];
  updatedAt: string;
  updatedBy: string;
}

/**
 * One step of a flow: from a cell (what the person clicks) or a whole screen, to the screen it leads to. Drawn as an
 * arrow on the board. The label says what happens ("Toca una clínica", "Si no hay calendario").
 */
export interface WireFlow {
  id: string;
  from: { screen: string; cell: string | null };
  to: { screen: string };
  label: string;
}
export const MAX_FLOW_LABEL = 80;

export type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const shortId = (prefix: string) => newId(prefix).replace("_", "-").slice(0, 16);
/** The component id prefix for a screen's cells: ob:wf-<screen>/<cell> (lib/review/SPEC.md §3). */
export const screenLayoutId = (screenId: string) => `wf-${screenId}`;

export function newBoard(name = "Wireframes", now = new Date().toISOString()): WireBoard {
  return { schema: 1, id: shortId("wb"), name, rev: 0, screens: [], updatedAt: now, updatedBy: "" };
}

export function newScreen(board: WireBoard, surface: Surface, viewport: Viewport, name?: string): WireScreen {
  const id = shortId("s");
  const v = VIEWPORTS[viewport];
  // Place it to the right of the last screen, top-aligned.
  const right = board.screens.reduce((m, s) => Math.max(m, s.x + VIEWPORTS[s.viewport].width), -120);
  return {
    id,
    name: name ?? SURFACE_NAME[surface] + (viewport === "phone" ? " · móvil" : ""),
    surface,
    viewport,
    path: SURFACE_PATH[surface],
    x: right + 120,
    y: 0,
    layout: { version: 1, id: screenLayoutId(id), tracks: { base: { ...v.tracks } }, areas: [] },
  };
}

const tracksOf = (s: WireScreen) => s.layout.tracks.base;
const others = (s: WireScreen, areaId: string) => s.layout.areas.filter((a) => a.id !== areaId).map((a) => a.placement.base);
const overlaps = (a: Placement, b: Placement) => a.col < b.col + b.colSpan && b.col < a.col + a.colSpan && a.row < b.row + b.rowSpan && b.row < a.row + a.rowSpan;

/** Rows grow with the content: always two empty rows below the lowest cell. */
function withRows(s: WireScreen): WireScreen {
  const min = VIEWPORTS[s.viewport].tracks.rows;
  const used = s.layout.areas.reduce((m, a) => Math.max(m, a.placement.base.row + a.placement.base.rowSpan - 1), 0);
  const rows = Math.max(min, used + 2);
  return rows === tracksOf(s).rows ? s : { ...s, layout: { ...s.layout, tracks: { base: { ...tracksOf(s), rows } } } };
}

/** Add a story at the first free spot of its default size. */
/**
 * Put a new area on the screen: at `at` (its top-left grid cell, e.g. where something was dropped) when that spot is
 * free, else at the first free spot of its size.
 */
function insertArea(s: WireScreen, area: Omit<GridArea, "id" | "placement">, span: { colSpan: number; rowSpan: number }, at?: { col: number; row: number }) {
  const t = tracksOf(s);
  const colSpan = Math.min(span.colSpan, t.columns);
  let spot: Placement | null = null;
  if (at) {
    const p = clampPlacement({ col: at.col, row: at.row, colSpan, rowSpan: span.rowSpan }, { ...t, rows: Math.max(t.rows, at.row + span.rowSpan + 1) });
    if (!s.layout.areas.some((a) => overlaps(a.placement.base, p))) spot = p;
  }
  if (!spot) {
    const grown = { ...s.layout, tracks: { base: { ...t, rows: t.rows + span.rowSpan } } };
    spot = findFreeSpot(grown, "base", colSpan, span.rowSpan);
  }
  const cellId = shortId("c");
  const next = { ...area, id: cellId, placement: { base: spot } } as GridArea;
  return { screen: withRows({ ...s, layout: { ...s.layout, areas: [...s.layout.areas, next] } }), cellId };
}

export function addCell(s: WireScreen, storyId: string, label: string, at?: { col: number; row: number }): { screen: WireScreen; cellId: string } {
  if (!isValidStoryId(storyId)) throw new Error(`Invalid story id ${storyId}`);
  return insertArea(s, { slot: STORY_SLOT, label: label.slice(0, 120), props: { storyId } }, VIEWPORTS[s.viewport].span, at);
}

/* ------------------------------ Placeholders ----------------------------- */

/**
 * A placeholder: a wireframe box for something no component covers yet (a picture, a block of copy, a future
 * widget). It renders natively on the canvas, not from a story, and reads as "to design".
 */
export const PLACEHOLDER_SLOT = "placeholder";
export type PlaceholderKind = "box" | "text" | "image" | "button";
export const PLACEHOLDER_KINDS: PlaceholderKind[] = ["box", "text", "image", "button"];
export const PLACEHOLDER_NAME: Record<PlaceholderKind, string> = { box: "Caja", text: "Texto", image: "Imagen", button: "Botón" };
const PLACEHOLDER_SPAN: Record<PlaceholderKind, { colSpan: number; rowSpan: number }> = { box: { colSpan: 4, rowSpan: 3 }, text: { colSpan: 6, rowSpan: 1 }, image: { colSpan: 4, rowSpan: 3 }, button: { colSpan: 2, rowSpan: 1 } };
export const MAX_PLACEHOLDER_TEXT = 200;
export type Placeholder = { kind: PlaceholderKind; text: string };

export const placeholderOf = (a: GridArea): Placeholder | null =>
  a.slot === PLACEHOLDER_SLOT && PLACEHOLDER_KINDS.includes(a.props?.kind as PlaceholderKind) ? { kind: a.props!.kind as PlaceholderKind, text: typeof a.props?.text === "string" ? a.props.text : "" } : null;

export function addPlaceholder(s: WireScreen, kind: PlaceholderKind, text = "", at?: { col: number; row: number }): { screen: WireScreen; cellId: string } {
  const span = PLACEHOLDER_SPAN[kind];
  return insertArea(s, { slot: PLACEHOLDER_SLOT, label: PLACEHOLDER_NAME[kind], props: { kind, text: text.slice(0, MAX_PLACEHOLDER_TEXT) } }, { colSpan: Math.min(span.colSpan, tracksOf(s).columns), rowSpan: span.rowSpan }, at);
}

/* ------------------------------ Cell edits ------------------------------- */

const mapArea = (s: WireScreen, cellId: string, fn: (a: GridArea) => GridArea): WireScreen => ({ ...s, layout: { ...s.layout, areas: s.layout.areas.map((a) => (a.id === cellId ? fn(a) : a)) } });

export const setCellLabel = (s: WireScreen, cellId: string, label: string) => mapArea(s, cellId, (a) => ({ ...a, label: label.slice(0, 120) }));

/** Merge args into a story cell (a value of `undefined` removes that arg; `null` clears them all). */
export function setCellArgs(s: WireScreen, cellId: string, patch: Record<string, string | number | boolean | null | undefined> | null): WireScreen {
  return mapArea(s, cellId, (a) => {
    if (a.slot !== STORY_SLOT) return a;
    const next: CellArgs = patch === null ? {} : { ...(argsOf(a) ?? {}) };
    for (const [k, v] of Object.entries(patch ?? {})) {
      if (v === undefined) delete next[k];
      else next[k] = v;
    }
    const rest = { ...((a.props ?? {}) as Record<string, unknown>) };
    delete rest.args;
    return { ...a, props: Object.keys(next).length ? { ...rest, args: next } : rest };
  });
}

export const setPlaceholder = (s: WireScreen, cellId: string, p: Partial<Placeholder>) =>
  mapArea(s, cellId, (a) => {
    const cur = placeholderOf(a);
    if (!cur) return a;
    const kind = p.kind ?? cur.kind;
    return { ...a, label: p.kind ? PLACEHOLDER_NAME[kind] : a.label, props: { kind, text: (p.text ?? cur.text).slice(0, MAX_PLACEHOLDER_TEXT) } };
  });

/**
 * Move or resize a cell. Clamped to the columns; rows grow downward. Refused (returns the screen unchanged) if the
 * result would overlap another cell, so a screen never holds an invalid layout.
 */
export function placeCell(s: WireScreen, cellId: string, next: Placement): WireScreen {
  const t = tracksOf(s);
  const p = clampPlacement(next, { ...t, rows: Math.max(t.rows, next.row + next.rowSpan + 1) });
  if (others(s, cellId).some((o) => overlaps(o, p))) return s;
  return withRows({ ...s, layout: { ...s.layout, areas: s.layout.areas.map((a) => (a.id === cellId ? { ...a, placement: { base: p } } : a)) } });
}

/* ------------------------------------------------------------------ */
/*                                 Flows                              */
/* ------------------------------------------------------------------ */

export const flowsOf = (b: WireBoard): WireFlow[] => b.flows ?? [];

/** Connect a cell (or a whole screen) to another screen. Refuses self-links and exact duplicates. */
export function addFlow(b: WireBoard, from: WireFlow["from"], to: string, label = ""): { board: WireBoard; flowId: string | null } {
  const src = b.screens.find((s) => s.id === from.screen);
  if (!src || !b.screens.some((s) => s.id === to) || from.screen === to) return { board: b, flowId: null };
  if (from.cell && !src.layout.areas.some((a) => a.id === from.cell)) return { board: b, flowId: null };
  if (flowsOf(b).some((f) => f.from.screen === from.screen && f.from.cell === from.cell && f.to.screen === to)) return { board: b, flowId: null };
  const flow: WireFlow = { id: shortId("f"), from: { screen: from.screen, cell: from.cell ?? null }, to: { screen: to }, label: label.slice(0, MAX_FLOW_LABEL) };
  return { board: { ...b, flows: [...flowsOf(b), flow] }, flowId: flow.id };
}

export const updateFlow = (b: WireBoard, id: string, label: string): WireBoard => ({ ...b, flows: flowsOf(b).map((f) => (f.id === id ? { ...f, label: label.slice(0, MAX_FLOW_LABEL) } : f)) });
export const removeFlow = (b: WireBoard, id: string): WireBoard => ({ ...b, flows: flowsOf(b).filter((f) => f.id !== id) });

/** Drop arrows whose screen or cell is gone. Run after any edit that removes screens or cells. */
export function pruneFlows(b: WireBoard): WireBoard {
  const cells = new Map(b.screens.map((s) => [s.id, new Set(s.layout.areas.map((a) => a.id))]));
  const kept = flowsOf(b).filter((f) => cells.has(f.from.screen) && cells.has(f.to.screen) && (!f.from.cell || cells.get(f.from.screen)!.has(f.from.cell)));
  return kept.length === flowsOf(b).length ? b : { ...b, flows: kept };
}

/* ------------------------------------------------------------------ */
/*                       Duplicate, copy and paste                    */
/* ------------------------------------------------------------------ */

const rightOf = (b: WireBoard) => b.screens.reduce((m, s) => Math.max(m, s.x + VIEWPORTS[s.viewport].width), -120) + 120;

/** A copy of a screen under a new id (so review notes on the original stay there), placed after the last screen. */
export function copyScreen(b: WireBoard, s: WireScreen, name = `${s.name} (copia)`): WireScreen {
  const id = shortId("s");
  return { ...structuredClone(s), id, name: name.slice(0, 80), x: rightOf(b), y: s.y, layout: { ...structuredClone(s.layout), id: screenLayoutId(id) } };
}

export function duplicateScreen(b: WireBoard, screenId: string): { board: WireBoard; screenId: string | null } {
  const s = b.screens.find((x) => x.id === screenId);
  if (!s) return { board: b, screenId: null };
  const copy = copyScreen(b, s);
  return { board: { ...b, screens: [...b.screens, copy] }, screenId: copy.id };
}

/** Paste a cell (from this screen or another) at the first free spot of its size. Its args and label come along. */
export function pasteCell(s: WireScreen, area: GridArea): { screen: WireScreen; cellId: string } | null {
  if (!storyOf(area) && !placeholderOf(area)) return null;
  const t = tracksOf(s);
  const colSpan = Math.min(area.placement.base.colSpan, t.columns);
  const rowSpan = area.placement.base.rowSpan;
  const grown = { ...s.layout, tracks: { base: { ...t, rows: t.rows + rowSpan } } };
  const spot = findFreeSpot(grown, "base", colSpan, rowSpan);
  const cellId = shortId("c");
  const copy = { ...structuredClone(area), id: cellId, placement: { base: spot } };
  return { screen: withRows({ ...s, layout: { ...s.layout, areas: [...s.layout.areas, copy] } }), cellId };
}

/** A whole board under new ids (board and screens), flows remapped, rev 0. */
export function duplicateBoard(b: WireBoard, name = `${b.name} (copia)`, now = new Date().toISOString()): WireBoard {
  const fresh = { ...newBoard(name.slice(0, 120), now), screens: [] as WireScreen[] };
  const ids = new Map<string, string>();
  for (const s of b.screens) {
    const id = shortId("s");
    ids.set(s.id, id);
    fresh.screens.push({ ...structuredClone(s), id, layout: { ...structuredClone(s.layout), id: screenLayoutId(id) } });
  }
  const flows = flowsOf(b).map((f) => ({ ...f, id: shortId("f"), from: { screen: ids.get(f.from.screen)!, cell: f.from.cell }, to: { screen: ids.get(f.to.screen)! } }));
  return { ...fresh, flows };
}

export function removeCell(s: WireScreen, cellId: string): WireScreen {
  return withRows({ ...s, layout: { ...s.layout, areas: s.layout.areas.filter((a) => a.id !== cellId) } });
}

export const argsOf = (a: GridArea): CellArgs | null => {
  const v = a.props?.args;
  return v && typeof v === "object" && !Array.isArray(v) ? (v as CellArgs) : null;
};

const ARG_KEY = /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/;
export function isValidCellArgs(v: unknown): v is CellArgs {
  if (v === undefined) return true;
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const entries = Object.entries(v);
  return entries.length <= 20 && entries.every(([k, x]) => ARG_KEY.test(k) && (x === null || typeof x === "boolean" || (typeof x === "number" && Number.isFinite(x)) || (typeof x === "string" && x.length <= 200)));
}

export const storyOf = (a: GridArea): string | null => (a.slot === STORY_SLOT && typeof a.props?.storyId === "string" ? (a.props.storyId as string) : null);

/* ------------------------------------------------------------------ */
/*                              Validation                            */
/* ------------------------------------------------------------------ */

const MAX_SCREENS = 40;
const MAX_FLOWS = 200;
const MAX_CELLS = 60;
const num = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;

/** What the API accepts. Structural first, so a hostile body never reaches validateSpec. */
export function validateBoard(input: unknown): Result<WireBoard> {
  const errors: string[] = [];
  if (!input || typeof input !== "object") return { ok: false, errors: ["Body must be an object"] };
  const b = input as Record<string, unknown>;
  if (b.schema !== 1) errors.push("schema must be 1");
  if (typeof b.id !== "string" || !/^[a-z0-9-]{3,32}$/.test(b.id)) errors.push("id is invalid");
  if (typeof b.name !== "string" || !b.name.trim() || b.name.length > 120) errors.push("name is invalid");
  if (!Number.isInteger(b.rev) || (b.rev as number) < 0) errors.push("rev is invalid");
  if (!Array.isArray(b.screens) || b.screens.length > MAX_SCREENS) errors.push(`screens must be a list of at most ${MAX_SCREENS}`);
  if (errors.length) return { ok: false, errors };

  const ids = new Set<string>();
  for (const [i, raw] of (b.screens as unknown[]).entries()) {
    const s = raw as Partial<WireScreen> | null;
    const at = `screens[${i}]`;
    if (!s || typeof s !== "object") {
      errors.push(`${at} is not an object`);
      continue;
    }
    if (typeof s.id !== "string" || !isValidId(screenLayoutId(s.id)) || ids.has(s.id)) errors.push(`${at}.id is invalid or repeated`);
    ids.add(String(s.id));
    if (typeof s.name !== "string" || s.name.length > 80) errors.push(`${at}.name is invalid`);
    if (!SURFACES.includes(s.surface as Surface)) errors.push(`${at}.surface is invalid`);
    if (s.viewport !== "desktop" && s.viewport !== "phone") errors.push(`${at}.viewport is invalid`);
    if (!isValidPath(s.path)) errors.push(`${at}.path must be a route without query`);
    if (!num(s.x, -1e5, 1e5) || !num(s.y, -1e5, 1e5)) errors.push(`${at}.x/y are invalid`);
    const l = s.layout as GridSpec | undefined;
    const t = l?.tracks?.base as GridTracks | undefined;
    if (!l || l.version !== 1 || l.id !== screenLayoutId(String(s.id)) || !t || !Array.isArray(l.areas) || l.areas.length > MAX_CELLS) {
      errors.push(`${at}.layout is not a GridSpec v1 for this screen`);
      continue;
    }
    if (![t.columns, t.rows, t.rowHeight, t.gap].every((v) => Number.isInteger(v) && v >= 0 && v <= 400)) errors.push(`${at}.layout tracks are invalid`);
    for (const a of l.areas) {
      const p = a?.placement?.base;
      const content = a && ((a.slot === STORY_SLOT && isValidStoryId(a.props?.storyId)) || (a.slot === PLACEHOLDER_SLOT && PLACEHOLDER_KINDS.includes(a.props?.kind as PlaceholderKind) && typeof a.props?.text === "string" && (a.props.text as string).length <= MAX_PLACEHOLDER_TEXT));
      const ok = a && isValidId(a.id) && content && p && ["col", "row", "colSpan", "rowSpan"].every((k) => Number.isInteger(p[k as keyof Placement]) && (p[k as keyof Placement] as number) >= 1 && (p[k as keyof Placement] as number) <= 400);
      if (!ok) errors.push(`${at}: cell ${String(a?.id)} is invalid`);
      if (a && !isValidCellArgs(a.props?.args)) errors.push(`${at}: cell ${String(a.id)} args must be a flat object of up to 20 strings (≤ 200 chars), numbers, booleans or null`);
      if (a && typeof a.label === "string" && a.label.length > 120) errors.push(`${at}: cell label too long`);
    }
    if (!errors.length) for (const issue of validateSpec(l)) errors.push(`${at}: ${issue.message}`);
  }
  if (b.flows !== undefined) {
    if (!Array.isArray(b.flows) || b.flows.length > MAX_FLOWS) errors.push(`flows must be a list of at most ${MAX_FLOWS}`);
    else {
      const screens = new Map((b.screens as WireScreen[]).map((s) => [s.id, new Set((s.layout?.areas ?? []).map((a) => a.id))]));
      const seen = new Set<string>();
      for (const [i, raw] of (b.flows as unknown[]).entries()) {
        const f = raw as Partial<WireFlow> | null;
        const at = `flows[${i}]`;
        if (!f || typeof f !== "object" || typeof f.id !== "string" || !isValidId(f.id) || seen.has(f.id)) {
          errors.push(`${at}.id is invalid or repeated`);
          continue;
        }
        seen.add(f.id);
        const fromCells = screens.get(String(f.from?.screen));
        if (!fromCells) errors.push(`${at}.from.screen is not on the board`);
        else if (f.from?.cell != null && !fromCells.has(String(f.from.cell))) errors.push(`${at}.from.cell is not on that screen`);
        if (!screens.has(String(f.to?.screen))) errors.push(`${at}.to.screen is not on the board`);
        if (f.from?.screen === f.to?.screen) errors.push(`${at} links a screen to itself`);
        if (typeof f.label !== "string" || f.label.length > MAX_FLOW_LABEL) errors.push(`${at}.label must be text of at most ${MAX_FLOW_LABEL} characters`);
      }
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, value: b as unknown as WireBoard };
}

/* ------------------------------------------------------------------ */
/*                        Story index (palette)                       */
/* ------------------------------------------------------------------ */

export interface StoryEntry {
  id: string;
  title: string;
  name: string;
}

/** Stories a wireframe may place: everything except docs, the review layer and the frames themselves. */
export function storiesFromIndex(index: unknown): StoryEntry[] {
  const entries = (index as { entries?: Record<string, { type?: string; id?: string; title?: string; name?: string }> })?.entries ?? {};
  return Object.values(entries)
    .filter((e) => e.type === "story" && typeof e.id === "string" && typeof e.title === "string" && !/^(Wireframe|OBLIVION)\//.test(e.title))
    .map((e) => ({ id: e.id!, title: e.title!, name: e.name ?? e.id! }))
    .sort((a, b) => a.title.localeCompare(b.title) || a.name.localeCompare(b.name));
}

/** The URL that renders one story inside a cell or frame. */
export function storyUrl(storyId: string, opts: { theme: "light" | "dark"; wire: "on" | "lofi" }, base = "/design"): string {
  return `${base}/iframe.html?id=${encodeURIComponent(storyId)}&viewMode=story&globals=${encodeURIComponent(`theme:${opts.theme};wire:${opts.wire}`)}`;
}
