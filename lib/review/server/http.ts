/** Shared bits for the /api/review route handlers (lib/review/SPEC.md §6). Server only. */
import type { NextRequest } from "next/server";
import { type Bucket, isValidPath } from "../spec/feedback";
import { isValidId } from "../spec/ids";
import { COOKIE, type Reviewer, reviewerFrom } from "./session";
import { BucketFullError, RevConflictError, StoreReadOnlyError } from "./store";

export const MAX_BODY = 64 * 1024;

export const fail = (status: number, error: string, errors?: string[]) => Response.json({ error, ...(errors ? { errors } : {}) }, { status, headers: { "cache-control": "no-store" } });
export const ok = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });

export const reviewer = (req: NextRequest): Reviewer | null => reviewerFrom(req.cookies.get(COOKIE)?.value);

/** JSON body, capped. Null when it's missing, too big or not JSON. */
export async function body(req: NextRequest, max = MAX_BODY): Promise<unknown | null> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > max) return null;
  const text = await req.text();
  if (text.length > max) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** `?layout=<id>` or `?path=<route>` → bucket. */
export function bucketParam(req: NextRequest): Bucket | null {
  const q = req.nextUrl.searchParams;
  const layout = q.get("layout");
  if (layout != null) return isValidId(layout) ? { kind: "layout", id: layout } : null;
  const p = q.get("path");
  if (p != null) return isValidPath(p) ? { kind: "path", id: p } : null;
  return null;
}

/** The commit this deployment serves, stamped on every record (`context.build`). */
export const build = () => process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ?? null;

/** Store errors → HTTP. */
export function storeError(e: unknown): Response {
  if (e instanceof StoreReadOnlyError) return fail(503, "store_read_only");
  if (e instanceof BucketFullError) return fail(507, "bucket_full");
  if (e instanceof RevConflictError) return Response.json({ error: "rev_conflict", current: e.current }, { status: 409, headers: { "cache-control": "no-store" } });
  console.error("[review]", (e as Error).message);
  return fail(500, "store_error");
}
