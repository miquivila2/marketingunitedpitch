import { describe, expect, it } from "vitest";
import { validateNewFeedback, type FeedbackRecord } from "../spec/feedback";
import { canTouch, parseTokens, signSession, verifySession } from "./session";
import { CAS_SCRIPT, CREATE_SCRIPT, type KV, MAX_PER_BUCKET, PREFIX, RedisStore } from "./store";
import { newBoard } from "../../wireframe/model";

const SECRET = "s".repeat(40);
const NOW = Date.UTC(2026, 10, 9);

describe("invite sessions", () => {
  it("parses tokens, skipping short tokens and nameless entries, and defaults to client", () => {
    const t = parseTokens(JSON.stringify({ ["a".repeat(16)]: { name: " Rodrigo ", role: "client" }, ["b".repeat(16)]: { name: "Felipe", role: "team" }, short: { name: "X" }, ["c".repeat(16)]: { name: "" }, ["d".repeat(16)]: { name: "Ana", role: "admin" } }));
    expect([...t.values()]).toEqual([{ name: "Rodrigo", role: "client" }, { name: "Felipe", role: "team" }, { name: "Ana", role: "client" }]);
    expect(parseTokens("not json").size).toBe(0);
    expect(parseTokens(undefined).size).toBe(0);
  });

  it("round-trips a signed session and rejects tampering, the wrong secret and expiry", () => {
    const v = signSession({ name: "Rodrigo", role: "client" }, SECRET, NOW);
    expect(verifySession(v, SECRET, NOW)).toMatchObject({ name: "Rodrigo", role: "client" });
    const [body, sig] = v.split(".");
    const forged = Buffer.from(JSON.stringify({ name: "Rodrigo", role: "team", exp: 9e9 })).toString("base64url");
    expect(verifySession(`${forged}.${sig}`, SECRET, NOW)).toBeNull();
    expect(verifySession(`${body}.${sig}x`, SECRET, NOW)).toBeNull();
    expect(verifySession(v, "t".repeat(40), NOW)).toBeNull();
    expect(verifySession(v, SECRET, NOW + 31 * 864e5)).toBeNull();
    expect(verifySession(v, undefined, NOW)).toBeNull();
  });

  it("lets authors and the team touch a record, and nobody else", () => {
    expect(canTouch({ name: "Rodrigo", role: "client" }, "Rodrigo")).toBe(true);
    expect(canTouch({ name: "Rodrigo", role: "client" }, "Felipe")).toBe(false);
    expect(canTouch({ name: "Felipe", role: "team" }, "Rodrigo")).toBe(true);
  });
});

/** In-memory KV with the CAS script's semantics, and a hook to slip a write in between read and CAS. */
function fakeKV() {
  const h = new Map<string, Map<string, string>>();
  const s = new Map<string, Set<string>>();
  const hash = (k: string) => h.get(k) ?? (h.set(k, new Map()), h.get(k)!);
  const kv = {
    beforeEval: null as null | (() => void),
    data: h,
    hget: async (k: string, f: string) => h.get(k)?.get(f) ?? null,
    hset: async (k: string, o: Record<string, string>) => (Object.entries(o).forEach(([f, v]) => hash(k).set(f, v)), Object.keys(o).length),
    hdel: async (k: string, ...fs: string[]) => fs.filter((f) => h.get(k)?.delete(f)).length,
    hvals: async (k: string) => [...(h.get(k)?.values() ?? [])],
    hlen: async (k: string) => h.get(k)?.size ?? 0,
    sadd: async (k: string, ...m: string[]) => (m.forEach((x) => (s.get(k) ?? (s.set(k, new Set()), s.get(k)!)).add(x)), m.length),
    smembers: async (k: string) => [...(s.get(k) ?? [])],
    eval: async (script: string, keys: string[], args: string[]) => {
      if (script === CREATE_SCRIPT) {
        if (h.get(keys[0])?.has(args[0])) return 0;
        hash(keys[0]).set(args[0], args[1]);
        return 1;
      }
      expect(script).toBe(CAS_SCRIPT);
      kv.beforeEval?.();
      kv.beforeEval = null;
      if (h.get(keys[0])?.get(args[0]) !== args[1]) return 0;
      hash(keys[0]).set(args[0], args[2]);
      return 1;
    },
  };
  return kv;
}

