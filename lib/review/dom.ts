/**
 * DOM helpers for `Reviewable` (components/review/reviewable.tsx). Framework-free so the shell can call them on
 * elements inside the framed page.
 */

export type Box = { left: number; top: number; width: number; height: number };

/** The component under a node, or null. Works across the frame boundary (same origin). */
export function reviewableAt(node: EventTarget | null): HTMLElement | null {
  const el = node && (node as Node).nodeType === 1 ? (node as Element) : (node as Node | null)?.parentElement ?? null;
  return (el?.closest("[data-ob-id]") as HTMLElement | null) ?? null;
}

/**
 * The visible box of a Reviewable, in its own window's viewport coordinates. The wrapper is `display: contents` and
 * has no box of its own, so this is the union of its children's boxes.
 */
export function reviewableRect(el: Element): Box | null {
  const own = el.getBoundingClientRect();
  if (own.width > 0 || own.height > 0) return { left: own.left, top: own.top, width: own.width, height: own.height };
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  for (const child of Array.from(el.children)) {
    const c = child.getBoundingClientRect();
    if (c.width === 0 && c.height === 0) continue;
    l = Math.min(l, c.left);
    t = Math.min(t, c.top);
    r = Math.max(r, c.right);
    b = Math.max(b, c.bottom);
  }
  return Number.isFinite(l) ? { left: l, top: t, width: r - l, height: b - t } : null;
}

/** What the shell needs to know about a Reviewable: read from its data attributes. */
export function reviewableInfo(el: HTMLElement) {
  return {
    componentId: el.dataset.obId ?? null,
    component: el.dataset.obComponent ?? null,
    storyId: el.dataset.obStory ?? null,
  };
}
