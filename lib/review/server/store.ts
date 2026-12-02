/**
 * Feedback and proposal stores (lib/review/SPEC.md §7). Server only.
 *  - RedisStore: Upstash Redis (upstash-kv-lime-pebble) when KV_REST_API_URL / KV_REST_API_TOKEN are set.
 *  - RepoStore: lib/review/feedback/*.json in `next dev`. Never import those files client-side (HMR reload loop).
 *  - Read-only otherwise: writes throw StoreReadOnlyError (503).
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { applyPatch, type Bucket, type FeedbackPatch, type FeedbackRecord } from "../spec/feedback";
import type { LayoutProposal } from "../spec/proposal";
import type { WireBoard } from "../../wireframe/model";
import { isDev } from "./session";

export type StoreKind = "redis" | "repo" | "read-only";

export interface FeedbackStore {
  readonly kind: StoreKind;
  listAll(): Promise<FeedbackRecord[]>;
  list(bucket: Bucket): Promise<FeedbackRecord[]>;
  get(bucket: Bucket, id: string): Promise<FeedbackRecord | null>;
  create(bucket: Bucket, rec: FeedbackRecord): Promise<FeedbackRecord>;
  upsert(bucket: Bucket, recs: FeedbackRecord[]): Promise<number>;
  update(bucket: Bucket, id: string, patch: FeedbackPatch): Promise<FeedbackRecord | null>;
  remove(bucket: Bucket, id: string): Promise<boolean>;
  listProposals(layoutId: string): Promise<LayoutProposal[]>;
  createProposal(p: LayoutProposal): Promise<LayoutProposal>;
  /** Wireframe boards (lib/wireframe). */
  listBoards(): Promise<WireBoard[]>;
  getBoard(id: string): Promise<WireBoard | null>;
  /** Saves `board` as rev `expectedRev + 1`. Throws RevConflictError when the stored rev isn't `expectedRev`. */
  putBoard(board: WireBoard, expectedRev: number): Promise<WireBoard>;
  removeBoard(id: string): Promise<boolean>;
}

export class RevConflictError extends Error {
  constructor(readonly current: WireBoard | null) {
    super("rev_conflict");
  }
}

export class StoreReadOnlyError extends Error {
  constructor() {
    super("store_read_only");
  }
}

/** Records per bucket: generous for a review, small enough that a runaway client can't fill the database. */
export const MAX_PER_BUCKET = 2000;
export class BucketFullError extends Error {
  constructor() {
    super("bucket_full");
  }
}

const newestFirst = (a: FeedbackRecord, b: FeedbackRecord) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);
const bucketKey = (b: Bucket) => (b.kind === "layout" ? `layout:${b.id}` : `path:${b.id}`);

/* ------------------------------------------------------------------ */
/*                                Redis                               */
/* ------------------------------------------------------------------ */

/** The slice of @upstash/redis this store uses (raw strings: automaticDeserialization off). Faked in tests. */
export interface KV {
  hget(key: string, field: string): Promise<string | null>;
  hset(key: string, kv: Record<string, string>): Promise<number>;
  hdel(key: string, ...fields: string[]): Promise<number>;
  hvals(key: string): Promise<string[]>;
  hlen(key: string): Promise<number>;
  sadd(key: string, ...members: string[]): Promise<number>;
  smembers(key: string): Promise<string[]>;
  eval(script: string, keys: string[], args: string[]): Promise<unknown>;
}

export const PREFIX = "marketing-united:review:";
/** Compare-and-set one hash field: the patch logic stays in TypeScript, the write stays atomic. */
/** Create one hash field only if it doesn't exist yet. */
export const CREATE_SCRIPT = `return redis.call('HSETNX', KEYS[1], ARGV[1], ARGV[2])`;
export const CAS_SCRIPT = `if redis.call('HGET', KEYS[1], ARGV[1]) == ARGV[2] then redis.call('HSET', KEYS[1], ARGV[1], ARGV[3]) return 1 else return 0 end`;

export class RedisStore implements FeedbackStore {
  readonly kind = "redis" as const;
  constructor(private kv: KV) {}

  private key(b: Bucket) {
    return b.kind === "layout" ? `${PREFIX}fb:${b.id}` : `${PREFIX}fb:page:${b.id}`;
  }
  private parse(vals: string[]): FeedbackRecord[] {
    return vals.flatMap((v) => {
      try {
        return [JSON.parse(v) as FeedbackRecord];
      } catch {
        return [];
      }
    });
  }

