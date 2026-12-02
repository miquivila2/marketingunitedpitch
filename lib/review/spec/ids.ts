/**
 * Stable component IDs (SPEC.md §3). Framework-free so the server, the
 * Review.js importer and the tests share one definition.
 *
 *   componentId = ob:<layoutId>/<areaId>
 *   domId       = ob--<layoutId>--<areaId>
 */

/** Lowercase, digits, single inner dashes (no "--", no leading/trailing dash) so DOM ids split unambiguously. */
const ID = '[a-z0-9](?:-?[a-z0-9])*';
export const ID_RE = new RegExp(`^${ID}$`);

export const isValidId = (s: unknown): s is string => typeof s === 'string' && s.length <= 64 && ID_RE.test(s);

export interface ComponentRef {
  layoutId: string;
  areaId: string;
}

export function toComponentId(layoutId: string, areaId: string): string {
  if (!isValidId(layoutId) || !isValidId(areaId)) throw new Error(`Invalid component ref ${layoutId}/${areaId}`);
  return `ob:${layoutId}/${areaId}`;
}

export function toDomId(layoutId: string, areaId: string): string {
  if (!isValidId(layoutId) || !isValidId(areaId)) throw new Error(`Invalid component ref ${layoutId}/${areaId}`);
  return `ob--${layoutId}--${areaId}`;
}

const COMPONENT_RE = new RegExp(`^ob:(${ID})/(${ID})$`);
const DOM_RE = new RegExp(`^ob--(${ID})--(${ID})$`);

const ref = (m: RegExpExecArray | null): ComponentRef | null =>
  m && m[1].length <= 64 && m[2].length <= 64 ? { layoutId: m[1], areaId: m[2] } : null;

export const parseComponentId = (id: string): ComponentRef | null => (id.length <= 200 ? ref(COMPONENT_RE.exec(id)) : null);
export const parseDomId = (id: string): ComponentRef | null => (id.length <= 200 ? ref(DOM_RE.exec(id)) : null);

/**
 * Review.js selectors start at the nearest element with an `id`
 * (`#ob--ops--revenue > div:nth-of-type(2) > …`). Recover the component from
 * that leading id. Returns null for anything that doesn't start with one of ours.
 */
export function componentIdFromSelector(selector: string | null | undefined): string | null {
  if (!selector) return null;
  const m = /^#((?:\\.|[^\s>+~.#:[\\])+)/.exec(selector.trim());
  if (!m) return null;
  const raw = m[1].replace(/\\(.)/g, '$1'); // undo CSS.escape for the simple cases it produces
  const ref = parseDomId(raw);
  return ref ? `ob:${ref.layoutId}/${ref.areaId}` : null;
}

/** Fraction of the component's box under the pointer, clamped to 0..1, 4 decimals. */
export function toRelativePoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { x: number; y: number } {
  const f = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 1e4) / 1e4;
  return {
    x: f(rect.width > 0 ? (clientX - rect.left) / rect.width : 0.5),
    y: f(rect.height > 0 ? (clientY - rect.top) / rect.height : 0.5),
  };
}
