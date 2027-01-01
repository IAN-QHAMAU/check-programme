"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dashboardPassword, endSession, requireSession, startSession } from "@/lib/auth";
import { safeEqual } from "@/lib/session-token";
import {
  checkEverything,
  checkProject,
  isPaused,
  pauseProject,
  resumeProject,
  type CheckResult,
} from "@/lib/supabase";

export async function signIn(_: string | null, form: FormData): Promise<string | null> {
  const password = dashboardPassword();
  if (!password) return "Set DASHBOARD_PASSWORD in Vercel first, with at least 16 characters, then redeploy.";
  const given = form.get("password");
  if (typeof given !== "string" || !safeEqual(given, password)) {
    await new Promise((r) => setTimeout(r, 1000));
    return "That password did not match. Try again.";
  }
  await startSession(password);
  redirect("/");
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/login");
}

export async function checkOne(accountId: string, ref: string): Promise<CheckResult> {
  await requireSession();
  return checkProject(String(accountId), String(ref));
}

export async function resumeOne(accountId: string, ref: string): Promise<CheckResult> {
  await requireSession();
  const result = await resumeProject(String(accountId), String(ref));
  if (result.ok) revalidatePath("/");
  return result;
}

export async function pauseOne(accountId: string, ref: string): Promise<CheckResult> {
  await requireSession();
  const result = await pauseProject(String(accountId), String(ref));
  if (result.ok) revalidatePath("/");
  return result;
}

export async function hasPaused(accountId: string, ref: string): Promise<boolean> {
  await requireSession();
  return isPaused(String(accountId), String(ref));
}

export async function checkAll(): Promise<CheckResult> {
  await requireSession();
  const { checked, failed } = await checkEverything();
  revalidatePath("/");
  const noun = checked === 1 ? "project" : "projects";
  if (failed.length) return { ok: false, message: `${checked} ${noun} replied. No reply from ${failed.join(", ")}.` };
  if (!checked) return { ok: false, message: "No running projects to check yet." };
  return { ok: true, message: `${checked} ${noun} replied.` };
}
