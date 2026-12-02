import type { NextRequest } from "next/server";
import { body, bucketParam, fail, ok, reviewer, storeError } from "@/lib/review/server/http";
import { canTouch } from "@/lib/review/server/session";
import { getStore } from "@/lib/review/server/store";
import { validatePatch } from "@/lib/review/spec/feedback";

const ID = /^[a-z]{2,3}_[a-z0-9]{1,40}$/i;

/** Who may touch it: its author or the team (lib/review/SPEC.md §6). Status changes are the team's. */
async function guarded(req: NextRequest, id: string) {
  const who = reviewer(req);
  if (!who) return { error: fail(401, "review_invite_required") } as const;
  const b = bucketParam(req);
  if (!b || !ID.test(id)) return { error: fail(400, "bad_bucket_or_id") } as const;
  const store = await getStore();
  const rec = await store.get(b, id);
  if (!rec) return { error: fail(404, "not_found") } as const;
  if (!canTouch(who, rec.author)) return { error: fail(403, "not_yours") } as const;
  return { who, b, store, rec } as const;
}

/** PATCH /api/review/feedback/:id?layout=|?path= */
export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/review/feedback/[id]">) {
  const { id } = await ctx.params;
  try {
    const g = await guarded(req, id);
    if ("error" in g) return g.error;
    const p = validatePatch(await body(req));
    if (!p.ok) return fail(422, "invalid_patch", p.errors);
    if ("status" in p.value && g.who.role !== "team") return fail(403, "team_only");
    const patch = "reply" in p.value ? { reply: { ...p.value.reply, author: g.who.name } } : p.value;
    const next = await g.store.update(g.b, id, patch);
    return next ? ok(next) : fail(404, "not_found");
  } catch (e) {
    return storeError(e);
  }
}

/** DELETE /api/review/feedback/:id?layout=|?path= */
export async function DELETE(req: NextRequest, ctx: RouteContext<"/api/review/feedback/[id]">) {
  const { id } = await ctx.params;
  try {
    const g = await guarded(req, id);
    if ("error" in g) return g.error;
    await g.store.remove(g.b, id);
    return new Response(null, { status: 204 });
  } catch (e) {
    return storeError(e);
  }
}
