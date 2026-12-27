// Engine noise for the race. Real recordings (and simulated loops for V12, straight six and flat six),
// pitched to each car's revs and gears. See sounds/CREDITS.md.
const BASE = new URL('./sounds/', import.meta.url).href;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// loops as [file, the revs it was recorded at]
const BANKS = {
  v8flat:  { on: [['v8f_idle', 1087], ['v8f_rev', 1657], ['v8f_hi', 4342]], red: 8400 },
  muscle:  { on: [['v8x57_idle', 805], ['v8x57_rev', 1444], ['v8xbb_rev', 2265], ['v8xsc_hi', 6478]], red: 6200 },
  v10:     { on: [['v10a_idle', 1602], ['v10a_rev', 3735]], red: 8200 },
  v12:     { on: [['v12-es-idle', 1406], ['v12-es-on-2500', 2500], ['v12-es-on-4900', 4900], ['v12-es-on-8000', 8000]], red: 8400 },
  flat6:   { on: [['gt3-es-idle', 923], ['gt3-es-on-2900', 2900], ['gt3-es-on-5300', 5300], ['gt3-es-on-7800', 7800]], red: 8000 },
  i6:      { on: [['i6-es-idle', 1023], ['i6-es-on-2500', 2500], ['i6-es-on-4200', 4200], ['i6-es-on-6050', 6050]], red: 7000 },
  v6:      { on: [['190e_off_idle', 1000], ['f1_v6_a', 3768], ['f1_v6_b', 5715], ['f1_v6_c', 7037]], red: 7200 },
  i4:      { on: [['190e_off_idle', 1000], ['190e_on_mid', 2560], ['190e_on_high', 6210]], off: [['190e_off_idle', 1000], ['190e_off_mid', 2430], ['190e_off_high', 6300]], red: 7000 },
  boxer:   { on: [['f4t_idle', 722], ['f4_rev', 5472]], red: 7200 },
  diesel:  { on: [['d8_idle', 602], ['d8_rev', 1727]], red: 4300 },
  electric:{ on: [], red: 12000 }
};

export function engineFor(car) {
  const e = car.engine || '', name = `${car.make} ${car.model}`;
  const size = parseFloat(e) || 2;
  let kind = 'i4', tune = 1, label = 'four cylinder';
  if (/electric|^EV\b|\bEV\b|motor|kWh/i.test(e) && !/hybrid/i.test(e)) { kind = 'electric'; label = 'electric motor'; }
  else if (/TDI|TDCi|TDV|CDI|CRD|dCi|D-4D|DTEC|Td5|BiTDI|diesel|HDi|D240/i.test(`${e} ${name}`)) { kind = 'diesel'; label = 'diesel'; }
  else if (/V16|W16|W12|V12/i.test(e)) { kind = 'v12'; label = 'twelve cylinder'; if (/^W/i.test(e.split(' ').pop())) tune = .85; }
  else if (/V10/i.test(e)) { kind = 'v10'; label = 'V10'; }
  else if (/V8/i.test(e)) { const flat = /Ferrari|McLaren|Lotus|Radical|Ariel/.test(car.make) || /GT350|GT3 ?RS/.test(name); kind = flat ? 'v8flat' : 'muscle'; label = flat ? 'flat-plane V8' : 'V8'; }
  else if (/(F6|H6|B6|Flat.?6|Flat.?12)/i.test(e)) { kind = 'flat6'; label = 'flat six'; }
  else if (/(F4|H4|B4|Flat|V4|boxer)/i.test(e)) { kind = 'boxer'; label = 'boxer'; }
  else if (/I6|VR6|Straight.?6/i.test(e)) { kind = 'i6'; label = 'straight six'; }
  else if (/V6/i.test(e)) { kind = 'v6'; label = 'V6'; }
  else if (/I5/i.test(e)) { kind = 'i6'; tune = .84; label = 'five cylinder'; }
  else if (/I3/i.test(e)) { tune = .8; label = 'three cylinder'; }
  else if (/wankel|rotary|rotor/i.test(e)) { tune = 1.45; label = 'rotary'; }
  else if (/twin/i.test(e) && !/turbo/i.test(e)) { tune = .7; label = 'twin'; }
  // bigger engines sound a touch deeper
  const typical = { v8flat: 4, muscle: 5.7, v10: 5.2, v12: 6, flat6: 3.6, i6: 3, v6: 3, i4: 2, boxer: 2.2, diesel: 2.5, electric: 2 }[kind];
  tune *= clamp(Math.pow(typical / size, .1), .9, 1.12);
  const turbo = /turbo/i.test(e), supercharged = /supercharg|kompressor/i.test(`${e} ${name}`);
  let red = BANKS[kind].red;
  if (car.year < 1975 && red > 6800) red -= 900;
  return { kind, tune, turbo, supercharged, red, label: label + (turbo ? ', turbo' : supercharged ? ', supercharged' : '') };
}

