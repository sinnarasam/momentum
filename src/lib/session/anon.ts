import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

const COOKIE_NAME = "momentum_anon";
const SIX_MONTHS = 60 * 60 * 24 * 30 * 6;

/** Read-only. Safe to call from a Server Component. */
export async function getAnonToken(): Promise<string | null> {
  const c = await cookies();
  return c.get(COOKIE_NAME)?.value ?? null;
}

/**
 * Server Function only — set/delete cookies aren't allowed during Server
 * Component render in Next.js 16. Returns existing token if present, else
 * mints a fresh one.
 */
export async function ensureAnonToken(): Promise<string> {
  const c = await cookies();
  const existing = c.get(COOKIE_NAME)?.value;
  if (existing) return existing;
  const token = randomUUID();
  c.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SIX_MONTHS,
  });
  return token;
}

/** Call after sign-up to drop the anonymous handle. */
export async function clearAnonToken(): Promise<void> {
  const c = await cookies();
  c.delete(COOKIE_NAME);
}
