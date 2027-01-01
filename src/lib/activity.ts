/** Pure helpers: no network, no secrets. Covered by tests/. */
export type Day = { date: string; requests: number };
export type State = "awake" | "quiet" | "paused" | "waking" | "dozing" | "trouble";

type UsageRow = {
  timestamp: string;
  total_auth_requests?: number;
  total_realtime_requests?: number;
  total_rest_requests?: number;
  total_storage_requests?: number;
};

const DAY_MS = 86_400_000;

/** Supabase leaves silent days out of its answer, so fill the last seven UTC days with zeros. */
export function toWeek(rows: UsageRow[], now: Date): Day[] {
  const totals = new Map<string, number>();
  for (const r of rows) {
    const date = r.timestamp.slice(0, 10);
    const sum =
      (r.total_auth_requests ?? 0) +
      (r.total_realtime_requests ?? 0) +
      (r.total_rest_requests ?? 0) +
      (r.total_storage_requests ?? 0);
    totals.set(date, (totals.get(date) ?? 0) + sum);
  }
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getTime() - (6 - i) * DAY_MS).toISOString().slice(0, 10);
    return { date, requests: totals.get(date) ?? 0 };
  });
}

/** 0 = silent, 1 to 4 = busier. Powers of ten, because traffic ranges from 1 to tens of thousands. */
export function level(requests: number): 0 | 1 | 2 | 3 | 4 {
  if (requests <= 0) return 0;
  if (requests < 10) return 1;
  if (requests < 100) return 2;
  if (requests < 1000) return 3;
  return 4;
}

export function toState(status: string, week: Day[] | null): State {
  if (status === "INACTIVE") return "paused";
  if (["PAUSING", "GOING_DOWN"].includes(status)) return "dozing";
  if (["COMING_UP", "RESTORING", "RESTARTING", "UPGRADING", "RESIZING"].includes(status)) return "waking";
  if (status !== "ACTIVE_HEALTHY") return "trouble";
  if (week && week.slice(-3).every((d) => d.requests === 0)) return "quiet";
  return "awake";
}
