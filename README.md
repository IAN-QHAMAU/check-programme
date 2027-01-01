# check-programme

Keeps free Supabase projects awake and shows how they are doing, on one page.

![Three phone screens: the project list, one project with its week of activity, and the list in dark mode](docs/screenshot.webp)

Supabase pauses free projects that get too little database activity over 7 days. Three times a day this app sends each
running project one small read-only query and three read requests through its own API. It never changes or returns your
rows. Paused projects are reported and left alone until you press Resume.

Supabase says a few requests a day is usually enough, but does not promise it. Only a paid plan guarantees no pausing.

## Set up on Vercel

1. Get your own copy: fork this repository, or use it as a template.
2. Import your copy in Vercel. The framework is detected as Next.js.
3. Before deploying, add these environment variables:

| Name | Value |
|---|---|
| `DASHBOARD_PASSWORD` | Your sign-in password, at least 16 characters |
| `CRON_SECRET` | Different random text, at least 16 characters. `openssl rand -hex 32` makes one. |
| `SUPABASE_TOKEN_MAIN` | A token from https://supabase.com/dashboard/account/tokens |

4. Deploy, sign in and press **Check all**.

Got more than one Supabase account? Add a token for each, such as `SUPABASE_TOKEN_WORK` and `SUPABASE_TOKEN_CLIENTS`.
Any ending works and becomes the account's name in the app. Projects are found automatically. Redeploy after changing a
variable.

A token can control its whole account, so keep it only in Vercel. If it has an expiry date, replace it before then.

## Schedule

`vercel.json` runs the check at 03:00, 10:00 and 17:00 UTC. The app shows these in your own time zone. On Vercel's free
plan each run can start any time within that hour. If you change the times, update `src/lib/schedule.ts` too. Results
are in Vercel under Cron Jobs; a failed run shows as an error.

## Pause, resume and swap

Open a project to pause or resume it. Pausing stops every website and app that uses the project until you resume it.
Free accounts run two projects at a time, so resuming a third offers a swap: the app pauses the one you pick, waits for
Supabase to finish, then resumes the other. Keep the app open until it says both steps are done.

## Install it as an app

Sign in, open **Settings**, then press **Install**. On iPhone and iPad, tap Share, then Add to Home Screen. Offline, the app shows a
short message instead of the dashboard, because project data is never stored on the device. After editing
`public/offline.html`, bump the cache number in `public/sw.js`.

## Work on it locally

```bash
npm install
cp .env.example .env.local
npm run dev
npm test && npm run typecheck && npm run build
```

## License

MIT
