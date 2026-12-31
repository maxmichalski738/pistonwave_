import { EXTRA_CARS } from './extra-cars.js';   // must load before the 3D models so the new shapes exist
import { BASE_CARS } from './cars.js';
import { nationColour, makeCar, disposeCar } from './cars3d.js';
import { hydrate } from './carpics.js';
import { createDiorama } from './diorama.js';
import { simulate, ratings, clock, AT, CALLS, STAMPS, setExpedition } from './sim.js';
import { today } from './expeditions.js';
import { openStore } from './store.js';
import { codeBox } from './player.js';

const CARS = BASE_CARS.concat(EXTRA_CARS);
// today's expedition (the preview can peek ahead: #day=1 is tomorrow)
const offset = window.__manual ? +(location.hash.match(/day=(-?\d+)/)?.[1] || 0) : 0;   // players only ever get today's
const DAY = today(offset), SET = DAY.setting, EXP = DAY.id;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const byId = id => CARS.find(c => c.id === id);
const find = (make, model) => CARS.find(c => c.make === make && c.model === model);
const fits = c => DAY.fits(c);
const money = n => '£' + n.toLocaleString('en-GB');
const full = c => `${c.year} ${c.make} ${c.model}`;
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const pick = { car: null, route: null, kit: null, mates: 'solo' };
const pool = CARS.filter(fits), mateCar = i => pool[(DAY.number * 3 + i * 5) % pool.length];
const PRETEND = [
  { name: 'Jake', car: mateCar(0), route: 'ridge', hours: 18.4, stranded: null },
  { name: 'Priya', car: mateCar(1), route: 'ridge', hours: 21.2, stranded: null },
  { name: 'Sam', car: mateCar(2), route: 'ridge', hours: null, stranded: 'ford' }
];

setExpedition(DAY);
const model = createDiorama($('#view'), { ...SET, goal: DAY.goal });
// the story beats sit where this day's roads actually meet the water
for (const k of ['ridge', 'lake']) { const ford = model.crossing[k], dusk = Math.min(.82, Math.max(ford + .25, .76)); Object.assign(AT[k], { ford, climb: ford + .145, dusk, forest: Math.min(.92, dusk + .1) }); }
let time = 0, run = null, me = null, mates = [], speed = 1, store = null, screen = 'brief';
let features = new Map();
const featuresOf = c => { if (!features.has(c.id)) { const m = makeCar(c); features.set(c.id, m.features || []); disposeCar(m); } return features.get(c.id); };

// ---------- screens ----------
function show(name) {
  screen = name;
  for (const id of ['brief', 'garage', 'loadout', 'result']) $('#' + id).hidden = id !== name;
  for (const id of ['hud', 'controls']) $('#' + id).hidden = name !== 'drive';
  if (name !== 'drive') { caption(''); $('#call').hidden = true; }
}
$('#start').onclick = () => { if (pick.car) show('loadout'); else location.href = '/'; };
$('#back').onclick = () => show('brief');
$('#back2').onclick = () => { location.href = '/'; };
$('#next').onclick = () => show('loadout');

const BACKS = ['#ff4d1c', '#1743d6', '#ffd21a', '#007a70'];
function renderShelf() {
  const q = $('#search').value.trim().toLowerCase(), sort = $('#sort').value;
  const by = { name: (a, b) => (a.make + a.model).localeCompare(b.make + b.model), cheap: (a, b) => a.price - b.price, hp: (a, b) => b.hp - a.hp, old: (a, b) => a.year - b.year }[sort];
  const list = CARS.filter(c => fits(c) && full(c).toLowerCase().includes(q)).sort(by);
  $('#count').textContent = `${list.length} cars fit the rules. Prices are rough estimates.`;
  $('#shelf').innerHTML = list.map((c, i) => `<button class="pack" style="--c:${BACKS[i % 4]}" data-id="${c.id}" aria-pressed="${pick.car?.id === c.id}"><span class="price">${money(c.price)}</span><div class="bubble"><img data-car="${c.id}" alt=""></div><span class="label"><b>${c.make}</b>${c.model} · ${c.year}</span></button>`).join('');
}
$('#search').oninput = renderShelf; $('#sort').onchange = renderShelf;
$('#shelf').onclick = e => {
  const b = e.target.closest('.pack'); if (!b) return;
  const c = pick.car = byId(+b.dataset.id);
  $$('.pack').forEach(x => x.setAttribute('aria-pressed', x === b));
  const look = featuresOf(c);
  $('#detail').hidden = false;
  $('#detail').innerHTML = `<div class="spot"><b>${esc(full(c))}</b>${c.hp} hp · ${c.weight} kg · ${c.drivetrain}${look.length ? `<br>Look for: ${look.slice(0, 3).join(', ')}.` : ''}</div><div class="pips">${Object.entries(ratings(c)).map(([k, v]) => `<div>${k}<i style="--v:${v * 10}%" title="${v} out of 10"></i></div>`).join('')}</div>`;
  $('#next').disabled = false; $('#next').textContent = 'Take this one';
};
$$('[data-group]').forEach(g => g.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  pick[g.dataset.group] = b.dataset.v;
  g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  if (g.dataset.group === 'mates') { layout(); return; }
  const ok = pick.route && pick.kit; $('#go').disabled = !ok; $('#go').textContent = ok ? 'Set off' : 'Choose both';
});

