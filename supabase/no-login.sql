-- PISTONWAVE: play without signing up. Run once in Supabase (SQL Editor, New query, paste, Run). Safe to run again.
-- Then: Authentication, Sign In / Providers, turn ON "Allow anonymous sign-ins".

-- one nickname and one invite link per player
create table if not exists public.pw_players (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nick    text not null unique,
  invite  text not null unique default replace(gen_random_uuid()::text, '-', '')
);
-- "save codes", kept only in scrambled form
create table if not exists public.pw_codes (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  code_hash text not null unique,
  streak    jsonb
);
-- stops one person voting for the same entry again and again by clearing their browser
create table if not exists public.pw_salt (salt text not null);
insert into public.pw_salt select gen_random_uuid()::text where not exists (select 1 from public.pw_salt);
create table if not exists public.pw_vote_net (
  submission_id text not null,
  voter uuid not null references auth.users(id) on delete cascade,
  net   text not null,
  at    timestamptz not null default now(),
  primary key (submission_id, voter)
);
-- no policies: only the functions below can touch these
alter table public.pw_players  enable row level security;
alter table public.pw_codes    enable row level security;
alter table public.pw_salt     enable row level security;
alter table public.pw_vote_net enable row level security;

create or replace function public.pw_me() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); p pw_players; account text; n text;
  a text[] := array['rusty','dusty','muddy','shiny','loud','quiet','turbo','leaky','trusty','wonky','sideways','plucky','soggy','mighty','tidy','squeaky','lucky','sleepy','brave','smoky','dented','polite','speedy','stubborn'];
  c text[] := array['volvo','saab','fiat','skoda','mazda','rover','lada','astra','golf','civic','polo','clio','puma','panda','beetle','capri','sierra','micra','corsa','yaris','jimny','defender','estate','hatch'];
begin
  if me is null then return null; end if;
  select * into p from pw_players where user_id = me;
  if p.user_id is null then
    select nullif(lower(split_part(coalesce(email, ''), '@', 1)), '') into account from auth.users where id = me;
    n := account;                                             -- an old password account keeps its name
    while n is null or exists (select 1 from pw_players where nick = n)
                    or (account is null and exists (select 1 from profiles where lower(username) = n)) loop
      n := a[1 + floor(random() * array_length(a, 1))::int] || '_' || c[1 + floor(random() * array_length(c, 1))::int] || '_' || (10 + floor(random() * 990))::int;
    end loop;
    insert into pw_players (user_id, nick) values (me, n) on conflict (user_id) do nothing;
    select * into p from pw_players where user_id = me;
  end if;
  return jsonb_build_object('nick', p.nick, 'invite', p.invite);
end $$;

create or replace function public.pw_accept(token text) returns text
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); other pw_players;
begin
  if me is null then return null; end if;
  select * into other from pw_players where invite = token;
  if other.user_id is null or other.user_id = me then return null; end if;
  insert into exp_friends (user_id, friend_id) values (me, other.user_id), (other.user_id, me) on conflict do nothing;
  return other.nick;
end $$;

create or replace function public.pw_hash(code text) returns text language sql immutable as
$$ select encode(sha256(convert_to(upper(regexp_replace(code, '[^A-Za-z0-9]', '', 'g')), 'UTF8')), 'hex') $$;

create or replace function public.pw_save_code(code text, streak jsonb default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not playing yet'; end if;
  if length(regexp_replace(code, '[^A-Za-z0-9]', '', 'g')) < 16 then raise exception 'code too short'; end if;
  insert into pw_codes (user_id, code_hash, streak) values (auth.uid(), pw_hash(code), pw_save_code.streak)
  on conflict (user_id) do update set code_hash = excluded.code_hash, streak = excluded.streak;
end $$;

-- moves everything saved under a code to whoever is asking (a new phone, or a cleared browser)
create or replace function public.pw_restore(code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); old uuid; kept jsonb; t text; rescues jsonb;
begin
  if me is null then return null; end if;
  select user_id, streak into old, kept from pw_codes where code_hash = pw_hash(code);
  if old is null then return null; end if;
  if old <> me then
    perform set_config('pw.moving', '1', true);
    -- whatever this browser did before restoring is replaced
    if to_regclass('public.garage_votes') is not null and to_regclass('public.garage_submissions') is not null then
      delete from garage_votes where submission_id in (select id from garage_submissions where user_id = me);
    end if;
    foreach t in array array['garage_votes','garage_submissions','garages','votes','submissions','exp_rescues','exp_runs','exp_friends','pw_players','pw_codes'] loop
      if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'user_id') then
        execute format('delete from public.%I where user_id = $1', t) using me;
      end if;
    end loop;
    delete from exp_rescues where helper_id = me or owner_id = me;
    delete from exp_friends where friend_id = me;
    delete from profiles where id = me;

    -- rescues hang off runs, so lift them off, move the runs, and put them back
    select coalesce(jsonb_agg(to_jsonb(r)), '[]') into rescues from exp_rescues r where owner_id = old or helper_id = old;
    delete from exp_rescues where owner_id = old or helper_id = old;
    update exp_runs set user_id = me where user_id = old;
    insert into exp_rescues
      select (jsonb_populate_record(null::exp_rescues, e || jsonb_build_object(
        'owner_id',  case when e ->> 'owner_id'  = old::text then me::text else e ->> 'owner_id' end,
        'helper_id', case when e ->> 'helper_id' = old::text then me::text else e ->> 'helper_id' end))).*
      from jsonb_array_elements(rescues) e;
    foreach t in array array['garage_votes','garage_submissions','garages','votes','submissions','winners','exp_friends','pw_players','pw_codes'] loop
      if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'user_id') then
        execute format('update public.%I set user_id = $2 where user_id = $1', t) using old, me;
      end if;
    end loop;
    update exp_friends set friend_id = me where friend_id = old;
    update profiles set id = me where id = old;
    perform set_config('pw.moving', '', true);
  end if;
  return jsonb_build_object('nick', (select nick from pw_players where user_id = me), 'streak', kept);