  async listAll() {
    const buckets = await this.kv.smembers(`${PREFIX}index`);
    const all = await Promise.all(
      buckets.map((m) => {
        const [kind, ...rest] = m.split(":");
        return this.list({ kind: kind === "layout" ? "layout" : "path", id: rest.join(":") });
      }),
    );
    return all.flat().sort(newestFirst);
  }
  async list(b: Bucket) {
    return this.parse(await this.kv.hvals(this.key(b))).sort(newestFirst);
  }
  async get(b: Bucket, id: string) {
    const v = await this.kv.hget(this.key(b), id);
    return v ? (this.parse([v])[0] ?? null) : null;
  }
  async create(b: Bucket, rec: FeedbackRecord) {
    if ((await this.kv.hlen(this.key(b))) >= MAX_PER_BUCKET) throw new BucketFullError();
    await this.kv.hset(this.key(b), { [rec.id]: JSON.stringify(rec) });
    await this.kv.sadd(`${PREFIX}index`, bucketKey(b));
    return rec;
  }
  async upsert(b: Bucket, recs: FeedbackRecord[]) {
    if (!recs.length) return 0;
    await this.kv.hset(this.key(b), Object.fromEntries(recs.map((r) => [r.id, JSON.stringify(r)])));
    await this.kv.sadd(`${PREFIX}index`, bucketKey(b));
    return recs.length;
  }
  async update(b: Bucket, id: string, patch: FeedbackPatch) {
    const key = this.key(b);
    for (let attempt = 0; attempt < 5; attempt++) {
      const raw = await this.kv.hget(key, id);
      if (!raw) return null;
      const next = applyPatch(JSON.parse(raw) as FeedbackRecord, patch);
      const ok = await this.kv.eval(CAS_SCRIPT, [key], [id, raw, JSON.stringify(next)]);
      if (Number(ok) === 1) return next;
    }
    throw new Error("update_conflict");
  }
  async remove(b: Bucket, id: string) {
    return (await this.kv.hdel(this.key(b), id)) > 0;
  }
  async listProposals(layoutId: string) {
    return (await this.kv.hvals(`${PREFIX}proposals:${layoutId}`))
      .flatMap((v) => {
        try {
          return [JSON.parse(v) as LayoutProposal];
        } catch {
          return [];
        }
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  async createProposal(p: LayoutProposal) {
    await this.kv.hset(`${PREFIX}proposals:${p.layoutId}`, { [p.id]: JSON.stringify(p) });
    return p;
  }
  async listBoards() {
    return (await this.kv.hvals(`${PREFIX}wireframes`)).flatMap((v) => {
      try {
        return [JSON.parse(v) as WireBoard];
      } catch {
        return [];
      }
    });
  }
  async getBoard(id: string) {
    const v = await this.kv.hget(`${PREFIX}wireframes`, id);
    return v ? (JSON.parse(v) as WireBoard) : null;
  }
  async putBoard(board: WireBoard, expectedRev: number) {
    const key = `${PREFIX}wireframes`;
    const raw = await this.kv.hget(key, board.id);
    const current = raw ? (JSON.parse(raw) as WireBoard) : null;
    if ((current?.rev ?? 0) !== expectedRev) throw new RevConflictError(current);
    const next = { ...board, rev: expectedRev + 1 };
    // New board: nothing to compare, HSETNX-like via the CAS script against an empty field (false == nil in Lua).
    const ok = raw
      ? await this.kv.eval(CAS_SCRIPT, [key], [board.id, raw, JSON.stringify(next)])
      : await this.kv.eval(CREATE_SCRIPT, [key], [board.id, JSON.stringify(next)]);
    if (Number(ok) !== 1) throw new RevConflictError(await this.getBoard(board.id));
    return next;
  }
  async removeBoard(id: string) {
    return (await this.kv.hdel(`${PREFIX}wireframes`, id)) > 0;
  }
}

/* ------------------------------------------------------------------ */
/*                                Repo                                */
/* ------------------------------------------------------------------ */

export const FEEDBACK_DIR = path.join(process.cwd(), "lib", "review", "feedback");
/** `layout--consola-resumen.json`, `path--%2Fconsola.json`, `proposals--consola-resumen.json`. */
const fileName = (b: Bucket) => (b.kind === "layout" ? `layout--${b.id}.json` : `path--${encodeURIComponent(b.id)}.json`);

/** Serialises writes per file inside this process, so concurrent requests don't drop records. */
const locks = new Map<string, Promise<unknown>>();
function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(key) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  locks.set(key, next.catch(() => undefined));
  return next;
}

export class RepoStore implements FeedbackStore {
  constructor(readonly kind: "repo" | "read-only" = "repo") {}

  private async read<T>(file: string): Promise<T[]> {
    try {
      const data = JSON.parse(await fs.readFile(path.join(FEEDBACK_DIR, file), "utf8"));
      return Array.isArray(data) ? (data as T[]) : [];
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw e;
    }
  }
  private async write(file: string, items: unknown[]) {
    if (this.kind !== "repo") throw new StoreReadOnlyError();
    await fs.mkdir(FEEDBACK_DIR, { recursive: true });
    const target = path.join(FEEDBACK_DIR, file);
    const tmp = `${target}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(items, null, 2)}\n`);
    await fs.rename(tmp, target);
  }
  private mutate(b: Bucket, fn: (recs: FeedbackRecord[]) => FeedbackRecord[]) {
    const file = fileName(b);
    return withLock(file, async () => {
      const next = fn(await this.read<FeedbackRecord>(file));
      await this.write(file, [...next].sort((a, c) => a.createdAt.localeCompare(c.createdAt) || a.id.localeCompare(c.id)));
      return next;
    });
  }

  async listAll() {
    let files: string[] = [];
    try {
      files = (await fs.readdir(FEEDBACK_DIR)).filter((f) => /^(layout|path)--.+\.json$/.test(f));
    } catch {}
    return (await Promise.all(files.map((f) => this.read<FeedbackRecord>(f)))).flat().sort(newestFirst);
  }
  async list(b: Bucket) {
    return (await this.read<FeedbackRecord>(fileName(b))).sort(newestFirst);
  }
  async get(b: Bucket, id: string) {
    return (await this.read<FeedbackRecord>(fileName(b))).find((r) => r.id === id) ?? null;
  }
  async create(b: Bucket, rec: FeedbackRecord) {
    await this.mutate(b, (recs) => {
      if (recs.length >= MAX_PER_BUCKET) throw new BucketFullError();
      return [...recs, rec];
    });
    return rec;
  }
  async upsert(b: Bucket, recs: FeedbackRecord[]) {
    await this.mutate(b, (all) => {
      const byId = new Map(all.map((r) => [r.id, r]));
      for (const r of recs) byId.set(r.id, r);
      return [...byId.values()];
    });
    return recs.length;
  }
  async update(b: Bucket, id: string, patch: FeedbackPatch) {
    let out: FeedbackRecord | null = null;
    await this.mutate(b, (recs) => recs.map((r) => (r.id === id ? (out = applyPatch(r, patch)) : r)));
    return out;
  }
  async remove(b: Bucket, id: string) {
    let hit = false;
    await this.mutate(b, (recs) => recs.filter((r) => (r.id === id ? ((hit = true), false) : true)));
    return hit;
  }
  async listProposals(layoutId: string) {
    return (await this.read<LayoutProposal>(`proposals--${layoutId}.json`)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  async createProposal(p: LayoutProposal) {
    const file = `proposals--${p.layoutId}.json`;
    await withLock(file, async () => this.write(file, [...(await this.read<LayoutProposal>(file)), p]));
    return p;
  }
  async listBoards() {
    return this.read<WireBoard>("wireframes.json");
  }
  async getBoard(id: string) {
    return (await this.listBoards()).find((b) => b.id === id) ?? null;
  }
  putBoard(board: WireBoard, expectedRev: number) {
    return withLock("wireframes.json", async () => {
      const all = await this.listBoards();
      const current = all.find((b) => b.id === board.id) ?? null;
      if ((current?.rev ?? 0) !== expectedRev) throw new RevConflictError(current);
      const next = { ...board, rev: expectedRev + 1 };
      await this.write("wireframes.json", current ? all.map((b) => (b.id === board.id ? next : b)) : [...all, next]);
      return next;
    });
  }
  removeBoard(id: string) {
    return withLock("wireframes.json", async () => {
      const all = await this.listBoards();
      const kept = all.filter((b) => b.id !== id);
      if (kept.length === all.length) return false;
      await this.write("wireframes.json", kept);
      return true;
    });
  }
}

/* ------------------------------------------------------------------ */
/*                              Selection                             */
/* ------------------------------------------------------------------ */

/** The Upstash Marketplace integration injects KV_REST_API_*; a direct Upstash setup uses UPSTASH_REDIS_REST_*. */
export function kvEnv(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

let store: Promise<FeedbackStore> | null = null;
export function getStore(): Promise<FeedbackStore> {
  return (store ??= (async () => {
    const env = kvEnv();
    if (env) {
      const { Redis } = await import("@upstash/redis");
      return new RedisStore(new Redis({ url: env.url, token: env.token, automaticDeserialization: false }) as unknown as KV);
    }
    return new RepoStore(isDev() ? "repo" : "read-only");
  })());
}
