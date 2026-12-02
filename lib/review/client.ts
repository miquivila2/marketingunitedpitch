/**
 * Browser side of the review store (lib/review/SPEC.md §6–7). `remote` talks to /api/review; `local` keeps records
 * in this browser (localStorage) when no API answers or it refuses writes. Ported from oblivion-design
 * src/bento/client.ts, reshaped for buckets and the shell's single list.
 */
import { applyPatch, bucketOf, type FeedbackPatch, type FeedbackRecord, type NewFeedback, validateNewFeedback } from "./spec/feedback";

export interface ReviewClient {
  readonly mode: "remote" | "local";
  /** Every record the shell may show. */
  list(): Promise<FeedbackRecord[]>;
  create(input: NewFeedback): Promise<FeedbackRecord>;
  patch(rec: FeedbackRecord, patch: FeedbackPatch): Promise<FeedbackRecord>;
  remove(rec: FeedbackRecord): Promise<void>;
}

/* ------------------------------------------------------------------ */
/*                               Local                                */
/* ------------------------------------------------------------------ */

export const LOCAL_KEY = "oblivion-review:v2";
/** The marking menu's first store (PR #18): page pixels per path. Migrated once, then cleared. */
export const LEGACY_KEY = "oblivion-review-notes:v1";

type LegacyNote = { id: string; kind: "feedback" | "sakura" | "like" | "dislike"; path: string; x: number; y: number; text: string; at: number };

/** v1 notes become page-anchored records. Empty notes are dropped; nothing else is lost. Pure, for tests. */
export function migrateLegacy(notes: unknown, author = "Equipo"): FeedbackRecord[] {
  if (!Array.isArray(notes)) return [];
  const out: FeedbackRecord[] = [];
  for (const n of notes as LegacyNote[]) {
    if (!n || typeof n !== "object") continue;
    const sticker = n.kind === "like" || n.kind === "dislike";
    const r = validateNewFeedback(
      {
        kind: sticker ? "sticker" : "comment",
        sticker: sticker ? n.kind : null,
        text: sticker ? "" : n.text,
        recipient: n.kind === "sakura" ? "sakura" : "team",
        author,
        target: { anchor: "page", path: n.path, page: { x: n.x, y: n.y } },
        context: { surface: "app", url: n.path },
      },
      { now: new Date(Number.isFinite(n.at) ? n.at : Date.now()).toISOString(), id: `fb_v1${String(n.id).replace(/[^a-z0-9]/gi, "").slice(0, 16)}` },
    );
    if (r.ok) out.push(r.value);
  }
  return out;
}

function readLocal(): FeedbackRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    let recs = raw ? (JSON.parse(raw) as FeedbackRecord[]) : [];
    if (!Array.isArray(recs)) recs = [];
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const known = new Set(recs.map((r) => r.id));
      recs = [...recs, ...migrateLegacy(JSON.parse(legacy)).filter((r) => !known.has(r.id))];
      localStorage.setItem(LOCAL_KEY, JSON.stringify(recs));
      localStorage.removeItem(LEGACY_KEY);
    }
    return recs;
  } catch {
    return [];
  }
}

function writeLocal(recs: FeedbackRecord[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(recs));
  } catch {}
}

export function localClient(): ReviewClient {
  return {
    mode: "local",
    list: async () => readLocal(),
    create: async (input) => {
      const r = validateNewFeedback(input);
      if (!r.ok) throw new Error(r.errors.join("; "));
      writeLocal([...readLocal(), r.value]);
      return r.value;
    },
    patch: async (rec, patch) => {
      const next = applyPatch(rec, patch);
      writeLocal(readLocal().map((r) => (r.id === rec.id ? next : r)));
      return next;
    },
    remove: async (rec) => writeLocal(readLocal().filter((r) => r.id !== rec.id)),
  };
}

/* ------------------------------------------------------------------ */
/*                               Remote                               */
/* ------------------------------------------------------------------ */

export class StoreUnavailableError extends Error {}

async function ok<T>(res: Response): Promise<T> {
  if (res.ok) return (res.status === 204 ? undefined : await res.json()) as T;
  let msg = res.statusText;
  try {
    const body = (await res.json()) as { error?: string; errors?: string[] };
    msg = [body.error, ...(body.errors ?? [])].filter(Boolean).join(": ") || msg;
  } catch {
    /* not JSON */
  }
  // 401: no review invite; 503: read-only store. The shell keeps working locally.
  if (res.status === 401 || res.status === 503) throw new StoreUnavailableError(msg);
  throw new Error(msg);
}

const bucketQuery = (rec: FeedbackRecord) => {
  const b = bucketOf(rec.target);
  if (!b) throw new Error("record has no bucket");
  return b.kind === "layout" ? `layout=${encodeURIComponent(b.id)}` : `path=${encodeURIComponent(b.id)}`;
};

export function remoteClient(endpoint = "/api/review"): ReviewClient {
  const base = endpoint.replace(/\/+$/, "");
  const json = (method: string, body?: unknown): RequestInit => ({ method, credentials: "same-origin", headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  return {
    mode: "remote",
    list: () => fetch(`${base}/feedback`, { credentials: "same-origin" }).then((r) => ok<FeedbackRecord[]>(r)),
    create: (input) => fetch(`${base}/feedback`, json("POST", input)).then((r) => ok<FeedbackRecord>(r)),
    patch: (rec, patch) => fetch(`${base}/feedback/${encodeURIComponent(rec.id)}?${bucketQuery(rec)}`, json("PATCH", patch)).then((r) => ok<FeedbackRecord>(r)),
    remove: (rec) => fetch(`${base}/feedback/${encodeURIComponent(rec.id)}?${bucketQuery(rec)}`, json("DELETE")).then((r) => ok<void>(r)),
  };
}

/**
 * Once a viewer may write to the shared store, move the notes kept in this browser there (v1 notes included, via
 * the migration), so nothing they left before the invite is lost. Each note that the API takes is removed locally;
 * the rest stay for next time. The API signs them with the invite's name.
 */
export async function uploadLocal(remote: ReviewClient): Promise<number> {
  const recs = readLocal();
  if (!recs.length) return 0;
  const left: FeedbackRecord[] = [];
  for (const r of recs) {
    try {
      await remote.create({ kind: r.kind, text: r.text, sticker: r.sticker, recipient: r.recipient, target: r.target, context: r.context });
    } catch {
      left.push(r);
    }
  }
  writeLocal(left);
  return recs.length - left.length;
}

/** What the API says about this viewer: whether they may write, and as whom. */
export type ReviewSession = { canWrite: boolean; author: string | null; store: "redis" | "repo" | "read-only" };

/**
 * Remote when `${endpoint}/session` answers with JSON and the viewer may write; otherwise local, so the review layer
 * always works. A viewer without an invite therefore sees only their own browser's notes.
 */
export async function autoClient(endpoint = "/api/review"): Promise<{ client: ReviewClient; session: ReviewSession | null }> {
  try {
    const res = await fetch(`${endpoint}/session`, { credentials: "same-origin", signal: AbortSignal.timeout(3000) });
    if (res.ok && (res.headers.get("content-type") ?? "").includes("application/json")) {
      const session = (await res.json()) as ReviewSession;
      if (!session.canWrite) return { client: localClient(), session };
      const client = remoteClient(endpoint);
      await uploadLocal(client);
      return { client, session };
    }
  } catch {
    /* unreachable */
  }
  return { client: localClient(), session: null };
}
