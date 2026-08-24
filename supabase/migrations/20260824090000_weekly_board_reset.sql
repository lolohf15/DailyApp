-- Weekly Kanban board reset: every Monday, flip 'Hecho' tasks back to
-- 'Pendiente' so the board starts the week fresh. completed_at is left
-- untouched so History > Tasks (driven by completed_at) still shows last
-- week's completions on their correct historical date.
--
-- TIMEZONE ASSUMPTION: America/Mexico_City (UTC-6, fixed since Mexico's
-- 2022 DST law). pg_cron on Supabase runs in UTC, so "06:00 UTC Monday"
-- below is chosen to land at 00:00 America/Mexico_City Monday. See
-- src/lib/timezone.js — if this assumption is wrong, edit the cron
-- expression here AND in 20260824110000_daily_checkin_cron.sql.

create extension if not exists pg_cron with schema extensions;

select cron.schedule(
  'reset-weekly-board',
  '0 6 * * 1',
  $$ update tasks set status = 'Pendiente' where status = 'Hecho' $$
);