// ---------- who else is on the table ----------
const spot = m => m.stranded ? AT[m.route][m.stranded] : .93 + (m.name.length % 3) * .025;
function addMate(m, u) {
  const it = model.spawn(m.car, nationColour(m.car), m.name.toUpperCase().slice(0, 9));
  Object.assign(it, { u, side: m.stranded ? 3.2 : (mates.length % 2 ? 1.7 : -1.7), data: m, curve: model.curves[m.route], route: m.route });
  model.place(it); mates.push(it); return it;
}
async function company() {
  if (pick.mates === 'demo') return PRETEND;
  if (!store?.online) return [];
  const rows = await store.convoy(EXP);
  return rows.filter(r => !r.mine && byId(r.car_id)).map(r => ({ id: r.user_id, name: r.name, car: byId(r.car_id), route: r.route, hours: +r.hours, stranded: r.rescuedBy ? null : r.stranded }));
}
let others = [];
async function layout() {                 // what's on the table before you set off
  others = await company();
  if (run && !run.done) return;
  model.clear(); mates = []; me = null;
  for (const m of others) addMate(m, spot(m));
}

// ---------- driving ----------
let waiting = [], reading = 0;
function words(text) { $('#caption').hidden = !text; $('#caption').textContent = text || ''; reading = text ? 3.4 : 0; }
function caption(text) { waiting = []; words(text); }
// a line said on the move queues behind the one still being read
function remark(text) { if (reading > .6) waiting.push(text); else words(text); }
function captions(dt) {
  if (reading <= 0) return;
  reading -= dt;
  if (reading <= 0) words(waiting.shift() || ''); else if (waiting.length) reading = Math.min(reading, 2.4);
}
function meter(v) { $('#pct').textContent = v + '%'; const i = $('#gauge i'); i.style.width = v + '%'; i.style.background = v >= 70 ? '#007a70' : v >= 35 ? '#f08a12' : '#d8262c'; }
const storyNow = () => simulate(run.car, run.route, run.kit, run.calls);

let leaving = false;
// engine noise, from the same recordings as the main site
let makeSound = null, engine = null, engineSpeed = 0, silent = false;
import('/sound.js').then(m => { makeSound = m.createSound; }).catch(() => {});
try { silent = localStorage.getItem('pw_mute') === '1'; } catch {}
const soundButton = $('#sound'), soundLabel = () => { soundButton.textContent = silent ? 'Sound: off' : 'Sound: on'; };
soundButton.onclick = () => { silent = !silent; try { localStorage.setItem('pw_mute', silent ? '1' : '0'); } catch {} engine?.mute(silent); soundLabel(); };
soundLabel();
document.addEventListener('visibilitychange', () => { if (document.hidden) window.__pwAudio?.suspend(); });
function wakeAudio() {                          // browsers only allow sound that starts from a tap
  try { const Ctx = window.AudioContext || window.webkitAudioContext; if (!window.__pwAudio) window.__pwAudio = new Ctx(); window.__pwAudio.resume(); } catch {}
}
function engineFrame(dt) {
  if (!engine) return;
  if (screen !== 'drive' || !run || run.done) { engine.stop(); engine = null; return; }
  const before = engineSpeed, target = run.hold > 0 || run.asking ? 0 : (run.v || 0) / .054 * 28;
  engineSpeed += (target - engineSpeed) * Math.min(1, dt * 3);
  engine.update(dt, 1, [{ speed: engineSpeed, accel: (engineSpeed - before) / Math.max(dt, .001), distance: 9, side: 0 }], false);
}
$('#go').onclick = async () => {
  wakeAudio();
  if (leaving) return;                          // a second tap while we're still fetching your mates
  leaving = true; const go = $('#go'); go.disabled = true; go.textContent = 'Setting off…';
  try { if (store?.open && !(await store.ensure())) alert('Could not connect, so this run will not be saved. Check your signal, or try again later.'); } catch (e) { console.warn(e); }   // first go: get a nickname, no sign-up
  try {
    const had = await store?.today(EXP);
    if (had) {                                  // one saved drive a day, so send them on to the vote
      localStorage.setItem('pw_drove_' + EXP, '1');
      go.textContent = 'Already driven today. See the picks'; go.disabled = false; go.onclick = () => { location.href = '/?tab=submissions'; };
      return;
    }
    // fetch first: the drive must not exist until there is a car on the table to move
    others = await company().catch(e => { console.warn(e); return []; });
  } catch (e) { console.warn(e); go.disabled = false; go.textContent = 'There is no connection, so try again'; return; }
  finally { leaving = false; }
  go.disabled = false; go.textContent = 'Set off';
  run = { car: pick.car, route: pick.route, kit: pick.kit, calls: {}, i: 0, hold: .8, ev: null, done: false, rescued: [] };
  run.story = storyNow();
  model.clear(); mates = []; for (const m of others) addMate(m, spot(m));
  me = model.spawn(run.car, nationColour(run.car), 'YOU', DAY.cargo); Object.assign(me, { curve: model.curves[run.route], route: run.route }); model.place(me);
  show('drive'); meter(100);
  engine?.stop(); engineSpeed = 0; engine = makeSound?.([run.car], [34]) || null;
  $('#track').innerHTML = '<i></i>' + ['ford', 'climb', 'forest'].map(k => `<s style="left:${AT[run.route][k] * 100}%" title="${k}"></s>`).join('');
  caption(`${run.car.make} ${run.car.model}, engine on and ready to go.`);
};

