import { fail, ok, storeError } from "@/lib/review/server/http";
import { getStore } from "@/lib/review/server/store";

/** GET /api/review/wireframes — every board, newest first (lib/wireframe/model.ts). */
export async function GET() {
  try {
    const boards = await (await getStore()).listBoards();
    return ok(boards.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
  } catch (e) {
    return storeError(e);
  }
}

export const POST = () => fail(405, "use_put", ["Create or save a board with PUT /api/review/wireframes/:id"]);
