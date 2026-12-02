import type { NextRequest } from "next/server";
import { body, fail, ok, reviewer, storeError } from "@/lib/review/server/http";
import { getStore } from "@/lib/review/server/store";
import { validateBoard } from "@/lib/wireframe/model";

/** GET /api/review/wireframes/:id */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/review/wireframes/[id]">) {
  const { id } = await ctx.params;
  try {
    const board = await (await getStore()).getBoard(id);
    return board ? ok(board) : fail(404, "not_found");
  } catch (e) {
    return storeError(e);
  }
}

/**
 * PUT /api/review/wireframes/:id — create or save a whole board. Team only: clients review wireframes with notes.
 * The body's `rev` is the revision it was based on; an older one gets 409 with the current board.
 */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/review/wireframes/[id]">) {
  const who = reviewer(req);
  if (!who) return fail(401, "review_invite_required");
  if (who.role !== "team") return fail(403, "team_only");
  const { id } = await ctx.params;
  const r = validateBoard(await body(req, 512 * 1024)); // a full board: up to 40 screens × 60 cells
  if (!r.ok) return fail(422, "invalid_board", r.errors);
  if (r.value.id !== id) return fail(422, "invalid_board", ["id disagrees with the URL"]);
  try {
    const saved = await (await getStore()).putBoard({ ...r.value, updatedAt: new Date().toISOString(), updatedBy: who.name }, r.value.rev);
    return ok(saved);
  } catch (e) {
    return storeError(e);
  }
}

/** DELETE /api/review/wireframes/:id — team only. Review notes on its screens stay in the store (they're history). */
export async function DELETE(req: NextRequest, ctx: RouteContext<"/api/review/wireframes/[id]">) {
  const who = reviewer(req);
  if (!who) return fail(401, "review_invite_required");
  if (who.role !== "team") return fail(403, "team_only");
  const { id } = await ctx.params;
  try {
    return (await (await getStore()).removeBoard(id)) ? new Response(null, { status: 204 }) : fail(404, "not_found");
  } catch (e) {
    return storeError(e);
  }
}
