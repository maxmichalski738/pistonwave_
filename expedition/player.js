// Playing without signing up. Shared by the main site and the expedition.
// The browser gets a nameless account the first time you do something worth saving; the database gives it a nickname.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

let ready;
// true once the database script has been run and anonymous sign-ins are switched on; until then the old login stays
export const openToAll = sb => ready ||= (async () => {
  try {
    const settings = await (await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })).json();
    if (!settings.external?.anonymous_users) return false;
    return !(await sb.rpc('pw_me')).error;
  } catch { return false; }
})();

// who this browser already is, or null
export async function who(sb) {
  const user = (await sb.auth.getSession()).data.session?.user;
  if (!user) return null;
  const { data } = await sb.rpc('pw_me');
  const name = data?.nick || user.email?.split('@')[0];
  return name ? { id: user.id, name, invite: data?.invite, account: !!user.email } : null;
}

let limited = false;
export const busy = () => limited;   // the database allows only so many new players an hour from one connection

export async function join(sb) {
  let me = await who(sb);
  if (!me) {
    const { error } = await sb.auth.signInAnonymously();
    if (error) { console.warn(error); limited = error.status === 429; return null; }
    me = await who(sb);
  }
  if (me) await sb.from('profiles').upsert({ id: me.id, username: me.name }, { onConflict: 'id' });
  return me;
}

const KEY = 'pw_code', STREAK = 'pw_streak';
const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const newCode = () => {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';        // nothing that looks like something else
  return [...crypto.getRandomValues(new Uint8Array(16))].map(n => letters[n % 32]).join('').replace(/(.{4})(?=.)/g, '$1-');
};
const stored = () => { try { return JSON.parse(read(STREAK)); } catch { return null; } };
// keeps the copy of the streak that travels with the code up to date
export async function syncCode(sb) {
  const code = read(KEY);
  if (code) await sb.rpc('pw_save_code', { code, streak: stored() });
}

// the "keep my progress" controls: show your code, or type one in
export function codeBox(sb, el, restored) {
  el.innerHTML = `<button type="button" class="btn-submit" data-get>SHOW MY SAVE CODE</button><p data-code></p>
    <input data-in placeholder="Got a code? Paste it here" autocomplete="off" autocapitalize="characters" spellcheck="false">
    <button type="button" class="link-btn" data-use>USE CODE</button><p data-msg role="status"></p>`;
  const $ = s => el.querySelector(s);
  $('[data-get]').onclick = async () => {
    if (!await join(sb)) { $('[data-msg]').textContent = 'Could not connect. Try again in a moment.'; return; }
    const code = read(KEY) || newCode();
    const { error } = await sb.rpc('pw_save_code', { code, streak: stored() });
    if (error) { $('[data-msg]').textContent = 'Could not save a code. Try again in a moment.'; return; }
    write(KEY, code);
    $('[data-code]').innerHTML = `<b style="user-select:all;font-size:1.15em">${code}</b><br>Keep it somewhere safe. It brings your garage, streak and picks back on any phone or computer. Anyone with it can use them, so don't post it.`;
    try { await navigator.clipboard.writeText(code); $('[data-msg]').textContent = 'The code is copied.'; } catch {}
  };
  $('[data-use]').onclick = async () => {
    const code = $('[data-in]').value.trim();
    if (!code) return;
    if (!confirm('This replaces whatever is saved on this device with what is saved under the code. Do you want to carry on?')) return;
    if (!await join(sb)) { $('[data-msg]').textContent = 'Could not connect. Try again in a moment.'; return; }
    const { data, error } = await sb.rpc('pw_restore', { code });
    if (error || !data) { $('[data-msg]').textContent = 'That code was not recognised.'; return; }
    write(KEY, code.toUpperCase());
    if (data.streak) write(STREAK, JSON.stringify(data.streak));
    $('[data-msg]').textContent = 'Welcome back to your save.';
    restored();
  };
}

export async function deleteEverything(sb) {
  const { error } = await sb.rpc('delete_my_account');
  if (error) return false;
  await sb.auth.signOut().catch(() => {});
  try { Object.keys(localStorage).filter(k => k.startsWith('pw')).forEach(k => localStorage.removeItem(k)); } catch {}
  return true;
}
