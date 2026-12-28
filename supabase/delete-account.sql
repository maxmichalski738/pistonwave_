-- PISTONWAVE: lets a signed-in player delete their own account. Run once: SQL Editor > New query > paste > Run.
-- It only adds one function. Nothing is deleted until a player presses the button.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  t text;
begin
  if me is null then raise exception 'not signed in'; end if;

  -- other people's votes on my garage entries go with the entries
  if to_regclass('public.garage_votes') is not null and to_regclass('public.garage_submissions') is not null then
    execute 'delete from public.garage_votes where submission_id in (select id from public.garage_submissions where user_id = $1)' using me;
  end if;

  foreach t in array array['garage_votes','garage_submissions','garages','votes','submissions','winners','exp_rescues','exp_runs','exp_friends'] loop
    if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'user_id') then
      execute format('delete from public.%I where user_id = $1', t) using me;
    end if;
  end loop;

  if to_regclass('public.profiles') is not null then
    execute 'delete from public.profiles where id = $1' using me;
  end if;

  delete from auth.users where id = me;
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
