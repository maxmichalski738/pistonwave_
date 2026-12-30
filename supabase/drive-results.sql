-- Shows how each submitted car's drive went on the vote cards. Run once in Supabase (SQL Editor, New query, paste, Run). Safe to run again.
-- It only reads. It shares the finishing time and whether the car got stuck, and only for cars entered in that day's vote.
create or replace function public.pw_trips(p_day text)
returns table (user_id uuid, hours numeric, stranded_at text, towed boolean)
language sql stable security definer set search_path = public as $$
  select r.user_id, r.hours, r.stranded_at,
         exists (select 1 from exp_rescues h where h.owner_id = r.user_id and h.expedition = r.expedition)
  from exp_runs r
  join submissions s on s.user_id = r.user_id and s.challenge_id = r.expedition and s.car_id = r.car_id
  where r.expedition = p_day
$$;
revoke all on function public.pw_trips(text) from public;
grant execute on function public.pw_trips(text) to anon, authenticated;
