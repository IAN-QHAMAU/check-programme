"use client";

import { useEffect, useSyncExternalStore } from "react";
import { THEMES, type Theme } from "@/lib/theme";

const LABEL: Record<Theme, string> = { light: "Light", dark: "Dark", auto: "Auto" };
const EVENT = "themechange";

const subscribe = (notify: () => void) => {
  addEventListener(EVENT, notify);
  return () => removeEventListener(EVENT, notify);
};
const current = () => (document.documentElement.dataset.theme as Theme | undefined) ?? "light";

function choose(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Private browsing can refuse storage. The choice still applies until the app closes.
  }
  dispatchEvent(new Event(EVENT));
}

/** Colours the phone's status bar to match the page. */
export function useStatusBarColour() {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.append(meta);
    const update = () => {
      meta.content = getComputedStyle(document.body).backgroundColor;
    };
    const system = matchMedia("(prefers-color-scheme: dark)");
    update();
    addEventListener(EVENT, update);
    system.addEventListener("change", update);
    return () => {
      meta.remove();
      removeEventListener(EVENT, update);
      system.removeEventListener("change", update);
    };
  }, []);
}

export function ThemePicker() {
  const theme = useSyncExternalStore(subscribe, current, () => "light" as Theme);
  return (
    <fieldset className="segments">
      <legend className="sr">Appearance</legend>
      {THEMES.map((t) => (
        <label key={t}>
          <input type="radio" name="theme" checked={theme === t} onChange={() => choose(t)} />
          <span>{LABEL[t]}</span>
        </label>
      ))}
    </fieldset>
  );
}
