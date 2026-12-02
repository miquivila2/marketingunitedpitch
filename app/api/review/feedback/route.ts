import type { NextRequest } from "next/server";
import { body, bucketParam, build, fail, ok, reviewer, storeError } from "@/lib/review/server/http";
import { getStore } from "@/lib/review/server/store";
import { bucketOf, CLIENT_STICKERS, validateNewFeedback } from "@/lib/review/spec/feedback";

/** GET /api/review/feedback[?layout=|?path=] — records in one bucket, or every record (the shell's list). */
export async function GET(req: NextRequest) {
  const store = await getStore();
  const q = req.nextUrl.searchParams;
  try {
    if (!q.has("layout") && !q.has("path")) return ok(await store.listAll());
    const b = bucketParam(req);
    return b ? ok(await store.list(b)) : fail(400, "bad_bucket");
  } catch (e) {
    return storeError(e);
  }
}

/** POST /api/review/feedback — create a record. The author is the invite's name, never the body's. */
export async function POST(req: NextRequest) {
  const who = reviewer(req);
  if (!who) return fail(401, "review_invite_required");
  const input = await body(req);
  if (!input || typeof input !== "object") return fail(400, "bad_body");
  const raw = input as Record<string, unknown>;
  const r = validateNewFeedback({ ...raw, author: who.name, context: { ...(raw.context as object), build: build() } });
  if (!r.ok) return fail(422, "invalid_feedback", r.errors);
  if (who.role === "client" && r.value.sticker && !CLIENT_STICKERS.includes(r.value.sticker)) return fail(403, "sticker_not_allowed");
  const b = bucketOf(r.value.target);
  if (!b) return fail(422, "invalid_feedback", ["record has no bucket"]);
  try {
    return ok(await (await getStore()).create(b, r.value), 201);
  } catch (e) {
    return storeError(e);
  }
}
