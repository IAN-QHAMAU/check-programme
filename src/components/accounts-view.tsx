import type { AccountView } from "@/lib/supabase";

const names = new Intl.ListFormat("en-GB");

function describe(a: AccountView): { label: string; tone: "good" | "warn" | "bad"; help: React.ReactNode } {
  if (a.problem === "bad-token")
    return {
      label: "Token refused",
      tone: "bad",
      help: (
        <>
          It may have expired. Create a new one, replace <code>{a.id}</code> in Vercel, then redeploy.
        </>
      ),
    };
  if (a.problem === "unreachable")
    return { label: "No answer", tone: "warn", help: "Supabase did not reply. Reload in a minute to try again." };
  return {
    label: "Connected",
    tone: "good",
    help: a.projects.length ? names.format(a.projects.map((p) => p.name)) : "No projects in this account yet",
  };
}

export function AccountsView({ accounts }: { accounts: AccountView[] }) {
  return (
    <>
      {accounts.length > 0 && (
        <ul className="list">
          {accounts.map((a) => {
            const { label, tone, help } = describe(a);
            return (
              <li key={a.id} className="account">
                <h2>{a.name}</h2>
                <span className="tag" data-tone={tone}>
                  {label}
                </span>
                <p>{help}</p>
              </li>
            );
          })}
        </ul>
      )}

      <section className="group">
        <h2>Add an account</h2>
        <ol className="list steps">
          <li>
            <span>
            Sign in to that Supabase account and{" "}
            <a href="https://supabase.com/dashboard/account/tokens" target="_blank" rel="noreferrer">
              create a token
            </a>
            .
            </span>
          </li>
          <li>
            <span>
            In Vercel, add it as <code>SUPABASE_TOKEN_NAME</code>. Swap NAME for anything you like, such as WORK.
            </span>
          </li>
          <li>
            <span>Redeploy. Its projects appear here on their own.</span>
          </li>
        </ol>
      </section>
    </>
  );
}