function ask(which) {
  const c = CALLS[which]; run.asking = which;
  const missed = [reading > 1 ? $('#caption').textContent : '', ...waiting].filter(Boolean).slice(-2);
  caption(''); $('#controls').hidden = true;
  $('#call').hidden = false;
  $('#call').innerHTML = `${missed.map(t => `<p class="ago">${esc(t)}</p>`).join('')}<h2 id="callTitle">${c.title}</h2><p>${c.text}</p><div class="opts">${c.options.map(([v, l, d]) => `<button data-v="${v}">${l}<span>${d}</span></button>`).join('')}</div>`;
  $('#call button').focus();
}
$('#call').onclick = e => {
  const b = e.target.closest('button'); if (!b || !run?.asking) return;
  const which = run.asking; run.asking = null; run.calls[which] = b.dataset.v;
  run.story = storyNow();                    // earlier events come out exactly the same
  $('#call').hidden = true; $('#controls').hidden = false;
  run.hold = .3; run.ev = null;
  caption({ ...Object.fromEntries(SET.options.map(o => [o[0], o[3]])), push: 'The headlights are on and off you go.', camp: 'Seats down, windows up. Something snuffles about all night.' }[b.dataset.v]);
  if (b.dataset.v === 'camp') run.hold = 3;
};

const askAt = which => AT[run.route][which] - (which === 'ford' ? .026 : 0);

