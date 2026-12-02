import { describe, expect, it } from "vitest";
import { migrateLegacy } from "./client";

describe("migrating the marking menu's v1 notes", () => {
  const v1 = [
    { id: "nabc1", kind: "feedback", path: "/consola", x: 640, y: 1210, text: "Falta el total", at: Date.UTC(2026, 10, 6) },
    { id: "nabc2", kind: "sakura", path: "/plataforma", x: 10, y: 20, text: "¿Por qué 91%?", at: Date.UTC(2026, 10, 6) },
    { id: "nabc3", kind: "like", path: "/consola", x: 5, y: 6, text: "", at: Date.UTC(2026, 10, 6) },
    { id: "nabc4", kind: "feedback", path: "/consola", x: 1, y: 1, text: "", at: Date.UTC(2026, 10, 6) },
    { id: "nabc5", kind: "dislike", path: "/consola?paciente=9", x: 1, y: 1, text: "", at: Date.UTC(2026, 10, 6) },
  ];

  it("turns notes into page-anchored records and keeps their place, kind and date", () => {
    const recs = migrateLegacy(v1);
    expect(recs.map((r) => r.id)).toEqual(["fb_v1nabc1", "fb_v1nabc2", "fb_v1nabc3"]);
    expect(recs[0]).toMatchObject({ kind: "comment", text: "Falta el total", recipient: "team", createdAt: "2026-11-06T00:00:00.000Z" });
    expect(recs[0].target).toMatchObject({ anchor: "page", path: "/consola", page: { x: 640, y: 1210 } });
    expect(recs[1]).toMatchObject({ kind: "comment", recipient: "sakura" });
    expect(recs[2]).toMatchObject({ kind: "sticker", sticker: "like" });
  });

  it("drops empty notes and paths with a query (rule 8), and ignores junk", () => {
    expect(migrateLegacy(v1).some((r) => r.id.endsWith("nabc4") || r.id.endsWith("nabc5"))).toBe(false);
    expect(migrateLegacy(null)).toEqual([]);
    expect(migrateLegacy([null, 3, "x"])).toEqual([]);
  });

  it("is idempotent: the same note always gets the same id", () => {
    expect(migrateLegacy(v1).map((r) => r.id)).toEqual(migrateLegacy(v1).map((r) => r.id));
  });
});
