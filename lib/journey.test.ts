import { describe, expect, it } from "vitest";
import { ROAD, handoffs, leg, stop, type Lane } from "./journey";

// The real journey: Solicitud, Propuesta, Anticipo, Plan, En plaza, En vivo, Cobro, Reporte.
const LANES: Lane[] = [0, 1, 0, 1, 1, 0, 1, 0];

describe("stop", () => {
  it("spreads the stops evenly and puts each on its lane", () => {
    expect(stop(0, 8, 0)).toEqual({ x: 50, y: ROAD.laneY[0] });
    expect(stop(7, 8, 1)).toEqual({ x: 750, y: ROAD.laneY[1] });
  });
});

describe("leg", () => {
  it("runs straight when the same side does two steps in a row", () => {
    expect(leg(3, LANES)).toBe("M 350 140 L 450 140");
  });

  it("curves across the lanes when the work changes hands", () => {
    expect(leg(0, LANES)).toBe("M 50 60 C 100 60, 100 140, 150 140");
  });
});

describe("handoffs", () => {
  it("counts every change of hands", () => {
    expect(handoffs(LANES)).toBe(6);
  });
});
