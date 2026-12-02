import { describe, expect, it } from "vitest";
import { ringOffset, ringStep } from "./carousel";

describe("ringOffset", () => {
  it("puts the front slide at 0 and its neighbors at -1 and 1", () => {
    expect(ringOffset(3, 3, 8)).toBe(0);
    expect(ringOffset(4, 3, 8)).toBe(1);
    expect(ringOffset(2, 3, 8)).toBe(-1);
  });

  it("wraps around the ring", () => {
    // On the last slide, the first one is next; on the first, the last one is previous.
    expect(ringOffset(0, 7, 8)).toBe(1);
    expect(ringOffset(7, 0, 8)).toBe(-1);
  });

  it("with two slides, keeps the other one on the right of the first and on the left of the second", () => {
    expect(ringOffset(1, 0, 2)).toBe(1);
    expect(ringOffset(0, 1, 2)).toBe(-1);
  });
});

describe("ringStep", () => {
  it("moves forward and back, wrapping at both ends", () => {
    expect(ringStep(2, 1, 8)).toBe(3);
    expect(ringStep(7, 1, 8)).toBe(0);
    expect(ringStep(0, -1, 8)).toBe(7);
  });
});
