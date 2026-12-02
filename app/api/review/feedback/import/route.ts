import type { NextRequest } from "next/server";
import { body, fail, ok, reviewer, storeError } from "@/lib/review/server/http";
import { getStore } from "@/lib/review/server/store";
import { isValidId } from "@/lib/review/spec/ids";
import { fromReviewJs, isReviewJsExport } from "@/lib/review/spec/reviewjs";

/** POST /api/review/feedback/import?layout=:id — a Review.js FeedbackExport (lib/review/SPEC.md §2). Team only. */
export async function POST(req: NextRequest) {
  const who = reviewer(req);
  if (!who) return fail(401, "review_invite_required");
  if (who.role !== "team") return fail(403, "team_only");
  const layoutId = req.nextUrl.searchParams.get("layout") ?? "";
  if (!isValidId(layoutId)) return fail(400, "bad_layout");
  const exp = await body(req);
  if (!isReviewJsExport(exp)) return fail(422, "not_a_reviewjs_export");
  const recs = fromReviewJs(exp, layoutId);
  const attached = recs.filter((r) => r.target.componentId);
  try {
    // Unattached highlights carry page text (rule 8): they are counted, never stored.
    await (await getStore()).upsert({ kind: "layout", id: layoutId }, attached);
    return ok({ imported: attached.length, attached: attached.length, unattached: recs.length - attached.length });
  } catch (e) {
    return storeError(e);
  }
}
