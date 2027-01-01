import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createToken, SESSION_DAYS, verifyToken } from "./session-token";

const COOKIE = "cp_session";

/** Null until a password of at least 16 characters is set. Nobody can sign in without one. */
export function dashboardPassword(): string | null {
  const p = process.env.DASHBOARD_PASSWORD?.trim();
  return p && p.length >= 16 ? p : null;
}

export async function isSignedIn(): Promise<boolean> {
  const password = dashboardPassword();
  return password !== null && verifyToken((await cookies()).get(COOKIE)?.value, password);
}

export async function requireSession(): Promise<void> {
  if (!(await isSignedIn())) redirect("/login");
}

export async function startSession(password: string): Promise<void> {
  (await cookies()).set(COOKIE, createToken(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
