import "server-only";
import { findAccounts, type Account } from "./accounts";
import { toState, toWeek, type Day, type State } from "./activity";

const API = "https://api.supabase.com/v1";
const REF = /^[a-z]{20}$/;

export type Project = { ref: string; name: string; state: State; week: Day[] | null };
export type AccountView = {
  id: string;
  name: string;
  projects: Project[];
  problem: "bad-token" | "unreachable" | null;
};
export type CheckResult = { ok: boolean; message: string };

class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

async function api<T>(token: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Some successful answers have no JSON body.
  }
  if (!res.ok) {
    const message = (data as { message?: unknown } | null)?.message;
    throw new ApiError(res.status, typeof message === "string" ? message : `Supabase answered ${res.status}`);
  }
  return data as T;
}

type ApiProject = { id: string; ref?: string; name: string; status: string };
const listProjects = (token: string) => api<ApiProject[]>(token, "/projects");

async function loadWeek(token: string, ref: string): Promise<Day[] | null> {
  try {
    const usage = await api<{ result?: Parameters<typeof toWeek>[0] }>(
      token,
      `/projects/${ref}/analytics/endpoints/usage.api-counts?interval=7day`,
    );
    return Array.isArray(usage.result) ? toWeek(usage.result, new Date()) : null;
  } catch {
    return null;
  }
}

/** The token stays on the server: only the id and name go into the view. */
async function loadAccount({ id, name, token }: Account): Promise<AccountView> {
  try {
    const list = await listProjects(token);
    const projects = await Promise.all(
      list.map(async (p): Promise<Project> => {
        const ref = p.ref ?? p.id;
        const week = p.status === "INACTIVE" ? null : await loadWeek(token, ref);
        return { ref, name: p.name, state: toState(p.status, week), week };
      }),
    );
    projects.sort((a, b) => a.name.localeCompare(b.name));
    return { id, name, projects, problem: null };
  } catch (e) {
    const rejected = e instanceof ApiError && (e.status === 401 || e.status === 403);
    return { id, name, projects: [], problem: rejected ? "bad-token" : "unreachable" };
  }
}

export const loadAccounts = () => Promise.all(findAccounts(process.env).map(loadAccount));

const SMALLEST_TABLE = `
  select c.relname as name
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r'
  order by c.reltuples, c.relname
  limit 1`;

/**
 * Three requests through the project's own API, the same way an app would call it.
 * HEAD means no row ever comes back. "Permission denied" still counts: the database had to answer.
 */
async function callProjectApi(token: string, ref: string, table: string): Promise<boolean> {
  const keys = await api<{ type?: string; name: string; api_key?: string | null }[]>(token, `/projects/${ref}/api-keys`);
  const key = (keys.find((k) => k.type === "publishable") ?? keys.find((k) => k.name === "anon"))?.api_key;
  if (!key) return false;
  const url = `https://${ref}.supabase.co/rest/v1/${encodeURIComponent(table)}?select=*&limit=1`;
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status >= 500 || res.status === 404) return false;
  }
  return true;
}

async function wake(token: string, ref: string): Promise<CheckResult> {
  const started = Date.now();
  try {
    const rows = await api<{ name: string }[]>(token, `/projects/${ref}/database/query/read-only`, {
      query: SMALLEST_TABLE,
    });
    const ms = Date.now() - started;
    const table = rows[0]?.name;
    const viaApi = table ? await callProjectApi(token, ref, table).catch(() => false) : false;
    return {
      ok: true,
      message: viaApi ? `Database replied in ${ms} ms` : `Database replied in ${ms} ms, but its public API did not`,
    };
  } catch (e) {
    return { ok: false, message: e instanceof ApiError ? e.message : "No reply. Try again in a minute." };
  }
}

function resolve(accountId: string, ref: string): string | null {
  if (!REF.test(ref)) return null;
  return findAccounts(process.env).find((a) => a.id === accountId)?.token ?? null;
}

const UNKNOWN: CheckResult = { ok: false, message: "That project is not in a connected account." };

export async function checkProject(accountId: string, ref: string): Promise<CheckResult> {
  const token = resolve(accountId, ref);
  return token ? wake(token, ref) : UNKNOWN;
}

async function command(accountId: string, ref: string, path: "restore" | "pause", done: string): Promise<CheckResult> {
  const token = resolve(accountId, ref);
  if (!token) return UNKNOWN;
  try {
    await api(token, `/projects/${ref}/${path}`, {});
    return { ok: true, message: done };
  } catch (e) {
    return { ok: false, message: e instanceof ApiError ? e.message : "No reply. Try again in a minute." };
  }
}

export const resumeProject = (accountId: string, ref: string) =>
  command(accountId, ref, "restore", "Waking up. This usually takes a few minutes.");

export const pauseProject = (accountId: string, ref: string) =>
  command(accountId, ref, "pause", "Going to sleep. This usually takes a few minutes.");

/** True once Supabase has finished pausing the project. */
export async function isPaused(accountId: string, ref: string): Promise<boolean> {
  const token = resolve(accountId, ref);
  if (!token) return false;
  try {
    return (await api<ApiProject>(token, `/projects/${ref}`)).status === "INACTIVE";
  } catch {
    return false;
  }
}

export type Report = { checked: number; paused: string[]; failed: string[] };

/** Checks every running project. Paused projects are reported and left alone. */
export async function checkEverything(): Promise<Report> {
  const report: Report = { checked: 0, paused: [], failed: [] };
  await Promise.all(
    findAccounts(process.env).map(async ({ name, token }) => {
      try {
        await Promise.all(
          (await listProjects(token)).map(async (p) => {
            if (p.status === "INACTIVE") return void report.paused.push(p.name);
            const result = await wake(token, p.ref ?? p.id);
            if (result.ok) report.checked++;
            else report.failed.push(p.name);
          }),
        );
      } catch {
        report.failed.push(`the ${name} account`);
      }
    }),
  );
  return report;
}
