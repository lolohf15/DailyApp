-- Daily 22:00 America/Mexico_City check-in push. Same TIMEZONE ASSUMPTION
-- as 20260824090000_weekly_board_reset.sql (see src/lib/timezone.js):
-- fixed UTC-6 -> 22:00 local = 04:00 UTC next day.
--
-- One-time setup before this migration is useful: store the project's
-- service-role key in Vault (run once, from the SQL editor, NOT committed
-- to git):
--   select vault.create_secret('<service-role-key-from-dashboard>', 'service_role_key');

create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'daily-checkin-push',
  '0 4 * * *',
  $$
  select net.http_post(
    url := 'https://bdukliitrvuumleaftlp.supabase.co/functions/v1/send-daily-checkin',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
  $$
);
