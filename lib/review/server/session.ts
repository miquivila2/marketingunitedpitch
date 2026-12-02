/**
 * Who may write in the review shell (lib/review/SPEC.md §6). Invite links (`/?r=<token>`) map a token to a name and
 * a role in `REVIEW_TOKENS`; the server sets a signed HttpOnly cookie, and that name becomes every record's author
 * (rule 7: who changed what). Server only.
 *
 *   REVIEW_TOKENS = {"<token>": {"name": "Rodrigo", "role": "client"}, "<token>": {"name": "Felipe", "role": "team"}}
 *   REVIEW_SECRET = a long random string (signs the cookie)
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export type Role = "team" | "client";
export type Reviewer = { name: string; role: Role };
export type Session = Reviewer & { exp: number };

export const COOKIE = "nx_review";
export const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export const isDev = () => process.env.NODE_ENV === "development";

/** Tokens from the env. Malformed entries are skipped, never thrown on (a bad env var must not take the shell down). */
export function parseTokens(raw: string | undefined): Map<string, Reviewer> {
  const out = new Map<string, Reviewer>();
  if (!raw) return out;
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    for (const [token, v] of Object.entries(obj ?? {})) {
      const r = v as Partial<Reviewer> | null;
      if (token.length < 16 || !r || typeof r.name !== "string" || !r.name.trim()) continue;
      out.set(token, { name: r.name.trim().slice(0, 80), role: r.role === "team" ? "team" : "client" });
    }
  } catch {
    console.error("[review] REVIEW_TOKENS is not valid JSON; invites are disabled");
  }
  return out;
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const mac = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("base64url");

export function signSession(r: Reviewer, secret: string, now = Date.now()): string {
  const body = b64(JSON.stringify({ name: r.name, role: r.role, exp: Math.floor(now / 1000) + MAX_AGE } satisfies Session));
  return `${body}.${mac(body, secret)}`;
}

export function verifySession(value: string | undefined, secret: string | undefined, now = Date.now()): Session | null {
  if (!value || !secret) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  const want = Buffer.from(mac(body, secret));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString()) as Session;
    if (typeof s.name !== "string" || (s.role !== "team" && s.role !== "client") || !(s.exp > now / 1000)) return null;
    return s;
  } catch {
    return null;
  }
}

/** The reviewer behind a request: the signed cookie, or, in `next dev`, the local team. */
export function reviewerFrom(cookieValue: string | undefined): Reviewer | null {
  const s = verifySession(cookieValue, process.env.REVIEW_SECRET);
  if (s) return { name: s.name, role: s.role };
  return isDev() ? { name: "Equipo (local)", role: "team" } : null;
}

/** May this reviewer change or delete this record? Its author, or anyone on the team. */
export const canTouch = (who: Reviewer, author: string) => who.role === "team" || who.name === author;
