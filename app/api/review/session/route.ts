import type { NextRequest } from "next/server";
import { ok, reviewer } from "@/lib/review/server/http";
import { getStore } from "@/lib/review/server/store";

/** GET /api/review/session — may this viewer write, as whom, and to what store (lib/review/SPEC.md §6). */
export async function GET(req: NextRequest) {
  const who = reviewer(req);
  const store = await getStore();
  return ok({ canWrite: Boolean(who) && store.kind !== "read-only", author: who?.name ?? null, role: who?.role ?? null, store: store.kind });
}