export function createSound(cars, topSpeeds) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = window.__pwAudio && window.__pwAudio.state !== 'closed' ? window.__pwAudio : (window.__pwAudio = new Ctx());
  ctx.resume().catch(() => {});
  let muted = false; try { muted = localStorage.getItem('pw_mute') === '1'; } catch {}
  const master = ctx.createGain(); master.gain.value = muted ? 0 : .8;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12; limiter.ratio.value = 8;
  master.connect(limiter).connect(ctx.destination);

  const buffers = new Map(), sources = [];
  let stopped = false;
  const load = name => {
    if (!buffers.has(name)) buffers.set(name, fetch(BASE + name + '.mp3').then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
      .then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))));
    return buffers.get(name);
  };
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });

  function looped(buffer, out) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), d = buffer.getChannelData(0);
    let a = 0, b = d.length - 1;                    // skip any silence MP3 adds at either end
    while (a < b && Math.abs(d[a]) < .002) a++;
    while (b > a && Math.abs(d[b]) < .002) b--;
    s.buffer = buffer; s.loop = true; s.loopStart = a / buffer.sampleRate; s.loopEnd = b / buffer.sampleRate;
    g.gain.value = 0; s.connect(g).connect(out); s.start(0, s.loopStart);
    sources.push(s);
    return { s, g };
  }
  const osc = (type, out) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; g.gain.value = 0; o.connect(g).connect(out); o.start(); sources.push(o); return { o, g }; };
  const shot = (buffer, out, level, rate = 1) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.playbackRate.value = rate; g.gain.value = level; s.connect(g).connect(out); s.start(); };

  const voices = cars.map((car, i) => {
    const engine = engineFor(car), bank = BANKS[engine.kind];
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 9000;
    const out = ctx.createGain(); out.gain.value = 0;
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    tone.connect(out).connect(pan).connect(master);
    const n = car.year < 1975 ? 4 : car.year < 1998 ? 5 : car.hp > 400 && car.year > 2008 ? 7 : 6;
    const v = { engine, tone, out, pan, on: [], off: [], rpm: 900, gear: 0, gears: Array.from({ length: n }, (_, g) => topSpeeds[i] * Math.pow((g + 1) / n, .78)), cut: 0, thr: 0, dist: 20, i };
    for (const side of ['on', 'off']) (bank[side] || []).forEach(([file, rpm], k) => {
      load(file).then(b => { if (!stopped) v[side][k] = { ...looped(b, tone), rpm }; }).catch(e => console.warn('sound', e.message));
    });
    if (engine.kind === 'electric') { v.whine = [osc('sine', tone), osc('triangle', tone), osc('sine', tone)]; }
    if (engine.turbo && engine.kind !== 'diesel') v.turbo = osc('sine', out);
    if (engine.supercharged) v.blower = osc('sawtooth', tone);
    return v;
  });
  let pops = [];
  Promise.all(['bf1', 'bf3'].map(load)).then(b => { pops = b; }).catch(() => {});

  const set = (p, x, t = .04) => p.setTargetAtTime(x, ctx.currentTime, t);
  // blend the two loops recorded nearest to the current revs
  function blend(list, rpm, level, tune) {
    const have = list.filter(Boolean);
    if (!have.length) return;
    let hi = have.findIndex(l => l.rpm >= rpm); if (hi < 0) hi = have.length - 1;
    const lo = Math.max(0, hi - 1);
    const f = hi === lo ? 1 : clamp(Math.log(rpm / have[lo].rpm) / Math.log(have[hi].rpm / have[lo].rpm), 0, 1);
    have.forEach((l, k) => {
      set(l.g.gain, level * (k === hi ? Math.sin(f * Math.PI / 2) : k === lo ? Math.cos(f * Math.PI / 2) : 0));
      set(l.s.playbackRate, clamp(rpm / l.rpm * tune, .3, 3.2), .03);
    });
  }

  return {
    get muted() { return muted; },
    mute(on) { muted = on; try { localStorage.setItem('pw_mute', on ? '1' : '0'); } catch {} set(master.gain, on ? 0 : .8); if (!on) ctx.resume(); },
    // state: one entry per car: speed (m/s), accel (m/s2), distance from the camera (m), side (-1 left, 1 right)
    update(dt, clock, state, finished) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      voices.forEach((v, i) => {
        const c = state[i], red = v.engine.red, idle = v.engine.kind === 'diesel' ? 750 : 950;
        let target, thr;
        if (clock < 0) {                          // blipping the throttle on the grid
          const blip = Math.max(0, Math.sin(clock * (5.2 + i * .9) + i * 2)) ** 3;
          thr = blip > .25 ? 1 : .15; target = idle + blip * red * .45;
        } else {
          thr = c.accel > -1.2 ? clamp(.55 + c.accel / 4, .25, 1) : 0;
          if (v.gear < v.gears.length - 1 && c.speed > v.gears[v.gear] * .97) { v.gear++; v.cut = .14; if (v.engine.turbo) this.hiss(v); }
          while (v.gear > 0 && c.speed < v.gears[v.gear - 1] * .82) v.gear--;
          target = Math.max(idle, red * c.speed / v.gears[v.gear]);
          if (c.speed < 12 && c.accel > .5) target = Math.max(target, red * .55);   // clutch slipping off the line
        }
        target = Math.min(target, red);
        v.rpm += (target - v.rpm) * (1 - Math.exp(-dt * 14));
        v.cut = Math.max(0, v.cut - dt);
        if (v.thr > .5 && thr === 0 && v.rpm > red * .6 && pops.length && cars[i].hp > 220 && Math.random() < .7) shot(pops[(Math.random() * pops.length) | 0], v.out, .5, .9 + Math.random() * .3);
        v.thr = thr;
        const load = v.cut > 0 ? .2 : thr;
        // mine is always clear; rivals fade with distance
        const near = 1 / (1 + (c.distance / (i ? 13 : 24)) ** 2);
        const closing = clamp((v.dist - c.distance) / Math.max(dt, .001), -30, 30); v.dist = c.distance;
        const doppler = Math.abs(closing) >= 30 ? 1 : 1 + closing / 500;
        set(v.out.gain, (i ? .55 * near : .4 + .6 * near) * (finished ? .25 : 1), .08);
        if (v.pan.pan) set(v.pan.pan, clamp(c.side, -.8, .8), .08);
        set(v.tone.frequency, 1400 + load * 8000 + v.rpm * .25);
        const level = .45 + .55 * load, tune = v.engine.tune * doppler;
        if (v.engine.kind === 'i4' && v.off.filter(Boolean).length) { blend(v.on, v.rpm, level * load, tune); blend(v.off, v.rpm, level * (1 - load), tune); }
        else blend(v.on, v.rpm, level, tune);
        if (v.whine) [[1, .09], [2.02, .035], [5.6, .02]].forEach(([mult, g], k) => { set(v.whine[k].o.frequency, (90 + c.speed * 13) * mult * doppler); set(v.whine[k].g.gain, g * (.3 + load) * Math.min(1, c.speed / 6 + .15)); });
        if (v.turbo) { set(v.turbo.o.frequency, 1500 + v.rpm * .65, .25); set(v.turbo.g.gain, .022 * load * clamp(v.rpm / red - .35, 0, 1), .3); }
        if (v.blower) { set(v.blower.o.frequency, v.rpm * .2 * doppler); set(v.blower.g.gain, .03 * load * v.rpm / red); }
      });
    },
    hiss(v) {                                      // turbo letting go on a gear change
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      s.buffer = noise; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .8;
      g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .28);
      s.connect(f).connect(g).connect(v.out); s.start(t); s.stop(t + .3);
    },
    reset() { voices.forEach(v => { v.gear = 0; v.rpm = 900; }); },
    debug: () => ({ state: ctx.state, voices: voices.map(v => ({ kind: v.engine.kind, rpm: Math.round(v.rpm), gear: v.gear + 1, loaded: v.on.filter(Boolean).length, level: +v.out.gain.value.toFixed(3) })) }),
    stop() { stopped = true; master.disconnect(); limiter.disconnect(); sources.forEach(s => { try { s.stop(); } catch {} }); }
  };
}