const rec = (over: Record<string, unknown> = {}, id = "fb_one"): FeedbackRecord => {
  const r = validateNewFeedback({ kind: "comment", text: "Falta el total", author: "Rodrigo", target: { anchor: "component", componentId: "ob:consola-resumen/funnel", layoutId: "consola-resumen", areaId: "funnel", point: { x: 0.3, y: 0.4 } }, ...over }, { id, now: new Date(NOW).toISOString() });
  if (!r.ok) throw new Error(r.errors.join());
  return r.value;
};

describe("RedisStore", () => {
  const layout = { kind: "layout", id: "consola-resumen" } as const;

  it("keys records by bucket under marketing-united:review: and indexes the bucket", async () => {
    const kv = fakeKV();
    const store = new RedisStore(kv as unknown as KV);
    await store.create(layout, rec());
    await store.create({ kind: "path", id: "/consola" }, rec({ target: { anchor: "page", path: "/consola", page: { x: 1, y: 2 } } }, "fb_two"));
    expect([...kv.data.keys()].sort()).toEqual([`${PREFIX}fb:consola-resumen`, `${PREFIX}fb:page:/consola`]);
    expect((await store.listAll()).map((r) => r.id).sort()).toEqual(["fb_one", "fb_two"]);
    expect(await store.get(layout, "fb_one")).toMatchObject({ text: "Falta el total" });
  });

  it("updates through compare-and-set, retrying when someone else wrote first", async () => {
    const kv = fakeKV();
    const store = new RedisStore(kv as unknown as KV);
    await store.create(layout, rec());
    // Another writer changes the record between our read and our CAS: we must retry on top of their write.
    kv.beforeEval = () => void store.update(layout, "fb_one", { status: "in_progress" });
    const next = await store.update(layout, "fb_one", { text: "Falta el total del mes" });
    await new Promise((r) => setTimeout(r, 0));
    const final = await store.get(layout, "fb_one");
    expect(next?.text).toBe("Falta el total del mes");
    expect(final).toMatchObject({ text: "Falta el total del mes", status: "in_progress" });
    expect(await store.update(layout, "fb_missing", { text: "x" })).toBeNull();
  });

  it("removes, and refuses to grow a bucket past its cap", async () => {
    const kv = fakeKV();
    const store = new RedisStore(kv as unknown as KV);
    await store.create(layout, rec());
    expect(await store.remove(layout, "fb_one")).toBe(true);
    expect(await store.remove(layout, "fb_one")).toBe(false);
    kv.hlen = async () => MAX_PER_BUCKET;
    await expect(store.create(layout, rec())).rejects.toThrow("bucket_full");
  });
});

describe("RedisStore wireframe boards", () => {
  it("saves rev by rev and refuses a save based on an older rev", async () => {
    const store = new RedisStore(fakeKV() as unknown as KV);
    const b = newBoard("Prueba");
    const r1 = await store.putBoard(b, 0);
    expect(r1.rev).toBe(1);
    const r2 = await store.putBoard({ ...r1, name: "Segunda" }, 1);
    expect(r2.rev).toBe(2);
    await expect(store.putBoard({ ...r1, name: "Vieja" }, 1)).rejects.toThrow("rev_conflict");
    await expect(store.putBoard({ ...newBoard("Otra"), id: b.id }, 0)).rejects.toThrow("rev_conflict");
    expect((await store.getBoard(b.id))?.name).toBe("Segunda");
    expect((await store.listBoards()).length).toBe(1);
    expect(await store.removeBoard(b.id)).toBe(true);
    expect(await store.removeBoard(b.id)).toBe(false);
    expect(await store.listBoards()).toEqual([]);
  });
});
