// Saving. Two versions of the same thing: this browser only, or real accounts on Supabase.
import { ONLINE, SUPABASE_URL, SUPABASE_KEY } from './config.js';
import * as player from './player.js';

function localStore() {
  let memory = { runs: [] };
  try { memory = JSON.parse(localStorage.getItem('pw-expedition')) || memory; } catch {}
  const keep = () => { try { localStorage.setItem('pw-expedition', JSON.stringify(memory)); } catch {} };
  return {
    online: false,
    async user() { return null; },
    async saveRun(run) { memory.runs = memory.runs.filter(r => r.key !== run.key).concat(run); keep(); },
    async myRuns() { return memory.runs; },
    async convoy() { return []; },
    async friends() { return []; },
    async rescue() {},
    async today() { return null; },
    async signIn() { return 'Accounts switch on when this is on your website.'; },
    async signOut() {}, async addFriend() { return 'Accounts switch on when this is on your website.'; }
  };
}

export async function onlineStore(client) {
  const sb = client || window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const local = localStore();
  let me = null;
  const profile = async user => {
    if (!user) return me = null;
    const { data } = await sb.from('profiles').select('username').eq('id', user.id).maybeSingle();
    return me = { id: user.id, name: data?.username || user.email.split('@')[0] };
  };
  const open = await player.openToAll(sb);
  if (open) me = await player.who(sb);
  else await profile((await sb.auth.getSession()).data.session?.user);
  const friendIds = async () => {
    const { data } = await sb.from('exp_friends').select('user_id, friend_id');
    const out = new Set((data || []).filter(r => r.user_id === me.id).map(r => r.friend_id));
    return (data || []).filter(r => r.friend_id === me.id && out.has(r.user_id)).map(r => r.user_id);
  };
  return {
    online: true, open, client: sb,
    async user() { return me; },
    async ensure() { if (open && !me) me = await player.join(sb); return me; },
    async refresh() { me = await player.who(sb); return me; },
    async accept(token) { await this.ensure(); return me ? (await sb.rpc('pw_accept', { token })).data : null; },
    async signIn(name, password) {                 // same usernames as the main site
      const email = `${name.trim().toLowerCase()}@pistonwave.com`;
      let { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) {
        if (!/^[a-z0-9_]{3,20}$/.test(name.trim().toLowerCase())) return 'Usernames are 3 to 20 letters, numbers or _ (no spaces).';
        if (/fuck|cunt|shit|nigg|fagg|rape|nazi|hitler|wank/i.test(name)) return 'Pick a different username.';
        if (password.length < 6) return 'Passwords need at least 6 characters.';
        const up = await sb.auth.signUp({ email, password });
        if (up.error || !up.data.session) return 'That username exists and the password does not match, or it could not be created.';
        data = up.data;
      }
      await sb.from('profiles').upsert({ id: data.user.id, username: name.trim().toLowerCase() }, { onConflict: 'id' });
      await profile(data.user);
      return null;
    },
    async signOut() { await sb.auth.signOut(); me = null; },
    async saveRun(run) {
      await local.saveRun(run);
      if (!me) return;
      // one run per person per expedition; the database refuses a second go
      const { error } = await sb.from('exp_runs').insert({ user_id: me.id, username: me.name, expedition: run.expedition, car_id: run.car_id, route: run.route, kit: run.kit, calls: run.calls, hours: run.hours, cond: run.cond, stranded_at: run.stranded });
      if (error && error.code !== '23505') console.warn('save', error.message);
    },
    async myRuns() { return local.myRuns(); },
    async convoy(expedition) {
      if (!me) return [];
      const ids = await friendIds();
      const { data: runs } = await sb.from('exp_runs').select('*').eq('expedition', expedition).in('user_id', ids.concat(me.id));
      const { data: help } = await sb.from('exp_rescues').select('*').eq('expedition', expedition);
      return (runs || []).map(r => ({ ...r, name: r.username, stranded: r.stranded_at, mine: r.user_id === me.id, rescuedBy: help?.find(h => h.owner_id === r.user_id)?.helper_name }));
    },
    async friends() {
      if (!me) return [];
      const ids = await friendIds(); if (!ids.length) return [];
      const { data } = await sb.from('profiles').select('username').in('id', ids);
      return (data || []).map(p => p.username);
    },
    async addFriend(name) {
      if (!me) return 'Sign in first.';
      const { data } = await sb.from('profiles').select('id').eq('username', name.trim().toLowerCase()).maybeSingle();
      if (!data) return 'No one has that username yet.';
      if (data.id === me.id) return 'That is you.';
      const { error } = await sb.from('exp_friends').insert({ user_id: me.id, friend_id: data.id });
      return error && error.code !== '23505' ? 'Could not add them.' : null;
    },
    async rescue(expedition, owner_id, by) { if (me) await sb.from('exp_rescues').insert({ expedition, owner_id: owner_id || me.id, helper_id: me.id, helper_name: by || me.name }); },
    async today(expedition) {                      // have I already had my one go?
      if (!me) return null;
      const { data: run } = await sb.from('exp_runs').select('*').eq('expedition', expedition).eq('user_id', me.id).maybeSingle();
      if (!run) return null;
      const { data: help } = await sb.from('exp_rescues').select('*').eq('expedition', expedition).eq('owner_id', me.id).maybeSingle();
      return { ...run, rescuedBy: help?.helper_name };
    }
  };
}
export const openStore = async () => { if (!ONLINE || window.__toy) return localStore(); try { return await onlineStore(); } catch (e) { console.warn(e); return localStore(); } };
