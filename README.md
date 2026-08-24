# Diario — Setup Guide

## Environment variables

Create `.env.local` (never commit this):

```
VITE_SUPABASE_URL=https://bdukliitrvuumleaftlp.supabase.co
VITE_SUPABASE_ANON_KEY=<from Supabase Dashboard → Settings → API → anon public>
VITE_VAPID_PUBLIC_KEY=<see "Daily check-in push notifications" below>
```

## Data model

All data (Tasks, Habits, Habit Log, Notes) lives in native Postgres tables on Supabase — see
`supabase/migrations/` for the schema. Every table is `user_id`-scoped with row-level security,
so `auth.uid()` is the only access boundary; multiple users can share the same project with
fully separated data.

Habits are created from the app itself (Habits tab → "+"), with a name and a color chosen from
a curated palette (`habits.color`). Checking a habit off writes a dated row to `habit_log`
(`habit_id` foreign key, `unique(habit_id, date)`), which powers each habit's yearly attendance
calendar. Unchecking a habit deletes that day's row.

Tasks carry a `completed_at` date, set automatically when `status` becomes `Hecho` and cleared
if moved away from it — this powers the History > Tasks line chart.

Every Monday at 00:00 America/Mexico_City, a `pg_cron` job (`reset-weekly-board`, see
`supabase/migrations/20260824090000_weekly_board_reset.sql`) flips every `Hecho` task back to
`Pendiente` so the Board starts the week fresh — `completed_at` is left untouched, so past
completions still show up correctly in History on their original date. This assumes
America/Mexico_City (see `src/lib/timezone.js`); if that's wrong, edit the cron expression in
that migration.

## Notes (daily journal)

The `notes` table (`user_id`, `date`, `content`, `unique(user_id, date)`) backs the "Note of the
Day" section on Home. One row per day; writing today's note upserts that day's row. Past notes
are browsable and editable from the same section.

## Supabase Edge Function secrets

Only `calendar-proxy` (Google Calendar, read-only) needs secrets — it's the one external data
source that isn't migrated into Postgres. Set these once via the Supabase CLI (or Dashboard →
Edge Functions → Secrets):

```bash
supabase secrets set --project-ref bdukliitrvuumleaftlp \
  GOOGLE_CLIENT_ID=<from Google Cloud Console → APIs & Services → Credentials> \
  GOOGLE_CLIENT_SECRET=<from Google Cloud Console → APIs & Services → Credentials> \
  GOOGLE_REFRESH_TOKEN=<see below>
```

`notion-proxy` is no longer used by the app (kept deployed but inactive) — it can be removed
entirely with `supabase functions delete notion-proxy --project-ref bdukliitrvuumleaftlp` once
you're confident nothing needs the Notion data anymore.

## Getting the Google Calendar refresh token (one-time)

1. Go to https://developers.google.com/oauthplayground
2. Click the gear icon (top right) → check **"Use your own OAuth credentials"**
3. Enter your Client ID and Client Secret from above
4. In the left panel, open **Google Calendar API v3** → select `https://www.googleapis.com/auth/calendar.readonly`
5. Click **Authorize APIs** → sign in with your Google account
6. Click **Exchange authorization code for tokens**
7. Copy the **Refresh token** value → use it in the `supabase secrets set` command above

## Daily check-in push notifications

Every day at 22:00 America/Mexico_City, a `pg_cron` job (`daily-checkin-push`, see
`supabase/migrations/20260824110000_daily_checkin_cron.sql`) calls the `send-daily-checkin`
Edge Function, which sends a real Web Push notification to every row in `push_subscriptions`.
Tapping it opens `/checkin`. This assumes America/Mexico_City (see `src/lib/timezone.js`); if
that's wrong, edit the cron expression in that migration.

**iOS caveat:** Web Push only works on iOS once Diario has been "Added to Home Screen" (iOS
16.4+) — it does not work in a regular Safari tab. `NotificationSetting` on Home detects this
and shows the instruction instead of a toggle.

One-time setup:

1. Generate a VAPID key pair:
   ```bash
   npx web-push generate-vapid-keys
   ```
2. Public key → `.env.local` as `VITE_VAPID_PUBLIC_KEY` (and in Vercel's env vars).
3. Private key + subject → Edge Function secrets (never shipped to the client):
   ```bash
   supabase secrets set --project-ref bdukliitrvuumleaftlp \
     VAPID_PUBLIC_KEY=<same public key as above> \
     VAPID_PRIVATE_KEY=<from step 1> \
     VAPID_SUBJECT=mailto:lorenzohf06@gmail.com
   ```
4. Store the service-role key in Supabase Vault so the cron job can call the Edge Function
   (run once from the SQL editor — **do not** commit the raw key to git):
   ```sql
   select vault.create_secret('<service-role-key-from-dashboard>', 'service_role_key');
   ```
5. Deploy the function (see "Deploy Edge Functions" below) and apply the migrations (see
   "Apply database migrations" below).

To test without waiting for 22:00:
```bash
supabase functions invoke send-daily-checkin --project-ref bdukliitrvuumleaftlp
```

## Apply database migrations

```bash
supabase login   # authenticate with your Supabase account
supabase link --project-ref bdukliitrvuumleaftlp
supabase db push --linked
```

## Deploy Edge Functions

```bash
supabase functions deploy calendar-proxy --project-ref bdukliitrvuumleaftlp
supabase functions deploy send-daily-checkin --project-ref bdukliitrvuumleaftlp
```

## Add yourself as a Supabase Auth user

In the Supabase Dashboard:
1. Go to **Authentication → Users**
2. Click **Add user → Create new user**
3. Enter your email and set a password
4. Use those credentials to log in to the app

## Deploy to Vercel

```bash
npx vercel --prod
```

Set the environment variables in Vercel Dashboard → Project → Settings → Environment Variables
(same keys as `.env.local` above).

## Local development

```bash
npm run dev
```
