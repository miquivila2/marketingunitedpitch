/**
 * Where slide `i` sits relative to the one in front (`at`) on a ring of `n` slides: 0 is in front, 1 the next one to
 * the right, -1 the previous one to the left. The ring wraps, so from the last slide the next one is the first.
 */
export function ringOffset(i: number, at: number, n: number): number {
  const half = Math.floor(n / 2);
  return ((((i - at + half) % n) + n) % n) - half;
}

/** The slide `step` places away from `at` on a ring of `n` slides (step 1 is next, -1 is previous). */
export function ringStep(at: number, step: number, n: number): number {
  return (((at + step) % n) + n) % n;
}
