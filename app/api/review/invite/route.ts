import type { NextRequest } from "next/server";
import { COOKIE, MAX_AGE, parseTokens, signSession } from "@/lib/review/server/session";

/**
 * GET /api/review/invite?r=<token>[&h=<tab>] — an invite link's landing (`/?r=<token>` forwards here). A valid token
 * sets the signed review cookie; either way the viewer lands on the shell, and the token leaves the address bar.
 */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("r") ?? "";
  const tab = (req.nextUrl.searchParams.get("h") ?? "").replace(/[^a-z]/g, "").slice(0, 20);
  const to = new URL(`/${tab ? `#${tab}` : ""}`, req.nextUrl.origin);
  const who = parseTokens(process.env.REVIEW_TOKENS).get(token);
  const secret = process.env.REVIEW_SECRET;
  const res = Response.redirect(to, 303);
  if (!who || !secret || secret.length < 32) return res;
  const headers = new Headers(res.headers);
  const secure = req.nextUrl.protocol === "https:" ? "; Secure" : "";
  headers.append("set-cookie", `${COOKIE}=${signSession(who, secret)}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; SameSite=Lax${secure}`);
  return new Response(null, { status: 303, headers });
}
