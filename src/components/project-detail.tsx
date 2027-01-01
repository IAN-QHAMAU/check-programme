"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { checkOne, pauseOne, resumeOne } from "@/app/actions";
import type { CrewMember } from "@/lib/crew";
import type { CheckResult, Project } from "@/lib/supabase";
import { Character } from "./character";
import { CloseIcon } from "./icons";
import { isRunning, STATE_TEXT } from "./projects-view";
import type { Swap } from "./use-swap";
import { number, total, WeekChart } from "./week";

type Props = { accountId: string; project: Project; siblings: Project[]; cast: Map<string, CrewMember>; swap: Swap; onClose: () => void };

/** The free plan runs two projects at a time in each account. */
const FREE_LIMIT = 2;

export function ProjectDetail({ accountId, project, siblings, cast, swap, onClose }: Props) {
  const { ref, name, state, week } = project;
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const [step, setStep] = useState<"pause" | "resume" | null>(null);
  const [sleeperRef, setSleeperRef] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);

  const running = siblings.filter(isRunning);
  const full = running.length >= FREE_LIMIT;
  const sleeper = running.find((p) => p.ref === sleeperRef);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const run = (action: typeof checkOne) =>
    start(async () => {
      setResult(null);
      try {
        setResult(await action(accountId, ref));
      } catch {
        setResult({ ok: false, message: "That did not finish. Try again." });
      }
      setStep(null);
    });

  const resume = () => {
    if (!sleeper) return run(resumeOne);
    void swap.start(accountId, sleeper, project);
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="detail-name"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      <div className="sheet-body">
        <header className="sheet-head">
          <Character who={cast.get(ref)!} state={state} size={96} />
          <div>
            <h2 id="detail-name">{name}</h2>
            <p>{STATE_TEXT[state]}</p>
          </div>
          <button className="icon-button" onClick={() => dialog.current?.close()} aria-label="Close">
            <CloseIcon />
          </button>
        </header>

        {step === null && week && (
          <section>
            <p className="figure">
              <strong>{number.format(total(week))}</strong> requests in the last 7 days
            </p>
            <WeekChart week={week} />
            <p className="hint">Each step up in a bar is about ten times more requests. Days follow UTC.</p>
          </section>
        )}
        {step === null && !week && (
          <p className="hint">
            {state === "paused"
              ? "Fast asleep. Your data is kept, and Supabase lets you resume for up to a year after pausing."
              : "Activity is not available right now."}
          </p>
        )}

        {step === "pause" && (
          <section className="confirm">
            <h3>Put {name} to sleep?</h3>
            <p>Any website or app that uses it will stop working until you resume it. Your data is kept.</p>
          </section>
        )}

        {step === "resume" && (
          <section className="confirm">
            <h3>Wake up {name}?</h3>
            {full ? (
              <fieldset className="choices">
                <legend>A free account can run two projects at a time. Which one should sleep instead?</legend>
                {running.map((p) => (
                  <label key={p.ref}>
                    <input
                      type="radio"
                      name="sleeper"
                      checked={sleeperRef === p.ref}
                      onChange={() => setSleeperRef(p.ref)}
                    />
                    <Character who={cast.get(p.ref)!} state={sleeperRef === p.ref ? "paused" : p.state} size={44} />
                    {p.name}
                  </label>
                ))}
                <label>
                  <input type="radio" name="sleeper" checked={sleeperRef === ""} onChange={() => setSleeperRef("")} />
                  Keep them all awake (paid plans)
                </label>
              </fieldset>
            ) : (
              <p>It takes a few minutes to start.</p>
            )}
            {sleeper && <p>Any website or app that uses {sleeper.name} will stop working until you resume it.</p>}
          </section>
        )}

        <p className="note" role="status" data-ok={result?.ok}>
          {result?.message}
        </p>

        <div className="sheet-actions">
          {step === "pause" && (
            <button className="danger" onClick={() => run(pauseOne)} disabled={pending}>
              {pending ? "Pausing" : `Pause ${name}`}
            </button>
          )}
          {step === "resume" && (
            <button className="primary" onClick={resume} disabled={pending || swap.busy}>
              {pending ? "Resuming" : sleeper ? `Swap with ${sleeper.name}` : `Resume ${name}`}
            </button>
          )}
          {step !== null && (
            <button className="secondary" onClick={() => setStep(null)} disabled={pending}>
              Go back
            </button>
          )}

          {step === null && state === "paused" && (
            <button className="primary" onClick={() => setStep("resume")} disabled={swap.busy}>
              Resume project
            </button>
          )}
          {step === null && (isRunning(project) || state === "trouble") && (
            <button className="primary" onClick={() => run(checkOne)} disabled={pending}>
              {pending ? "Checking" : "Check now"}
            </button>
          )}
          {step === null && isRunning(project) && (
            <button className="secondary" onClick={() => setStep("pause")} disabled={pending || swap.busy}>
              Pause project
            </button>
          )}
          {step === null && (
            <a className="plain" href={`https://supabase.com/dashboard/project/${ref}`} target="_blank" rel="noreferrer">
              Open in Supabase
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
