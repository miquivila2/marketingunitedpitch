/**
 * The geometry of the journey road: two lanes, the client's on top and Marketing United's below, and one stop per
 * step in order. Coordinates are in pixels: x across the road's measured width, y down its fixed height.
 */

export type Lane = 0 | 1;

export const ROAD = { width: 800, height: 200, laneY: [60, 140] as const };

/** The centre of stop `i` of `count` on a road `width` wide. */
export function stop(i: number, count: number, lane: Lane, width: number = ROAD.width) {
  return { x: ((i + 0.5) / count) * width, y: ROAD.laneY[lane] };
}

/** The road from stop `i` to the next: straight along a lane, or an S-curve where the work changes hands. */
export function leg(i: number, lanes: Lane[], width: number = ROAD.width) {
  const a = stop(i, lanes.length, lanes[i], width);
  const b = stop(i + 1, lanes.length, lanes[i + 1], width);
  if (a.y === b.y) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  const mid = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`;
}
