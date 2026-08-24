// Single source of truth for the app's assumed local timezone.
//
// The weekly board reset and the daily check-in push are both implemented
// as Postgres `pg_cron` schedules (see supabase/migrations/), which run in
// UTC — pg_cron has no reliable named-timezone support, so each migration
// encodes this same assumption as a fixed UTC offset in its cron
// expression. This file is the one place to update if the assumption is
// wrong; if you do, also update the cron expressions in:
//   - supabase/migrations/20260824090000_weekly_board_reset.sql
//   - supabase/migrations/20260824110000_daily_checkin_cron.sql
export const APP_TIMEZONE = 'America/Mexico_City'
export const APP_UTC_OFFSET_HOURS = -6 // fixed — Mexico abolished most DST in 2022