// how far the car gets this step: it pulls away, holds a speed that suits the road, and brakes for what is coming
function drive(dt, r, next, which) {
  const at = AT[r.route], u = me.u;
  let top = .054;
  if (u < .15) top *= .72;                                   // town
  if (Math.abs(u - at.ford) < .035) top *= .42;              // into the water gently
  else if (u > at.climb && u < at.forest) top *= .68;        // wet clay
  else if (u >= at.forest) top *= .76;                       // forest track
  top /= 1 + model.bend(me.curve, u) * 5;                    // ease off for bends
  const stops = [1];
  if (r.story.stranded && !which) stops.push(r.story.events.at(-1).at);   // the one that finishes the car off
  if (which) stops.push(askAt(which));
  const brake = .04, gap = Math.max(0, Math.min(...stops.filter(s => s > u - .001)) - u);
  top = Math.min(top, Math.sqrt(2 * brake * gap) + .004);
  r.v = (r.v || 0) + Math.max(-brake * 1.8 * dt, Math.min(.03 * dt, top - (r.v || 0)));
  return r.v * dt;
}
// sideways on the clay: the tail steps out and the driver catches it
function slide(dt, r) {
  const at = AT[r.route], clay = me.u > at.climb && me.u < at.forest && !(r.hold > 0);
  const want = clay ? Math.sin(time * 2.6) * .11 + Math.sin(time * 4.3) * .045 : 0;
  me.slip = (me.slip || 0) + (want - (me.slip || 0)) * Math.min(1, dt * 6);
  // a stuck or sliding car spins its driven wheels
  if (r.hold > 1.2 && r.ev && (r.ev.fx === 'stuck' || r.ev.fx === 'slide')) for (const w of me.model.wheels) if (!w.front) w.spin.rotation.x += dt * 16;
}
function step(dt) {
  const r = run; if (!r || !me || r.done || r.asking) return;
  slide(dt, r);
  if (r.hold > 0) {
    r.v = 0;
    r.hold -= dt;
    if (r.hold <= 0) {
      if (r.story.stranded && r.i >= r.story.events.length) return finish();
      if (r.ev) model.fx.recover(me);
      if (r.ev) caption('');
      r.ev = null; model.place(me);
    }
    return;
  }
  const next = r.story.events[r.i], which = r.story.ask;
  let u = me.u + drive(dt, r, next, which);
  // drive past a stranded mate
  const stuck = mates.find(m => m.data.stranded && !m.checked && u >= AT[m.data.route][m.data.stranded] + .012);
  if (stuck && !(r.story.stranded && !which && r.story.reached <= AT[r.route][stuck.data.stranded])) {
    stuck.checked = true;
    if (r.kit === 'rope') { r.rescued.push(stuck.data.name); stuck.data = { ...stuck.data, stranded: null, saved: true }; stuck.u = Math.max(0, me.u - .045); stuck.curve = me.curve; stuck.route = r.route; stuck.following = true; stuck.side = 0; model.place(stuck); remark(`Your tow rope comes out. ${stuck.data.name} is unstuck, and owes you.`); if (stuck.data.id) store.rescue(EXP, stuck.data.id); }
    else remark(`You pass ${stuck.data.name}, who is stuck and waving. You have no tow rope.`);
  }
  if (next && u >= next.at && !(which && next.at >= askAt(which))) {
    r.i++; meter(next.cond);
    if (r.story.stranded && r.i >= r.story.events.length) {   // only a car that cannot go on comes to a stop
      u = next.at; me.u = u; model.place(me); r.hold = 5.5; r.ev = next; model.fx.breakdown(me, next.fx, next); caption(next.text + ' It will not go any further.');
      return;
    }
    model.fx.passing(me, next.fx, next); remark(next.text);
  }
  if (which && u >= askAt(which) && r.i >= r.story.events.filter(e => e.at < askAt(which)).length) { me.u = askAt(which); model.place(me); return ask(which); }
  const moved = (u - me.u) * me.curve.getLength(); me.u = Math.min(1, u); model.place(me, moved);
  for (const m of mates) if (m.following && me.u - .045 > m.u) { const d = (me.u - .045 - m.u) * m.curve.getLength(); m.u = me.u - .045; model.place(m, d); }
  const towed = mates.find(m => m.following); if (towed) model.tie(me.holder.position, towed.holder.position);
  if (Math.random() < .3) model.fx.puff(me.holder.position, me.u < .2 || (me.route === 'lake' && me.u < .5) ? 0xb3aca2 : 0xc08a5e, 1, { up: .7, out: .6, size: .6, life: .8, grow: 1.4 });
  if (me.u > AT[r.route].climb && me.u < AT[r.route].forest) model.fx.mark(me, .22, .6, 0x3a1c0e);
  if (me.u >= 1) finish();
}

function weather() {
  if (!run || !me || screen === 'brief') return model.weather(0, 0);
  const u = me.u, at = AT[run.route], camped = run.calls.dusk === 'camp', sleeping = camped && run.hold > 1.4 && !run.ev && u <= at.dusk + .01;
  const storm = u > at.ford + .06 && u < at.dusk - .04 ? 1 : 0;
  const night = sleeping || (!camped && u >= at.dusk - .005) ? 1 : !camped && u > at.dusk - .06 ? .4 : 0;
  model.weather(storm, night);
}

function finish() {
  const r = run; if (r.done) return; r.done = true; r.hold = 0; model.rope.visible = false;
  if (!r.story.stranded) model.fx.recover(me);
  caption(''); $('#controls').hidden = true;
  r.hours = r.story.hours;
  if (r.story.stranded) r.after = 1.6;          // a beat on the final shot, then seal it in its card
  else { r.after = 6; model.celebrate(me); words(`You made it to ${DAY.goal}.`); }
}

// ---------- the card ----------
const STRANDED = SET.stranded;
const headline = () => { const s = run.story; return run.helped ? 'Got there, with help' : s.verdict; };
const resultLine = () => { const s = run.story; return run.helped ? `Reached ${DAY.goal} in ${clock(run.hours)}, with a tow from ${run.helped}.` : s.stranded ? `You are stranded ${STRANDED[s.stranded]}.` : `Reached ${DAY.goal} in ${clock(s.hours)}.`; };
const earned = () => STAMPS.filter(([, , test]) => test(run.helped ? { stranded: null, hours: run.hours, cond: run.story.cond } : run.story)).map(s => s[0]);

