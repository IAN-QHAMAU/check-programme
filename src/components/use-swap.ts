"use client";

import { useState } from "react";
import { hasPaused, pauseOne, resumeOne } from "@/app/actions";
import type { CheckResult, Project } from "@/lib/supabase";

const POLL_MS = 8_000;
const GIVE_UP_MS = 6 * 60_000;

export type Swap = {
  busy: boolean;
  note: CheckResult | null;
  start: (accountId: string, sleeper: Project, waker: Project) => Promise<void>;
  dismiss: () => void;
};

/**
 * Pauses one project, waits for Supabase to finish, then resumes another.
 * The free plan refuses the second project until the first has fully paused.
 */
export function useSwap(): Swap {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<CheckResult | null>(null);

  const start: Swap["start"] = async (accountId, sleeper, waker) => {
    setBusy(true);
    try {
      const paused = await pauseOne(accountId, sleeper.ref);
      if (!paused.ok) return setNote({ ok: false, message: `${sleeper.name} was not paused. ${paused.message}` });
      setNote({ ok: true, message: `${sleeper.name} is going to sleep. ${waker.name} wakes up next. Keep the app open.` });

      const deadline = Date.now() + GIVE_UP_MS;
      while (!(await hasPaused(accountId, sleeper.ref))) {
        if (Date.now() > deadline)
          return setNote({
            ok: false,
            message: `${sleeper.name} is taking a while to pause. Once it shows as paused, resume ${waker.name} yourself.`,
          });
        await new Promise((r) => setTimeout(r, POLL_MS));
      }
      const resumed = await resumeOne(accountId, waker.ref);
      setNote(
        resumed.ok
          ? { ok: true, message: `${sleeper.name} is asleep and ${waker.name} is waking up.` }
          : { ok: false, message: `${sleeper.name} is paused, but ${waker.name} did not start. ${resumed.message}` },
      );
    } catch {
      setNote({ ok: false, message: `The swap was interrupted. Check ${sleeper.name} and ${waker.name} below.` });
    } finally {
      setBusy(false);
    }
  };

  return { busy, note, start, dismiss: () => setNote(null) };
}
