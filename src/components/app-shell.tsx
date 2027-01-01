"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import type { AccountView } from "@/lib/supabase";
import { AccountsView } from "./accounts-view";
import { Brand } from "./brand";
import { AccountsIcon, CloseIcon, ProjectsIcon, SettingsIcon } from "./icons";
import { ProjectsView } from "./projects-view";
import { SettingsView } from "./settings-view";
import { useStatusBarColour } from "./theme-picker";
import { useInstall } from "./use-install";
import { useSwap } from "./use-swap";

const TABS = [
  { id: "projects", title: "Projects", Icon: ProjectsIcon },
  { id: "accounts", title: "Accounts", Icon: AccountsIcon },
  { id: "settings", title: "Settings", Icon: SettingsIcon },
] as const;

const STALE_MS = 5 * 60_000;

/** Tabs live in the URL, so the back button works. pushState switches them without reloading the data. */
export function AppShell({ accounts, next }: { accounts: AccountView[]; next: number }) {
  const wanted = useSearchParams().get("tab");
  const tab = TABS.find((t) => t.id === wanted) ?? TABS[0];
  const install = useInstall();
  const swap = useSwap();
  useStatusBarColour();
  const router = useRouter();
  const problems = accounts.filter((a) => a.problem).length;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab.id]);

  // An installed app can sit in the background for days. Load fresh data when it comes back.
  useEffect(() => {
    let hiddenAt = 0;
    const onChange = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > STALE_MS) router.refresh();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [router]);

  return (
    <div className="app">
      <aside className="nav">
        <Brand />
        <nav aria-label="Sections">
          {TABS.map(({ id, title, Icon }) => (
            <a
              key={id}
              href={`?tab=${id}`}
              aria-current={id === tab.id ? "page" : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                if (id !== tab.id) history.pushState(null, "", `?tab=${id}`);
              }}
            >
              <Icon />
              {title}
              {id === "accounts" && problems > 0 && (
                <span className="badge">
                  {problems}
                  <span className="sr"> need attention</span>
                </span>
              )}
            </a>
          ))}
        </nav>
      </aside>
      <main className="content">
        <h1>{tab.title}</h1>
        <div role="status">
          {swap.note && (
            <div className="banner" data-ok={swap.note.ok}>
              <p>{swap.note.message}</p>
              {!swap.busy && (
                <button onClick={swap.dismiss} aria-label="Dismiss">
                  <CloseIcon />
                </button>
              )}
            </div>
          )}
        </div>
        {tab.id === "projects" && <ProjectsView accounts={accounts} next={next} swap={swap} />}
        {tab.id === "accounts" && <AccountsView accounts={accounts} />}
        {tab.id === "settings" && <SettingsView install={install} next={next} />}
      </main>
    </div>
  );
}
