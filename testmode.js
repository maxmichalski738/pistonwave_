// TEST VERSION ONLY. Anywhere that is not pistonwave.com, nothing touches the real database:
// everything is kept in this browser, with a few pretend players so there is something to vote on.
(() => {
  if (/(^|\.)pistonwave\.com$/.test(location.hostname)) return;
  const KEY = 'pwtest_db';
  const db = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
  const rows = t => db[t] || (db[t] = []);
  const uid = () => 't' + Math.random().toString(36).slice(2, 10);
  const ME = 'test-player', NICK = 'you_the_tester';
  const count = (votes, subs, id, by) => { const s = rows(subs).find(r => r.id === id); if (s) s.votes_count = (s.votes_count || 0) + by; };
  const query = table => {
    let op = 'select', body, one = false, sort = [], max = 1e9;
    const filters = [], q = {};
    const where = f => (filters.push(f), q);
    q.select = () => q;
    q.eq = (k, v) => where(r => r[k] === v);
    q.match = o => where(r => Object.entries(o).every(([k, v]) => r[k] === v));
    q.in = (k, a) => where(r => a.includes(r[k]));
    q.lt = (k, v) => where(r => r[k] < v);
    q.gt = (k, v) => where(r => r[k] > v);
    q.ilike = (k, v) => where(r => String(r[k]).toLowerCase() === String(v).toLowerCase());
    q.order = (k, o) => (sort.push([k, o?.ascending === false ? -1 : 1]), q);
    q.limit = n => (max = n, q);
    q.single = q.maybeSingle = () => (one = true, q);
    q.insert = p => (op = 'insert', body = p, q);
    q.upsert = p => (op = 'upsert', body = p, q);
    q.delete = () => (op = 'delete', q);
    const run = () => {
      let out;
      if (op === 'insert' || op === 'upsert') {
        const row = { id: uid(), created_at: new Date().toISOString(), votes_count: 0, ...body };
        const old = op === 'upsert' && rows(table).find(r => r.id === row.id || (table === 'garages' && r.user_id === row.user_id && r.slot === row.slot));
        if (old) Object.assign(old, body); else rows(table).push(row);
        if (table === 'votes') count('votes', 'submissions', row.submission_id, 1);
        if (table === 'garage_votes') count('garage_votes', 'garage_submissions', row.submission_id, 1);
        out = [old || row];
      } else if (op === 'delete') {
        out = rows(table).filter(r => filters.every(f => f(r)));
        db[table] = rows(table).filter(r => !out.includes(r));
        if (table === 'votes') out.forEach(v => count('votes', 'submissions', v.submission_id, -1));
        if (table === 'garage_votes') out.forEach(v => count('garage_votes', 'garage_submissions', v.submission_id, -1));
      } else {
        out = rows(table).filter(r => filters.every(f => f(r)));
        for (const [k, d] of [...sort].reverse()) out.sort((a, b) => (a[k] > b[k] ? d : a[k] < b[k] ? -d : 0));
        out = out.slice(0, max);
      }
      if (op !== 'select') save();
      return { data: one ? out[0] || null : out, error: null };
    };
    q.then = (ok, no) => Promise.resolve().then(run).then(ok, no);
    return q;
  };
  const signedIn = () => !!db.signedIn;
  const user = () => signedIn() ? { id: ME, email: '' } : null;
  const client = {
    from: query,
    rpc: async (name) => {
      if (name === 'pw_me') return { data: signedIn() ? { nick: NICK, invite: 'test' } : null, error: null };
      if (name === 'delete_my_account') { localStorage.removeItem(KEY); Object.keys(db).forEach(k => delete db[k]); return { error: null }; }
      return { data: null, error: null };
    },
    auth: {
      getSession: async () => ({ data: { session: user() ? { user: user() } : null } }),
      signInAnonymously: async () => { db.signedIn = true; save(); return { error: null }; },
      signOut: async () => ({}),
      signInWithPassword: async () => ({ error: { message: 'Not in the test version.' }, data: {} }),
      signUp: async () => ({ error: { message: 'Not in the test version.' }, data: {} })
    }
  };
  window.supabase = { createClient: () => client };
  const real = window.fetch.bind(window);
  window.fetch = (url, opts) => String(url).includes('/auth/v1/settings')
    ? Promise.resolve(new Response(JSON.stringify({ external: { anonymous_users: true } }))) : real(url, opts);
  window.PW_TEST = {
    has: day => rows('submissions').some(r => r.challenge_id === day && r.pretend),
    seed(day, picks) {
      picks.forEach((p, i) => rows('submissions').push({ id: uid(), challenge_id: day, user_id: 'pretend' + i, pretend: true, created_at: new Date(Date.now() - (i + 1) * 36e5).toISOString(), ...p }));
      save();
    }
  };
  addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('div');
    b.textContent = 'TEST VERSION. Nothing here is saved to the real site.';
    b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:100;background:#ffd21a;color:#000;font:700 11px/1.6 system-ui,sans-serif;text-align:center;pointer-events:none';
    document.body.append(b);
  });
})();
