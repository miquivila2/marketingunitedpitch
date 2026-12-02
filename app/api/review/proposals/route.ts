import type { NextRequest } from "next/server";
import { body, build, fail, ok, reviewer, storeError } from "@/lib/review/server/http";
import { getStore } from "@/lib/review/server/store";
import { isValidId } from "@/lib/review/spec/ids";
import { validateNewProposal } from "@/lib/review/spec/proposal";

/** GET /api/review/proposals?layout=:id — layout proposals, newest first (lib/review/SPEC.md §5.1). */
export async function GET(req: NextRequest) {
  const layoutId = req.nextUrl.searchParams.get("layout") ?? "";
  if (!isValidId(layoutId)) return fail(400, "bad_layout");
  try {
    return ok(await (await getStore()).listProposals(layoutId));
  } catch (e) {
    return storeError(e);
  }
}

/** POST /api/review/proposals — save an arrangement as a proposal. Never writes the shipped layout (rule 7). */
export async function POST(req: NextRequest) {
  const who = reviewer(req);
  if (!who) return fail(401, "review_invite_required");
  const input = await body(req);
  if (!input || typeof input !== "object") return fail(400, "bad_body");
  const r = validateNewProposal({ ...(input as object), author: who.name, build: build() });
  if (!r.ok) return fail(422, "invalid_proposal", r.errors);
  try {
    return ok(await (await getStore()).createProposal(r.value), 201);
  } catch (e) {
    return storeError(e);
  }
}
