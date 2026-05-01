import { cookies } from "next/headers";

const COOKIE_NAME = "momentum_active_session";
const ONE_MONTH = 60 * 60 * 24 * 30;

/** Read-only. Safe in Server Components. */
export async function getActiveSessionId(): Promise<string | null> {
  const c = await cookies();
  return c.get(COOKIE_NAME)?.value ?? null;
}

/** Server Function only — sets the cookie that downstream quiz/result routes read. */
export async function setActiveSessionId(id: string): Promise<void> {
  const c = await cookies();
  c.set({
    name: COOKIE_NAME,
    value: id,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_MONTH,
  });
}

/** Server Function only. */
export async function clearActiveSessionId(): Promise<void> {
  const c = await cookies();
  c.delete(COOKIE_NAME);
}
