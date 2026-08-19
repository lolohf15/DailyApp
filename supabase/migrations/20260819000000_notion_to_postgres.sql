-- Migrate data store from Notion to native Postgres tables.
-- Tasks, Habits, Habit Log, Notes. calendar-proxy / Google Calendar untouched.

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  name text not null,
  status text not null default 'Pendiente' check (status in ('Pendiente','En curso','Hecho')),
  tag text check (tag in ('Trámite','Personal','Clase') or tag is null),
  due timestamptz,
  completed_at date,
  created_at timestamptz default now()
);

create table if not exists habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  name text not null,
  color text not null,
  streak int not null default 0,
  last_completed date,
  created_at timestamptz default now()
);

create table if not exists habit_log (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid references habits(id) on delete cascade not null,
  user_id uuid references auth.users not null default auth.uid(),
  date date not null,
  unique (habit_id, date)
);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  date date not null,
  content text not null default '',
  unique (user_id, date)
);

alter table tasks enable row level security;
alter table habits enable row level security;
alter table habit_log enable row level security;
alter table notes enable row level security;

drop policy if exists "own rows" on tasks;
drop policy if exists "own rows" on habits;
drop policy if exists "own rows" on habit_log;
drop policy if exists "own rows" on notes;

create policy "own rows" on tasks for all using (auth.uid() = user_id);
create policy "own rows" on habits for all using (auth.uid() = user_id);
create policy "own rows" on habit_log for all using (auth.uid() = user_id);
create policy "own rows" on notes for all using (auth.uid() = user_id);

create index if not exists tasks_user_id_idx on tasks (user_id);
create index if not exists tasks_due_idx on tasks (due);
create index if not exists habits_user_id_idx on habits (user_id);
create index if not exists habit_log_user_id_idx on habit_log (user_id);
create index if not exists habit_log_date_idx on habit_log (date);
create index if not exists notes_user_id_idx on notes (user_id);
create index if not exists notes_date_idx on notes (date);
