-- Web Push subscriptions for the daily 22:00 check-in notification.
-- Broadcast (send-daily-checkin Edge Function) reads across all users via
-- the service-role key, which bypasses RLS by design — same pattern as
-- other service-role usage in this project.

create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  endpoint text not null unique,
  p256dh text not null,
  auth_key text not null,
  created_at timestamptz default now()
);

alter table push_subscriptions enable row level security;

drop policy if exists "own rows" on push_subscriptions;
create policy "own rows" on push_subscriptions for all using (auth.uid() = user_id);

create index if not exists push_subscriptions_user_id_idx on push_subscriptions (user_id);