async function drawCard(shot) {
  try { await Promise.all(['900 italic 60px "Barlow Condensed"', '800 italic 40px "Barlow Condensed"', '700 24px Barlow'].map(f => document.fonts.load(f))); } catch {}
  const c = $('#card'), g = c.getContext('2d'), W = c.width, H = c.height, F = (w, s) => `${w} italic ${s}px "Barlow Condensed", Impact, sans-serif`;
  g.clearRect(0, 0, W, H);
  g.save(); g.beginPath(); g.roundRect(8, 8, W - 16, H - 16, [70, 70, 24, 24]); g.clip();
  g.fillStyle = '#1743d6'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffd21a'; for (let x = -H; x < W + 200; x += 120) { g.beginPath(); g.moveTo(x + 330, 90); g.lineTo(x + 380, 90); g.lineTo(x + 150, 300); g.lineTo(x + 100, 300); g.fill(); }
  g.fillStyle = '#ff4d1c'; g.fillRect(0, 196, W, 16);
  g.fillStyle = '#1743d6'; g.fillRect(0, 84, 520, 112);
  g.restore();
  g.fillStyle = '#2a1f17'; g.beginPath(); g.roundRect(W / 2 - 70, 30, 140, 34, 17); g.fill();
  g.fillStyle = '#fff'; g.strokeStyle = '#141414'; g.lineWidth = 9; g.textAlign = 'left'; g.font = F(900, 92); g.strokeText('PISTONWAVE', 34, 150); g.fillText('PISTONWAVE', 34, 150);
  g.font = F(800, 34); g.fillText(`No. ${DAY.number} · ${SET.name.toUpperCase()}`, 36, 188);
  // the bubble
  const bx = 40, by = 232, bw = W - 80, bh = 520;
  g.save(); g.beginPath(); g.roundRect(bx, by, bw, bh, [60, 60, 30, 30]); g.clip();
  g.drawImage(shot, bx, by, bw, bh);
  const gl = g.createLinearGradient(bx, by, bx + bw, by + bh); gl.addColorStop(0, 'rgba(255,255,255,.38)'); gl.addColorStop(.22, 'rgba(255,255,255,0)'); gl.addColorStop(.8, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,.22)'); g.fillStyle = gl; g.fillRect(bx, by, bw, bh);
  g.restore();
  g.lineWidth = 8; g.strokeStyle = '#141414'; g.beginPath(); g.roundRect(bx, by, bw, bh, [60, 60, 30, 30]); g.stroke();
  g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.roundRect(bx + 12, by + 12, bw - 24, bh - 24, [50, 50, 22, 22]); g.stroke();
  g.fillStyle = '#fffdf8'; g.strokeStyle = '#141414'; g.lineWidth = 8; g.beginPath(); g.roundRect(30, 772, W - 60, 240, 18); g.fill(); g.stroke();
  g.fillStyle = '#141414'; g.font = F(900, 52); g.fillText(full(run.car).toUpperCase(), 52, 830, W - 104);
  g.font = '700 25px Barlow, sans-serif'; g.fillText(resultLine(), 52, 872, W - 104);
  g.fillText(`Condition ${run.story.cond}% · ${SET.routes[run.route][0]} · ${{ spare: 'spare wheel', rope: 'tow rope', tools: 'tool roll' }[run.kit]}`, 52, 908, W - 104);
  const got = earned();
  STAMPS.forEach(([id, label], i) => { const x = 52 + i * 210, on = got.includes(id); g.save(); g.translate(x + 98, 962); g.rotate(on ? -.04 : 0); g.fillStyle = on ? '#ffd21a' : '#e7e9ee'; g.strokeStyle = on ? '#141414' : '#aab0bc'; g.lineWidth = 4; g.beginPath(); g.roundRect(-98, -30, 196, 60, 10); g.fill(); g.stroke(); g.fillStyle = on ? '#141414' : '#8b919e'; g.textAlign = 'center'; g.font = F(800, 24); g.fillText(label.toUpperCase(), 0, 9, 180); g.restore(); });
  // sticker
  g.save(); g.translate(W - 122, 716); g.rotate(.18); g.scale(.82, .82); g.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? 108 : 92; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = run.story.stranded && !run.helped ? '#d8262c' : '#ff4d1c'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#141414'; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = F(900, 38); const words = headline().replace(',', '').split(' '), half = Math.ceil(words.length / 2); g.fillText(words.slice(0, half).join(' ').toUpperCase(), 0, -4, 170); g.fillText(words.slice(half).join(' ').toUpperCase(), 0, 34, 170); g.restore();
}

// four legs, four squares: enough to brag or wince without giving the car's secrets away
function shareText() {
  const at = AT[run.route], cuts = [0, at.ford - .06, at.climb, at.forest, 1.01], s = run.story;
  const legs = [0, 1, 2, 3].map(i => s.stranded && s.reached < cuts[i] ? '⬛' : s.stranded && s.reached < cuts[i + 1] ? (run.helped ? '🟨' : '🟥') : s.events.some(e => e.bad && e.at >= cuts[i] && e.at < cuts[i + 1]) ? '🟨' : '🟩').join('');
  return `Pistonwave Expedition #${DAY.number}: ${DAY.title}\n${full(run.car)}\n${legs} ${headline()}, condition ${s.cond}%\npistonwave.com/expedition`;
}

