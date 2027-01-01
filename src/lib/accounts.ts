/**
 * One Supabase account per environment variable. Any name that starts with SUPABASE_TOKEN works:
 * SUPABASE_TOKEN, SUPABASE_TOKEN_WORK, SUPABASE_TOKEN_MY_SHOP. The ending becomes the account's name.
 */
export type Account = { id: string; name: string; token: string };

const PATTERN = /^SUPABASE_TOKEN(?:_([A-Z0-9_]+))?$/;

export function findAccounts(env: Record<string, string | undefined>): Account[] {
  const seen = new Set<string>();
  const accounts: Account[] = [];
  for (const id of Object.keys(env).sort()) {
    const match = PATTERN.exec(id);
    const token = env[id]?.trim();
    if (!match || !token || seen.has(token)) continue;
    seen.add(token);
    const words = (match[1] ?? "My account").replaceAll("_", " ").trim().toLowerCase();
    accounts.push({ id, name: words.charAt(0).toUpperCase() + words.slice(1), token });
  }
  return accounts;
}
