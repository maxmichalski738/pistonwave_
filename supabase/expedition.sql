-- PISTONWAVE Expeditions: run this once in Supabase (SQL Editor > New query > paste > Run).
-- It only ADDS three new tables. It does not touch anything the current site uses.

create table if not exists exp_friends (
  user_id    uuid not null references auth.users(id) on delete cascade,
  friend_id  uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table if not exists exp_runs (
  user_id     uuid not null references auth.users(id) on delete cascade,
  expedition  text not null check (char_length(expedition) <= 20),
  username    text not null check (char_length(username) <= 40),
  car_id      integer not null,
  route       text not null check (route in ('ridge','lake')),
  kit         text not null check (kit in ('spare','rope','tools')),
  calls       jsonb not null default '{}'::jsonb,
  hours       numeric not null check (hours > 0 and hours < 200),
  cond        integer not null check (cond between 0 and 100),
  stranded_at text,
  created_at  timestamptz default now(),
  primary key (user_id, expedition)          -- one go each
);

create table if not exists exp_rescues (
  owner_id    uuid not null,
  expedition  text not null,
  helper_id   uuid not null references auth.users(id) on delete cascade,
  helper_name text not null check (char_length(helper_name) <= 40),
  created_at  timestamptz default now(),
  primary key (owner_id, expedition),        -- you can only be rescued once
  foreign key (owner_id, expedition) references exp_runs(user_id, expedition) on delete cascade
);

-- "Mates" means you have BOTH added each other.
create or replace function exp_mates(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from exp_friends where user_id = a and friend_id = b)
     and exists (select 1 from exp_friends where user_id = b and friend_id = a);
$$;

alter table exp_friends enable row level security;
alter table exp_runs    enable row level security;
alter table exp_rescues enable row level security;

drop policy if exists "see my friend links" on exp_friends;
create policy "see my friend links" on exp_friends for select using (auth.uid() in (user_id, friend_id));
drop policy if exists "add my own friends" on exp_friends;
create policy "add my own friends" on exp_friends for insert with check (auth.uid() = user_id);
drop policy if exists "remove my own friends" on exp_friends;
create policy "remove my own friends" on exp_friends for delete using (auth.uid() = user_id);

drop policy if exists "see my runs and my mates runs" on exp_runs;
create policy "see my runs and my mates runs" on exp_runs for select using (auth.uid() = user_id or exp_mates(auth.uid(), user_id));
drop policy if exists "save my own run" on exp_runs;
create policy "save my own run" on exp_runs for insert with check (auth.uid() = user_id);
-- no update or delete policy: a run cannot be changed or redone

drop policy if exists "see rescues that involve me or mates" on exp_rescues;
create policy "see rescues that involve me or mates" on exp_rescues for select using (auth.uid() in (owner_id, helper_id) or exp_mates(auth.uid(), owner_id));
drop policy if exists "rescue a mate who is stuck" on exp_rescues;
create policy "rescue a mate who is stuck" on exp_rescues for insert with check (
  auth.uid() = helper_id and (helper_id = owner_id or exp_mates(helper_id, owner_id))   -- yourself = the local mechanic
  and exists (select 1 from exp_runs r where r.user_id = owner_id and r.expedition = exp_rescues.expedition and r.stranded_at is not null)
);
