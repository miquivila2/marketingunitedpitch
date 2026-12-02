/* Ported unchanged from bento-grid-tooling/claude-ds/src/components/ds/layout-grid/spec.ts. See ../SPEC.md §4. */
/**
 * LayoutGrid spec — the single source of truth for a designed layout.
 *
 * Plain, serializable JSON on purpose: the same file drives the browser
 * editor, the shipped static render, and (later) the paper / Figma layout
 * grids. Nothing in here knows about React.
 */

export const BREAKPOINTS = ["base", "md", "lg"] as const;
export type Breakpoint = (typeof BREAKPOINTS)[number];

/** Track settings for one breakpoint. */
export interface GridTracks {
  /** Container width (px) where this breakpoint starts. `base` is always 0. */
  minWidth: number;
  /** Number of columns. */
  columns: number;
  /** Number of explicit rows. Content past this falls into auto rows. */
  rows: number;
  /** Row height in px. */
  rowHeight: number;
  /** Gap between cells in px (row and column). */
  gap: number;
}

/** Where an area sits on the grid. 1-based, like CSS grid lines. */
export interface Placement {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
  /** Hide the area at this breakpoint. */
  hidden?: boolean;
}

export interface GridArea {
  /** Stable id, unique inside the spec. */
  id: string;
  /** Key into the `slots` registry: which component renders here. */
  slot: string;
  /** Human label shown in the editor and handoff docs. */
  label?: string;
  /** Serializable props passed to the slot component. */
  props?: Record<string, unknown>;
  /** `base` is required; `md` and `lg` override and cascade upward. */
  placement: { base: Placement } & Partial<Record<Exclude<Breakpoint, "base">, Placement>>;
}

export interface GridSpec {
  $schema?: string;
  version: 1;
  id: string;
  name?: string;
  /**
   * Locked specs are final: the editor refuses changes and
   * `DesignableGrid` always renders the static grid.
   */
  locked?: boolean;
  tracks: { base: GridTracks } & Partial<Record<Exclude<Breakpoint, "base">, Partial<GridTracks>>>;
  areas: GridArea[];
}

/* ------------------------------------------------------------------ */
/*                              Resolution                            */
/* ------------------------------------------------------------------ */

/** Breakpoint tracks with `md → base` and `lg → md → base` fallbacks. */
export function resolveTracks(spec: GridSpec, bp: Breakpoint): GridTracks {
  const order = BREAKPOINTS.slice(0, BREAKPOINTS.indexOf(bp) + 1);
  return order.reduce<GridTracks>(
    (acc, key) => ({ ...acc, ...(spec.tracks[key] ?? {}) }),
    { ...spec.tracks.base, minWidth: 0 },
  );
}

/** The placement an area actually uses at a breakpoint. */
export function resolvePlacement(area: GridArea, bp: Breakpoint): Placement {
  let out = area.placement.base;
  for (const key of BREAKPOINTS.slice(1, BREAKPOINTS.indexOf(bp) + 1)) {
    const override = area.placement[key as Exclude<Breakpoint, "base">];
    if (override) out = override;
  }
  return out;
}

/** True when the area has its own placement at `bp` rather than inheriting. */
export function hasOverride(area: GridArea, bp: Breakpoint) {
  return bp === "base" || Boolean(area.placement[bp]);
}

/** Clamp a placement so it fits inside the given tracks. */
export function clampPlacement(p: Placement, t: GridTracks): Placement {
  const colSpan = Math.max(1, Math.min(t.columns, Math.round(p.colSpan)));
  const rowSpan = Math.max(1, Math.min(t.rows, Math.round(p.rowSpan)));
  return {
    ...p,
    colSpan,
    rowSpan,
    col: Math.max(1, Math.min(t.columns - colSpan + 1, Math.round(p.col))),
    row: Math.max(1, Math.min(t.rows - rowSpan + 1, Math.round(p.row))),
  };
}

/* ------------------------------------------------------------------ */
/*                              Validation                            */
/* ------------------------------------------------------------------ */

export interface SpecIssue {
  breakpoint: Breakpoint;
  areaId: string;
  kind: "out-of-bounds" | "overlap" | "unknown-slot";
  message: string;
}

function overlaps(a: Placement, b: Placement) {
  return (
    a.col < b.col + b.colSpan &&
    b.col < a.col + a.colSpan &&
    a.row < b.row + b.rowSpan &&
    b.row < a.row + a.rowSpan
  );
}

