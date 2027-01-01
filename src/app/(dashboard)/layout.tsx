import { requireSession } from "@/lib/auth";

/** Checked here too, so signed-out visitors are redirected before the loading screen streams. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return children;
}