async function seal() {
  const shot = model.portrait(me);
  show('result');
  localStorage.setItem('pw_drove_' + EXP, '1'); if (!localStorage.getItem('pw_result_' + EXP)) localStorage.setItem('pw_result_' + EXP, resultLine());
  $('#verdict').textContent = headline();
  await drawCard(shot);
  const rows = [`<li><b>You · ${esc(run.car.model)}</b><span>${resultLine()}</span></li>`].concat(others.map(m => `<li><b>${esc(m.name)} · ${esc(m.car.model)}</b><span>${run.rescued.includes(m.name) ? 'Rescued by you.' : m.stranded ? `Stuck ${STRANDED[m.stranded]}.` : `Arrived in ${clock(m.hours)}.`}</span></li>`));
  $('#summary').innerHTML = `<h3 style="margin-top:14px">What happened</h3><ul class="log">${run.story.events.map(e => `<li>${e.text}</li>`).join('')}</ul>
    <h3>Convoy</h3><ul class="convoy">${rows.join('')}</ul>${others.length ? '' : '<p class="note">On your own today. Beat your shelf, or chase the stamps you missed.</p>'}`;
  const stuck = run.story.stranded && !run.helped;
  $('#actions').innerHTML = `${stuck ? '<button class="go" id="mech">Flag down a mechanic (+6 hours)</button>' : ''}${stuck && pick.mates === 'demo' ? '<button class="blue grow" id="matetow">Get Priya to tow you</button>' : ''}<button class="grow" id="save">Save card</button><button class="grow" id="copy">Share result</button><button class="go" id="vote">See the other picks and vote</button><button class="grow" id="again">${store?.online && await store.user() ? 'Try another route' : 'Try again'}</button>`;
  $('#mech')?.addEventListener('click', () => rescue(SET.helper[0], find('Toyota', 'Hilux N50 Diesel Pickup'), SET.helper[1], 6));
  $('#matetow')?.addEventListener('click', () => rescue('Priya', PRETEND[1].car, 'PRIYA', 3));
  $('#save').onclick = e => $('#card').toBlob(b => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `pistonwave-${EXP}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); e.target.textContent = 'Saved'; } catch { e.target.textContent = 'Press and hold the card'; } });
  $('#copy').onclick = e => {
    const text = shareText(), done = w => e.target.textContent = w;
    const copy = () => navigator.clipboard ? navigator.clipboard.writeText(text).then(() => done('Copied'), () => done('Could not copy')) : done('Could not copy');
    if (navigator.share) navigator.share({ text }).catch(x => { if (x.name !== 'AbortError') copy(); }); else copy();
  };
  $('#vote').onclick = () => { location.href = '/?tab=submissions'; };
  $('#again').onclick = () => { run = null; layout(); renderCollection(); show('brief'); };
  await store?.saveRun({ key: store.online ? EXP : `${EXP}|${run.car.id}|${run.route}|${run.kit}`, expedition: EXP, car_id: run.car.id, route: run.route, kit: run.kit, calls: run.calls, hours: +run.hours.toFixed(2), cond: run.story.cond, stranded: run.story.stranded, helped: run.helped || null, verdict: headline(), stamps: earned() });
  renderCollection();
}

// a tow: the helper drives up behind, hitches on and pulls you to the end
function rescue(name, car, tag, cost) {
  const old = mates.find(m => m.data.name === name); if (old) { model.remove(old); mates.splice(mates.indexOf(old), 1); }
  const help = model.spawn(car, nationColour(car), tag); Object.assign(help, { curve: me.curve, route: me.route, u: Math.max(0, me.u - .2) }); model.place(help);
  run.tow = { help, stage: 'coming', name, cost };
  show('drive'); $('#controls').hidden = true; caption(`${name} is on the way with a rope.`);
}
function towing(dt) {
  const t = run?.tow; if (!t || t.stage === 'done') return;
  const h = t.help, len = h.curve.getLength();
  if (t.stage === 'coming') {
    const u = Math.min(me.u - .04, h.u + dt * .08); model.place(h, (u - h.u) * len, h.u = u);
    if (u >= me.u - .041) { t.stage = 'hitch'; t.wait = 2; model.fx.recover(me); caption('The rope is on, so gently does it.'); }
  } else if (t.stage === 'hitch') { if ((t.wait -= dt) <= 0) { t.stage = 'pull'; h.u = me.u + .045; model.place(h); } }
  else {
    const u = Math.min(1, h.u + dt * .06), m = (u - h.u) * len; h.u = u; model.place(h, m); me.u = Math.min(.955, h.u - .045); model.place(me, m);
    model.tie(me.holder.position, h.holder.position);
    if (u >= 1) { if (t.name === SET.helper[0]) store.rescue(EXP, null, t.name); t.stage = 'done'; run.helped = t.name; run.hours = run.story.hours + t.cost; model.rope.visible = false; meter(run.story.cond); run.after = 6; model.celebrate(me); caption(`You made it to ${DAY.goal}, and it counts.`); }
    return;
  }
  if (t.stage !== 'coming') model.tie(me.holder.position, h.holder.position);
}

$('#view').addEventListener('click', () => { if (run?.done && run.after > 0 && run.after < 4.5) run.after = .01; });   // tap to move on
$('#fast').onclick = e => { speed = speed === 1 ? 2.2 : 1; e.target.setAttribute('aria-pressed', speed !== 1); };
$('#skip').onclick = () => {                 // jumps to the next thing that needs you
  if (!run || run.done || run.asking) return;
  model.fx.recover(me); run.hold = 0; run.ev = null;
  const which = run.story.ask;
  for (const m of mates) if (m.data.stranded && !m.checked && (!which || AT[m.data.route][m.data.stranded] < askAt(which))) { m.checked = true; if (run.kit === 'rope' && !(run.story.stranded && run.story.reached <= AT[run.route][m.data.stranded])) { run.rescued.push(m.data.name); if (m.data.id) store.rescue(EXP, m.data.id); m.data = { ...m.data, stranded: null }; m.u = .9; model.place(m); } }
  if (which) { run.i = run.story.events.filter(e => e.at < askAt(which)).length; me.u = askAt(which); model.place(me); meter(run.story.cond); return ask(which); }
  const last = run.story.events.at(-1);
  run.i = run.story.events.length; meter(run.story.cond);
  if (run.story.stranded) { me.u = last.at; model.place(me); model.fx.breakdown(me, last.fx, last); run.hold = 3; caption(last.text + ' It will not go any further.'); }
  else { me.u = 1; model.place(me); finish(); }
};

// ---------- shelf of past runs, and accounts ----------
async function renderCollection() {
  const runs = await store.myRuns(), stamps = new Set(runs.flatMap(r => r.stamps || []));
  $('#collection').innerHTML = runs.length ? runs.slice(-12).reverse().map(r => { const c = byId(r.car_id); return c ? `<figure><img data-car="${c.id}" alt=""><b>${esc(c.model)}</b><br>${esc(r.verdict)}</figure>` : ''; }).join('') : '<p class="note">Finish a run and your car will appear here.</p>';
  $('#stamps').textContent = `Stamps: ${STAMPS.map(([id, label]) => `${stamps.has(id) ? '✔' : '○'} ${label}`).join('   ')}`;
}
async function renderAccount() {
  const user = await store.user(), friends = user ? await store.friends() : [];
  const el = $('#account');
  if (!store.online) { el.innerHTML = '<p class="note">In this preview everything is saved in this browser only. Accounts and mates are built, and switch on once the game is on your website with the database set up.</p>'; return; }
  if (store.open) {
    el.innerHTML = `<p>${user ? `You're playing as <b>${esc(user.name)}</b>.` : 'No sign-up. You get a nickname when you first set off.'}</p><button class="blue" id="invite">Invite a mate</button><p class="note">Mates: ${friends.length ? friends.map(esc).join(', ') : 'none yet. Send one your link.'}</p><p class="note" id="msg"></p><div id="codes"></div><p class="note"><a href="/?account=1">Delete my data</a></p>`;
    $('#invite').onclick = async () => {
      const me = await store.ensure(); if (!me?.invite) { $('#msg').textContent = 'Could not connect. Try again in a moment.'; return; }
      const url = `${location.origin}/expedition/?mate=${me.invite}`;
      try { if (navigator.share) await navigator.share({ text: 'Join my convoy on Pistonwave', url }); else { await navigator.clipboard.writeText(url); $('#msg').textContent = 'The link is copied, so send it to a mate.'; } }
      catch { $('#msg').textContent = url; }
    };
    codeBox(store.client, $('#codes'), () => location.reload());
    return;
  }
  el.innerHTML = user
    ? `<p>Signed in as <b>${esc(user.name)}</b>.</p><form class="row" id="addmate"><input class="grow" name="mate" placeholder="Mate's username" required><button>Add mate</button></form><p class="note">Mates: ${friends.length ? friends.map(esc).join(', ') : 'none yet. You both have to add each other.'}</p><p class="note" id="msg"></p><button id="out">Sign out</button><p class="note"><a href="/?account=1">Delete my account</a></p>`
    : `<form id="signin" class="row"><input class="grow" name="u" placeholder="Username" autocomplete="username" required><input class="grow" name="p" type="password" placeholder="Password" autocomplete="current-password" minlength="6" required><button class="blue">Sign in or join</button></form><p class="note" id="msg">Same username and password as Pistonwave. No email needed, so a forgotten password can't be reset.</p><p class="note">Joining means you are 13 or over and agree to the <a href="/terms">Terms</a>. <a href="/privacy">What we keep</a>.</p>`;
  $('#signin')?.addEventListener('submit', async e => { e.preventDefault(); const f = new FormData(e.target), err = await store.signIn(f.get('u'), f.get('p')); if (err) $('#msg').textContent = err; else { await renderAccount(); layout(); } });
  $('#addmate')?.addEventListener('submit', async e => { e.preventDefault(); const err = await store.addFriend(new FormData(e.target).get('mate')); if (err) $('#msg').textContent = err; else { await renderAccount(); $('#msg').textContent = 'They are on your list.'; layout(); } });
  $('#out')?.addEventListener('click', async () => { await store.signOut(); renderAccount(); layout(); });
}

// ---------- the loop ----------
const PLACE = u => { const at = AT[run.route], p = SET.places; return u < .15 ? p.town : u < at.ford - .07 ? p[run.route] : u < at.ford + .06 ? p.ford : u < at.dusk - .03 ? p.climb : p.final; };
function frame(dt) {
  time += dt;
  for (let i = 0; i < Math.ceil(speed); i++) { const d = dt * speed / Math.ceil(speed); step(d); towing(d); }
  if (run && me) {
    $('#place').textContent = PLACE(me.u); const bar = $('#track i'); if (bar) bar.style.width = me.u * 100 + '%';
    if (run.after > 0 && (run.after -= dt) <= 0) { seal(); }
  }
  captions(dt);
  engineFrame(dt);
  weather();
  // keep the car in the part of the screen the panels don't cover
  const phone = innerWidth <= 700;
  let sx = 0, sy = 0;
  if (screen === 'brief' || screen === 'garage') { if (phone) sy = .3; else sx = screen === 'brief' ? -.17 : -.3; }
  else if (screen === 'loadout' || screen === 'result') { if (phone) sy = .3; else sx = -.17; }
  else if (run?.asking) sy = .24;
  model.offset(sx, sy);
  const focus = me && run && screen === 'drive' ? me : null;
  const close = !!(focus && !run.tow && (run.ev && run.hold > 0 || run.done));
  model.frame(dt, time, focus, close);
}
// write today's brief onto the page
const BEAT = DAY.steps.map(([b, t]) => `<li><div><b>${b}</b> ${t}</div></li>`).join('');
$('#brief .head small').textContent = `NO. ${DAY.number} · ${DAY.date.toUpperCase()} · ${SET.name.toUpperCase()}`;
$('#brief h1').textContent = DAY.title; $('#brief h1').style.setProperty('--len', Math.max(24, DAY.title.length)); $('#intro').textContent = DAY.intro; $('#beats').innerHTML = BEAT;
$('#rules').innerHTML = DAY.rules.map(r => `<span>${r}</span>`).join('');
for (const k of ['ridge', 'lake']) $(`[data-group=route] [data-v=${k}]`).innerHTML = `${SET.routes[k][0]}<span>${SET.routes[k][1]}</span>`;
$('#result .head small').textContent = `NO. ${DAY.number} · ${SET.name.toUpperCase()}`;
$('#place').textContent = SET.places.town; $('#view').setAttribute('aria-label', `Miniature model of the route: ${DAY.title}`);
if (window.__manual) window.__mock = { frame, pick, CARS, fits, sim: (id, route, kit, calls) => simulate(byId(id), route, kit, calls), state: () => run && { u: me.u, done: run.done, v: run.story.verdict, asking: run.asking, screen, calls: run.calls } , screen: () => screen };
let last = performance.now();
// the next frame is booked before this one runs, so a single bad frame can never freeze the game
let complained = false;
if (!window.__manual) (function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000 || 0)); last = now;
  try { frame(dt); } catch (e) { if (!complained) { complained = true; console.error(e); } }
})(last);

hydrate(byId);
// arriving with today's pick from the front page: straight to route and boot
const chosen = byId(+new URLSearchParams(location.search).get('car'));
if (chosen && fits(chosen)) { pick.car = chosen; show('loadout'); $('#loadout .head small').textContent = full(chosen).toUpperCase(); }
$('#start').textContent = chosen ? 'Drive my pick' : 'Choose your car first';
openStore().then(async s => {
  store = s;
  const token = new URLSearchParams(location.search).get('mate');
  if (token && store.open) {
    history.replaceState(null, '', location.pathname);
    if (confirm('Add the person who sent you this link as a mate? You will be able to see each other\'s runs.')) {
      const name = await store.accept(token);
      alert(name ? `You and ${name} are now mates.` : 'That invite link did not work.');
    }
  }
  await renderCollection(); await renderAccount(); await layout();
});