end $$;

revoke all on function public.pw_me(), public.pw_accept(text), public.pw_save_code(text, jsonb), public.pw_restore(text) from public;
grant execute on function public.pw_me() to anon, authenticated;          -- "anon" just gets nothing back
grant execute on function public.pw_accept(text), public.pw_save_code(text, jsonb), public.pw_restore(text) to authenticated;

-- no more than 3 sign-up-free votes for one entry from one internet connection
create or replace function public.pw_vote_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare head json; ip text; h text; sub text;
begin
  if tg_op = 'DELETE' then
    delete from pw_vote_net where submission_id = old.submission_id::text and voter = old.user_id;
    return old;
  end if;
  if coalesce(current_setting('pw.moving', true), '') = '1' then return new; end if;
  if not exists (select 1 from auth.users where id = new.user_id and coalesce(email, '') = '') then return new; end if;
  head := nullif(current_setting('request.headers', true), '')::json;
  ip := coalesce(head ->> 'cf-connecting-ip', trim(split_part(head ->> 'x-forwarded-for', ',', 1)));
  if coalesce(ip, '') = '' then return new; end if;
  select pw_hash(salt || regexp_replace(ip, '[^A-Za-z0-9]', 'x', 'g')) into h from pw_salt limit 1;
  sub := new.submission_id::text;
  delete from pw_vote_net where at < now() - interval '30 days';
  if (select count(*) from pw_vote_net where submission_id = sub and net = h) >= 3 then
    raise exception 'That entry has had enough votes from this internet connection';
  end if;
  insert into pw_vote_net (submission_id, voter, net) values (sub, new.user_id, h) on conflict do nothing;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['votes', 'garage_votes'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists pw_vote_limit on public.%I', t);
      execute format('create trigger pw_vote_limit before insert or delete on public.%I for each row execute function public.pw_vote_limit()', t);
    end if;
  end loop;
end $$;

-- the name check from lock-usernames.sql, now also covering players with no account:
-- they can only ever appear under the nickname the database gave them
create or replace function public.pw_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare account text; given text; nickname text; col text := 'username';
begin
  if auth.uid() is null or coalesce(current_setting('pw.moving', true), '') = '1' then return new; end if;
  select nullif(lower(split_part(coalesce(email, ''), '@', 1)), '') into account from auth.users where id = auth.uid();
  if tg_table_name = 'exp_rescues' then col := 'helper_name'; end if;
  given := lower(to_jsonb(new) ->> col);

  if account is null then
    select nick into nickname from pw_players where user_id = auth.uid();
    if nickname is null then raise exception 'No nickname yet'; end if;
    if given is distinct from nickname then new := jsonb_populate_record(new, jsonb_build_object(col, nickname)); end if;
  elsif tg_table_name = 'exp_rescues' then
    new.helper_name := account;
    return new;
  else
    if given is distinct from account then raise exception 'That username does not belong to this account'; end if;
    if given ~ '(fuck|cunt|shit|nigg|fagg|rape|nazi|hitler|wank)' then raise exception 'Pick a different username'; end if;
  end if;
  if tg_op = 'INSERT' and tg_table_name in ('submissions', 'garage_submissions') then
    new := jsonb_populate_record(new, '{"votes_count": 0}'::jsonb);
  end if;
  return new;
end $$;

-- every table should say true
select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
