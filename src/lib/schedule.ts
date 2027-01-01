/** UTC hours. Must match the cron times in vercel.json. */
export const CHECK_HOURS = [3, 10, 17];

export const nextCheck = (now: Date): number => CHECK_HOURS.find((h) => h > now.getUTCHours()) ?? CHECK_HOURS[0];

/** For example "6 am", or "8:30 am" where the time zone is offset by half an hour. */
export function formatCheck(hour: number, timeZone?: string, now = new Date()): string {
  const at = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hour));
  const text = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone }).format(at);
  return text.replace(":00", "").replace(/\s/g, " ").toLowerCase();
}
