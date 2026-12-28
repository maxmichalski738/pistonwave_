-- PISTONWAVE: stop anyone posting under a made-up or rude name, or giving their own entry free votes.
-- Run once in Supabase: SQL Editor, New query, paste, Run. Safe to run again.

create or replace function public.pw_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare account text; given text;
begin
  select lower(split_part(email, '@', 1)) into account from auth.users where id = auth.uid();
  if account is null then return new; end if;          -- you, working in the dashboard

  if tg_table_name = 'exp_rescues' then                -- display name only, so just correct it
    new.helper_name := account;
    return new;
  end if;

  given := lower(to_jsonb(new) ->> 'username');
  if given is distinct from account then
    raise exception 'That username does not belong to this account';
  end if;
  if given ~ '(fuck|cunt|shit|nigg|fagg|rape|nazi|hitler|wank)' then
    raise exception 'Pick a different username';
  end if;
  -- a new entry always starts on no votes (ignored if the table has no such column)
  if tg_op = 'INSERT' and tg_table_name in ('submissions', 'garage_submissions') then
    new := jsonb_populate_record(new, '{"votes_count": 0}'::jsonb);
  end if;
  return new;
end $$;

do $$
declare t text; ev text;
begin
  foreach t in array array['profiles', 'submissions', 'garage_submissions', 'exp_runs', 'exp_rescues'] loop
    if to_regclass('public.' || t) is not null then
      -- entries are only checked when created, so vote counting still works
      ev := case when t = 'profiles' then 'insert or update' else 'insert' end;
      execute format('drop trigger if exists pw_guard on public.%I', t);
      execute format('create trigger pw_guard before %s on public.%I for each row execute function public.pw_guard()', ev, t);
    end if;
  end loop;
end $$;

-- shows whether every table has its security switched on; all should say true
select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
