"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { checkAll } from "@/app/actions";
import type { State } from "@/lib/activity";
import { castCrew } from "@/lib/crew";
import type { AccountView, CheckResult, Project } from "@/lib/supabase";
import { Character } from "./character";
import { CheckTime } from "./check-time";
import { ChevronIcon } from "./icons";
import { ProjectDetail } from "./project-detail";
import type { Swap } from "./use-swap";
import { MiniWeek, number, total } from "./week";

export const STATE_TEXT: Record<State, string> = {
  awake: "Awake",
  quiet: "Silent for 3 days",
  paused: "Paused",
  waking: "Waking up",
  dozing: "Going to sleep",
  trouble: "Needs a look in Supabase",
};

export const isRunning = (p: Project) => p.state === "awake" || p.state === "quiet";

const GROUPS: { title: string; states: State[] }[] = [
  { title: "Needs attention", states: ["trouble", "quiet"] },
  { title: "In progress", states: ["waking", "dozing"] },
  { title: "Awake", states: ["awake"] },
  { title: "Paused", states: ["paused"] },
];

const REFRESH_MS = 15_000;
/** More than this and they get too small to enjoy on a phone. */
const CREW_ON_CARD = 8;

type Item = { accountId: string; project: Project };
type Props = { accounts: AccountView[]; next: number; swap: Swap };

function subtitle({ state, week }: Project): string {
  if (state === "awake") return week ? `${number.format(total(week))} requests` : "Activity not available";
  return STATE_TEXT[state];
}

export function ProjectsView({ accounts, next, swap }: Props) {
  const [openRef, setOpenRef] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<CheckResult | null>(null);

  const items: Item[] = accounts
    .flatMap((a) => a.projects.map((project) => ({ accountId: a.id, project })))
    .sort((a, b) => a.project.name.localeCompare(b.project.name, "en", { sensitivity: "base" }));
  const running = items.filter((i) => isRunning(i.project)).length;
  const open = items.find((i) => i.project.ref === openRef);

  const cast = castCrew(items.map((i) => i.project.ref));
  const changing = items.some((i) => i.project.state === "waking" || i.project.state === "dozing");
  const router = useRouter();

  // Waking up and going to sleep take minutes, so keep looking until they finish.
  useEffect(() => {
    if (!changing) return;
    const timer = setInterval(() => router.refresh(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [changing, router]);

  const run = () =>
    start(async () => {
      try {
        setResult(await checkAll());
      } catch {
        setResult({ ok: false, message: "The check did not finish. Try again." });
      }
    });

  if (items.length === 0)
    return (
      <div className="empty">
        <Character who="owl" state="awake" size={112} />
        <h2>No projects yet</h2>
        <p>Connect a Supabase account and its projects appear here.</p>
        <a className="primary" href="?tab=accounts">
          Add an account
        </a>
      </div>
    );

  return (
    <>
      <section className="hero" aria-label="Summary">
        <div>
          <p className="hero-figure">
            {running} of {items.length} awake
          </p>
          <p>
            Next check around <CheckTime hour={next} />
          </p>
        </div>
        <button onClick={run} disabled={pending}>
          {pending ? "Checking" : "Check all"}
        </button>
        <p className="hero-note" role="status">
          {pending ? "" : result?.message}
        </p>
        <div className="crew" data-cheer={result?.ok && !pending}>
          {items.slice(0, CREW_ON_CARD).map(({ project }) => (
            <Character key={project.ref} who={cast.get(project.ref)!} state={project.state} />
          ))}
        </div>
      </section>

      {GROUPS.map(({ title, states }) => {
        const group = items.filter((i) => states.includes(i.project.state));
        if (!group.length) return null;
        return (
          <section key={title} className="group">
            <h2>
              {title} <span>{group.length}</span>
            </h2>
            <ul className="list">
              {group.map(({ project }) => (
                <li key={project.ref}>
                  <button className="row" onClick={() => setOpenRef(project.ref)} aria-haspopup="dialog">
                    <Character who={cast.get(project.ref)!} state={project.state} size={56} />
                    <span className="row-text">
                      <strong>{project.name}</strong>
                      <span>{subtitle(project)}</span>
                    </span>
                    {project.week && <MiniWeek week={project.week} />}
                    <ChevronIcon />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {open && (
        <ProjectDetail
          key={open.project.ref}
          {...open}
          siblings={accounts.find((a) => a.id === open.accountId)?.projects ?? []}
          cast={cast}
          swap={swap}
          onClose={() => setOpenRef(null)}
        />
      )}
    </>
  );
}
