import { signOut } from "@/app/actions";
import { CHECK_HOURS } from "@/lib/schedule";
import { CheckTime } from "./check-time";
import { ThemePicker } from "./theme-picker";
import type { Install } from "./use-install";

const INSTALL_TEXT: Record<Install["mode"], string> = {
  ready: "Add it to your home screen or desktop.",
  apple: "Tap Share, then Add to Home Screen.",
  installed: "Installed on this device.",
  unavailable: "To install, use your browser's menu.",
};

export function SettingsView({ install, next }: { install: Install; next: number }) {
  return (
    <>
      <section className="group">
        <h2>Appearance</h2>
        <ThemePicker />
      </section>

      <section className="group">
        <h2>Daily checks</h2>
        <ul className="list">
          {CHECK_HOURS.map((hour) => (
            <li key={hour} className="setting">
              <strong>
                Around <CheckTime hour={hour} />
              </strong>
              {hour === next && <span className="tag" data-tone="info">Next</span>}
            </li>
          ))}
        </ul>
        <p className="hint">
          Your local time. Each check only reads, and never changes your data. Paused projects are left alone.
        </p>
      </section>

      <section className="group">
        <h2>App</h2>
        <ul className="list">
          <li className="setting">
            <div>
              <strong>Install</strong>
              <p>{INSTALL_TEXT[install.mode]}</p>
            </div>
            {install.mode === "ready" && (
              <button className="secondary" onClick={install.prompt}>
                Install
              </button>
            )}
          </li>
          <li className="setting">
            <div>
              <strong>Sign out</strong>
              <p>You stay signed in on this device for 30 days.</p>
            </div>
            <form action={signOut}>
              <button className="secondary">Sign out</button>
            </form>
          </li>
        </ul>
      </section>
    </>
  );
}
