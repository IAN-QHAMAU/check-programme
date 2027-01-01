import { AppShell } from "@/components/app-shell";
import { requireSession } from "@/lib/auth";
import { nextCheck } from "@/lib/schedule";
import { loadAccounts } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Home() {
  await requireSession();
  return <AppShell accounts={await loadAccounts()} next={nextCheck(new Date())} />;
}
