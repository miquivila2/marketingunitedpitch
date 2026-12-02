/**
 * The geometry of the journey road: two lanes, the client's on top and Marketing United's below, and one stop per
 * step in order. Coordinates are in the road's SVG viewBox; x is stretched to the road's width, y is not.
 */

export type Lane = 0 | 1;

export const ROAD = { width: 800, height: 200, laneY: [60, 140] as const };

/** The centre of stop `i` of `count`, in viewBox units. */
export function stop(i: number, count: number, lane: Lane) {
  return { x: ((i + 0.5) / count) * ROAD.width, y: ROAD.laneY[lane] };
}

/** The road from stop `i` to the next: straight along a lane, or an S-curve where the work changes hands. */
export function leg(i: number, lanes: Lane[]) {
  const a = stop(i, lanes.length, lanes[i]);
  const b = stop(i + 1, lanes.length, lanes[i + 1]);
  if (a.y === b.y) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  const mid = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`;
}

/** How many times the work changes hands between the client and the team. */
export function handoffs(lanes: Lane[]) {
  return lanes.slice(1).filter((lane, i) => lane !== lanes[i]).length;
}