/**
 * Checks every breakpoint for areas that overflow the grid or overlap.
 * Run it before locking; `DesignableGrid` warns in dev when it fails.
 */
export function validateSpec(spec: GridSpec, slotKeys?: string[]): SpecIssue[] {
  const issues: SpecIssue[] = [];
  const ids = new Set<string>();
  for (const area of spec.areas) {
    if (ids.has(area.id)) {
      issues.push({ breakpoint: "base", areaId: area.id, kind: "overlap", message: `Duplicate area id "${area.id}"` });
    }
    ids.add(area.id);
    if (slotKeys && !slotKeys.includes(area.slot)) {
      issues.push({ breakpoint: "base", areaId: area.id, kind: "unknown-slot", message: `Slot "${area.slot}" is not registered` });
    }
  }
  for (const bp of BREAKPOINTS) {
    const t = resolveTracks(spec, bp);
    const visible = spec.areas
      .map((a) => ({ a, p: resolvePlacement(a, bp) }))
      .filter(({ p }) => !p.hidden);
    for (const { a, p } of visible) {
      if (p.col < 1 || p.row < 1 || p.col + p.colSpan - 1 > t.columns || p.row + p.rowSpan - 1 > t.rows) {
        issues.push({ breakpoint: bp, areaId: a.id, kind: "out-of-bounds", message: `"${a.label ?? a.id}" overflows the ${t.columns}×${t.rows} grid at ${bp}` });
      }
    }
    for (let i = 0; i < visible.length; i++) {
      for (let j = i + 1; j < visible.length; j++) {
        if (overlaps(visible[i].p, visible[j].p)) {
          issues.push({ breakpoint: bp, areaId: visible[j].a.id, kind: "overlap", message: `"${visible[i].a.label ?? visible[i].a.id}" and "${visible[j].a.label ?? visible[j].a.id}" overlap at ${bp}` });
        }
      }
    }
  }
  return issues;
}

/** First free slot of the given size, scanning row by row. */
export function findFreeSpot(
  spec: GridSpec,
  bp: Breakpoint,
  colSpan: number,
  rowSpan: number,
): Placement {
  const t = resolveTracks(spec, bp);
  const taken = spec.areas.map((a) => resolvePlacement(a, bp)).filter((p) => !p.hidden);
  const cs = Math.min(colSpan, t.columns);
  for (let row = 1; row <= t.rows - rowSpan + 1; row++) {
    for (let col = 1; col <= t.columns - cs + 1; col++) {
      const candidate = { col, row, colSpan: cs, rowSpan };
      if (!taken.some((p) => overlaps(p, candidate))) return candidate;
    }
  }
  return { col: 1, row: t.rows + 1, colSpan: cs, rowSpan };
}

/* ------------------------------------------------------------------ */
/*                              CSS output                            */
/* ------------------------------------------------------------------ */

const safe = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "-");

/**
 * Turns a spec into plain CSS. Breakpoints are **container queries**, so a
 * grid responds to the box it lives in (a canvas frame, a sidebar, a page),
 * not to the window. No JavaScript runs at render time.
 */
export function specToCss(spec: GridSpec): string {
  const root = `[data-ds-grid="${safe(spec.id)}"]`;
  const blocks: string[] = [
    `${root}{container-type:inline-size;container-name:ds-${safe(spec.id)};width:100%}`,
  ];
  for (const bp of BREAKPOINTS) {
    if (bp !== "base" && !spec.tracks[bp] && !spec.areas.some((a) => a.placement[bp])) continue;
    const t = resolveTracks(spec, bp);
    const rules: string[] = [
      `${root}>[data-ds-grid-inner]{display:grid;grid-template-columns:repeat(${t.columns},minmax(0,1fr));grid-template-rows:repeat(${t.rows},${t.rowHeight}px);grid-auto-rows:${t.rowHeight}px;gap:${t.gap}px}`,
    ];
    for (const area of spec.areas) {
      const p = resolvePlacement(area, bp);
      rules.push(
        p.hidden
          ? `${root} [data-ds-area="${safe(area.id)}"]{display:none}`
          : `${root} [data-ds-area="${safe(area.id)}"]{display:block;grid-column:${p.col} / span ${p.colSpan};grid-row:${p.row} / span ${p.rowSpan}}`,
      );
    }
    blocks.push(
      bp === "base"
        ? rules.join("\n")
        : `@container ds-${safe(spec.id)} (min-width:${t.minWidth}px){\n${rules.join("\n")}\n}`,
    );
  }
  return blocks.join("\n");
}
