import { safeEqual } from "@/lib/session-token";
import { checkEverything } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const given = request.headers.get("authorization") ?? "";
  if (!secret || secret.length < 16 || !safeEqual(given, `Bearer ${secret}`)) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }
  const report = await checkEverything();
  console.log("check finished", JSON.stringify(report));
  // A 500 makes a bad run stand out in Vercel's cron log.
  const healthy = report.failed.length === 0 && report.checked > 0;
  return Response.json(report, { status: healthy ? 200 : 500 });
}
