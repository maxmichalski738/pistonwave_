// PISTONWAVE 3D race. Loaded when someone presses a race button. Today's brief picks the course (see world.js),
// and the other cars are ghosts: other players' picks, topped up with computer picks until enough are in.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { makeCar, nationColour } from './cars3d.js';
import { choreograph } from './drive.js';
import { createSound, engineFor } from './sound.js';
import { makeCourse, legsFor, sideways, N } from './world.js';

const G = 9.81;
const GHOSTS = [0x14e0ff, 0xff2bd6, 0x8dff3a, 0xff8a00];
const hex = n => '#' + n.toString(16).padStart(6, '0');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const flat = v => new THREE.Vector3(v.x, 0, v.z).normalize();

// ---------- the result: worked out from the car's own figures ----------
export function simulate(car, course) {
  const { curvature, ds: DS, length } = course;
  const bodyGrip = { supercar: .2, coupe: .08, roadster: .08, hatch: .02, saloon: 0, estate: -.03, '4x4': -.22 }[car.body] ?? 0;
  const age = car.year < 1975 ? -.2 : car.year < 1990 ? -.12 : car.year < 2005 ? -.05 : 0;
  const mu = Math.max(.6, .98 + bodyGrip + age + (car.drivetrain === 'AWD' ? .06 : 0) - (car.weight - 1400) / 9000) * course.grip;
  const mass = car.weight + 80;
  const power = car.hp * 745.7 * .85;
  const vTop = Math.min(125, Math.cbrt(power / (.5 * 1.2 * .68)));
  const launch = Math.min((26.8 / car.zeroToSixty) * 1.25, mu * G * 1.05);
  const v = curvature.map(k => Math.min(vTop, Math.sqrt(mu * G / Math.max(k, 1e-4))));
  v[0] = 0;
  for (let i = 1; i < N; i++) {
    const u = Math.max(v[i - 1], 3);
    const acc = Math.min(launch, power / (mass * u)) - (.5 * 1.2 * .68 * u * u) / mass;
    v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * acc * DS));
  }
  for (let i = N - 2; i > 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * mu * G * .9 * DS));
  const t = [0];
  for (let i = 1; i <= N; i++) {
    const a = v[i - 1], b = i === N ? v[N - 1] : v[i];
    t.push(t[i - 1] + DS / Math.max((a + b) / 2, 1.5));
  }
  return { time: t[N], t, v, ds: DS, length };
}
function at(run, time) {               // distance and speed at a moment
  if (time <= 0) return { d: 0, v: 0 };
  if (time >= run.time) {
    const vf = run.v[N - 1], x = Math.min(time - run.time, 8);
    return { d: run.length + vf * (x - x * x / 16), v: vf * (1 - x / 8) };
  }
  let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; run.t[m] <= time ? lo = m : hi = m; }
  const f = (time - run.t[lo]) / (run.t[hi] - run.t[lo]);
  return { d: (lo + f) * run.ds, v: run.v[lo % N] + f * (run.v[hi % N] - run.v[lo % N]) };
}

// ---------- name tags over the cars ----------
function nameTag(text, colour) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const x = c.getContext('2d');
  x.font = 'bold 34px Rajdhani, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 7; x.strokeStyle = 'rgba(7,0,15,.85)'; x.strokeText(text, 128, 32, 248); x.fillStyle = colour; x.fillText(text, 128, 32, 248);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true, toneMapped: false, fog: false }));
}

// ---------- the race screen ----------
const CSS = `
.pwr{position:fixed;inset:0;z-index:2000;background:#07000f;font-family:Rajdhani,system-ui,sans-serif;color:#f4f4ff;touch-action:none}
.pwr canvas{display:block;width:100%;height:100%}
.pwr button{font:700 18px Rajdhani,system-ui,sans-serif;letter-spacing:1px;min-height:48px;padding:0 16px;cursor:pointer;background:rgba(7,0,15,.7);color:#fff;border:1px solid rgba(255,255,255,.55)}
.pwr-top{position:absolute;left:12px;right:12px;top:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.pwr-board{background:rgba(7,0,15,.62);padding:8px 12px;font-weight:700;font-size:15px;line-height:1.6;min-width:150px;max-width:56vw}
.pwr-board div{display:flex;gap:8px;white-space:nowrap;overflow:hidden}
.pwr-board i{width:10px;height:10px;margin-top:7px;flex:none}
.pwr-btns{display:flex;flex-direction:column;gap:8px;align-items:flex-end}
.pwr-speed{position:absolute;left:16px;bottom:18px;font-family:'Press Start 2P',ui-monospace,monospace;font-weight:700;font-size:28px;text-shadow:0 2px 8px #000}
.pwr-speed small{font-size:11px;margin-left:8px}
.pwr-bar{position:absolute;left:0;right:0;bottom:0;height:5px;background:rgba(0,0,0,.5)}.pwr-bar b{display:block;height:100%;background:#ffe600}
.pwr-mid small{display:block;font-size:14px;line-height:1.7;padding:0 16px;color:#ffe600}
.pwr-mid{position:absolute;left:0;right:0;top:30%;text-align:center;font-family:'Press Start 2P',ui-monospace,monospace;font-weight:700;font-size:52px;text-shadow:0 3px 18px #000;pointer-events:none}
.pwr-end{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;background:rgba(12,2,30,.94);border:2px solid #ff2bd6;padding:20px;display:none;box-sizing:border-box}
.pwr-end h2{font-family:'Press Start 2P',ui-monospace,monospace;font-size:18px;color:#ffe600;margin:0 0 16px;line-height:1.5}
.pwr-row{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid #3a1a66;font-size:16px}
.pwr-row span:nth-child(3){flex:1}
.pwr-row small{display:block;color:#b9a8e0}
.pwr-end .pwr-btns{flex-wrap:wrap;flex-direction:row;justify-content:flex-start;margin-top:16px}
.pwr-end [data-a=next]{flex:1 0 100%;min-height:64px;font-size:26px;color:#0b0416!important;animation:pwr-glow 1.5s ease-in-out infinite}
@keyframes pwr-glow{50%{box-shadow:0 0 24px 6px rgba(255,43,214,.65)}}
@media (prefers-reduced-motion:reduce){.pwr-end [data-a=next]{animation:none}}
.pwr-note{font-size:13px;color:#b9a8e0;margin-top:12px}`;

export function open({ mine, rivals, next, theme }) {
  const entries = [{ car: mine, who: 'YOU' }, ...rivals.slice(0, 4)];
  const legs = legsFor(theme);
  if (!document.getElementById('pwr-css')) {
    const st = document.createElement('style'); st.id = 'pwr-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  const el = document.createElement('div');
  el.className = 'pwr';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Race');
  el.innerHTML = `<div class="pwr-top"><div class="pwr-board"></div><div class="pwr-btns">
      <button data-a="close">EXIT</button><button data-a="sound"></button><button data-a="cam">CAMERA</button><button data-a="skip">SKIP</button></div></div>
    <div class="pwr-mid">LOADING</div><div class="pwr-speed"><span>0</span><small>MPH</small></div><div class="pwr-bar"><b></b></div>
    <div class="pwr-end"></div>`;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); }
  catch { alert('This browser cannot show 3D graphics, so the race cannot run here.'); return; }
  document.body.appendChild(el);
  const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.prepend(renderer.domElement);

  let raf = 0, closed = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, .4, 6000);
  const $ = s => el.querySelector(s);
  function close() {
    closed = true;
    sound?.stop();
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize); removeEventListener('keydown', key);
    scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); });
    renderer.dispose(); el.remove(); document.body.style.overflow = overflow;
  }
  const key = e => { if (e.key === 'Escape') close(); };
  function resize() {
    renderer.setSize(el.clientWidth, el.clientHeight, false);
    camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix();
  }
  let clock = -4, last = 0, manual = -1, finished = false, first = true, shot = -1, shotStart = 0;
  let runners, order, slowest, world, sound = null, path, course, leg = 0, built = [], between = -1;
  const soundLabel = () => { const b = $('[data-a=sound]'); if (b) b.textContent = sound?.muted ? 'SOUND: OFF' : 'SOUND: ON'; };
  el.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'close') close();
    if (a === 'next') { close(); next.go(); }
    if (!runners) return;
    if (a === 'sound' && sound) { sound.mute(!sound.muted); soundLabel(); }
    if (a === 'cam') { manual = (Math.max(manual, -1) + 1) % 4; first = true; }
    if (a === 'skip' && !finished) { if (between < 0) clock = slowest + 1.3; else between = 0; }
    if (a === 'again') { $('.pwr-end').style.display = 'none'; runners.forEach(r => { r.total = 0; }); loadLeg(0); }
  });
  addEventListener('resize', resize); addEventListener('keydown', key);

  const camPos = new THREE.Vector3(), look = new THREE.Vector3(), prev = new THREE.Vector3(), roadside = new THREE.Vector3();

  // where a car is on the road at any moment
  function spot(r, time) {
    const d = at(r.run, time).d, u = ((d / course.length) % 1 + 1) % 1;
    const p = course.path.getPointAt(u), t = course.path.getTangentAt(u);
    const off = path(r.i, time);
    p.addScaledVector(sideways(t), off);
    return { p, t, u, d, off };
  }
  function place(r, dt) {
    const s = at(r.run, clock), here = spot(r, clock);
    r.v = s.v;
    // point the car where it is actually going, not just along the road
    const ahead = spot(r, clock + .12), behind = spot(r, clock - .12);
    let dx = ahead.p.x - behind.p.x, dz = ahead.p.z - behind.p.z;
    if (dx * dx + dz * dz < .04) { dx = here.t.x; dz = here.t.z; }
    const yaw = Math.atan2(dx, dz);
    const a2 = spot(r, clock + .55), a1 = spot(r, clock + .3);
    const yawSoon = Math.atan2(a2.p.x - a1.p.x, a2.p.z - a1.p.z);
    const moving = r.v > 3;
    const turnRate = moving ? Math.atan2(Math.sin(yawSoon - yaw), Math.cos(yawSoon - yaw)) / .42 : 0;
    const accel = (at(r.run, clock + .15).v - r.v) / .15;
    const lateral = clamp(turnRate * r.v, -11, 11);
    const k = 1 - Math.exp(-dt * 7);
    r.steer += ((moving ? clamp(Math.atan(2.6 * turnRate / Math.max(r.v, 6)) * 2.4, -.45, .45) : 0) - r.steer) * k;
    // the tail steps out a little when a rear-drive car powers out of a bend
    const slide = r.car.drivetrain === 'RWD' && accel > .6 ? clamp(lateral * .007 * Math.min(1, r.car.hp / 300), -.06, .06) : 0;
    r.slip += (slide - r.slip) * (1 - Math.exp(-dt * 4));
    // body weight moving on the springs: leans out of bends, dips under braking
    const soft = r.car.body === '4x4' ? 1.7 : r.car.body === 'supercar' ? .55 : 1;
    r.rollV += ((clamp(-lateral * .0042 * soft, -.07, .07) - r.roll) * 60 - r.rollV * 10) * dt; r.roll += r.rollV * dt;
    r.pitchV += ((clamp(-accel * .0032 * soft, -.035, .035) - r.pitch) * 55 - r.pitchV * 9) * dt; r.pitch += r.pitchV * dt;

    r.pos = here.p; r.pos.y += .05; r.tan = here.t; r.u = here.u; r.off = here.off;
    const m = r.model;
    m.root.position.copy(r.pos);
    m.root.rotation.set(-Math.asin(clamp(here.t.y, -1, 1)), yaw + r.slip, 0, 'YXZ');
    m.chassis.rotation.z = r.roll; m.chassis.rotation.x = r.pitch;
    m.mats.tail.emissiveIntensity = accel < -1.5 && clock > 0 ? 2.6 : .35;   // brake lights
    const moved = here.d - r.d; r.d = here.d; r.accel = accel;
    for (const w of m.wheels) {
      w.spin.rotation.x += moved / w.r;
      if (w.front) w.pivot.rotation.y = clamp(r.steer - r.slip, -.5, .5);
    }
  }
  // camera shots: behind, low alongside, standing at the roadside, from a helicopter
  function director(me, dt) {
    const narrow = camera.aspect < 1;
    const fwd = flat(me.tan), side = sideways(me.tan), up = new THREE.Vector3(0, 1, 0);
    let which = manual;
    if (which < 0) which = [0, 0, 2, 1, 0, 3, 2, 0][Math.floor(Math.max(0, clock) / 6.5) % 8];
    if (clock < 0) which = 4;
    if (finished) which = 3;
    const changed = which !== shot || first;
    if (changed || (which === 2 && clock - shotStart > 6)) {
      shot = which; shotStart = clock;
      const u = (me.u + Math.max(30, me.v * 2.2) / course.length) % 1;
      roadside.copy(course.path.getPointAt(u)).addScaledVector(sideways(course.path.getTangentAt(u)), course.half + (course.layout === 'motorway' ? 3 : 2.4)).setY(course.path.getPointAt(u).y + (course.layout === 'carpark' ? 4.5 : 3));
    }
    const want = new THREE.Vector3(), aim = me.pos.clone().addScaledVector(up, .8);
    let fov = 55;
    if (which === 0) { want.copy(me.pos).addScaledVector(fwd, narrow ? -11 : -7.6).addScaledVector(up, narrow ? 3.7 : 2.3); aim.addScaledVector(fwd, 6); fov = 56 + Math.min(15, me.v * .2); }
    if (which === 1) { want.copy(me.pos).addScaledVector(side, me.off > 0 ? 4.6 : -4.6).addScaledVector(fwd, narrow ? 7.5 : 5).addScaledVector(up, .75); fov = 50; }
    if (which === 2) { want.copy(roadside); fov = clamp(1100 / roadside.distanceTo(me.pos), narrow ? 34 : 20, narrow ? 62 : 46); }
    if (which === 3) { want.copy(me.pos).addScaledVector(fwd, -22).addScaledVector(side, 16).addScaledVector(up, 24); fov = 48; }
    if (which === 4) {
      const a = (clock + 4) * .55 + .5 + Math.atan2(fwd.x, fwd.z);
      want.copy(me.pos).add(new THREE.Vector3(Math.sin(a) * 10.5, 3.6, Math.cos(a) * 10.5)); fov = narrow ? 58 : 44;
    }
    // follow cameras ride along with the car, then ease; fixed ones stay put
    if (changed || which === 2 || which === 4) { camPos.copy(want); look.copy(aim); }
    else {
      const k = 1 - Math.exp(-dt * 5), step = me.pos.clone().sub(prev);
      camPos.add(step).lerp(want, k); look.add(step).lerp(aim, k);
    }
    first = false; prev.copy(me.pos);
    camPos.y = Math.max(camPos.y, course.floor(camPos) + .5);
    camera.position.copy(camPos);
    if (which === 0 && me.v > 20) camera.position.y += Math.sin(clock * 37) * .006 * (me.v / 60);
    camera.lookAt(look);
    camera.fov = fov; camera.updateProjectionMatrix();
  }

  // builds one leg of the day's race and puts everyone on its grid
  function loadLeg(n) {
    leg = n; between = -1; finished = false; clock = -4; first = true; shot = -1;
    for (const o of built) {
      scene.remove(o);
      o.traverse(x => { x.geometry?.dispose(); [].concat(x.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); });
    }
    built = []; world?.env.dispose();
    const before = new Set(scene.children);
    course = makeCourse(legs[n]);
    world = course.build(scene, renderer);
    built = scene.children.filter(o => !before.has(o));
    runners.forEach(r => Object.assign(r, { run: simulate(r.car, course), d: 0, v: 0, accel: 0, steer: 0, slip: 0, roll: 0, rollV: 0, pitch: 0, pitchV: 0 }));
    order = [...runners].sort((a, b) => a.run.time - b.run.time);
    slowest = order[order.length - 1].run.time;
    // traffic always moves well below the slowest competitor's pace, so nobody gets run over from behind
    if (course.traffic.length) course.trafficSpeed = Math.min(course.trafficSpeed, .55 * Math.min(...runners.map(r => Math.max(...r.run.v))));
    path = choreograph({
      count: runners.length, duration: slowest + 14, lanes: course.lanes, limit: course.limit, line: course.line,
      traffic: course.traffic, trafficSpeed: course.trafficSpeed, length: course.length,
      distance: (i, t) => at(runners[i].run, t).d
    });
    sound?.reset();
  }
  const total = r => r.total + r.run.time;
  function frame(dt) {
    if (between >= 0) {                       // the pause between the two rounds
      between -= dt;
      if (between < 0) loadLeg(leg + 1);
      renderer.render(scene, camera);
      return;
    }
    clock += dt;
    runners.forEach(r => place(r, dt));
    const me = runners[0];
    director(me, dt);
    if (sound) {
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      sound.update(dt, clock, runners.map(r => {
        const to = r.pos.clone().sub(camera.position), distance = to.length();
        return { speed: r.v, accel: r.accel, distance, side: to.dot(right) / Math.max(distance, 1) };
      }), finished);
    }
    world.sun.position.copy(me.pos).addScaledVector(course.sunDir, 90); world.sun.target.position.copy(me.pos);
    world.sky.position.copy(camera.position);
    world.update(dt, clock, me.pos);
    // name tags stay readable at any distance, and hide when the camera is right on top of them
    runners.forEach(r => {
      const far = camera.position.distanceTo(r.pos), k = clamp(far * .042, .35, 4.2);
      r.tag.position.copy(r.pos).y += 1.9 + k * .25; r.tag.scale.set(k * 2.4, k * .6, 1); r.tag.visible = far > 7 && !finished;
    });

    const standing = [...runners].sort((a, b) => (clock >= a.run.time && clock >= b.run.time) ? total(a) - total(b) : (b.d / b.run.length - a.d / a.run.length) || (a.total - b.total));
    const head = `<div style="color:#ffe600">${course.label}${legs.length > 1 ? ' · ROUND ' + (leg + 1) + '/' + legs.length : ''}</div>`;
    const html = head + standing.map((r, i) => `<div><i style="background:${r.css}"></i>${i + 1}. <span></span></div>`).join('');
    const board = $('.pwr-board');
    if (board.dataset.now !== html) {
      board.dataset.now = html; board.innerHTML = html;
      board.querySelectorAll('span').forEach((el2, i) => { el2.textContent = standing[i].who; });
    }
    $('.pwr-mid').textContent = clock < -3 ? '' : clock < 0 ? Math.ceil(-clock) : clock < .8 ? 'GO!' : '';
    $('.pwr-speed span').textContent = Math.round(me.v * 2.237);
    $('.pwr-bar b').style.width = Math.min(100, me.d / course.length * 100) + '%';
    renderer.render(scene, camera);
    if (!finished && clock > slowest + 1.2) end();
  }
  function end() {
    const placing = [...runners].sort((a, b) => total(a) - total(b)), place = placing.indexOf(runners[0]) + 1;
    const nth = ['', '1ST', '2ND', '3RD', '4TH', '5TH'];
    if (leg + 1 < legs.length) {
      runners.forEach(r => { r.total += r.run.time; });
      between = 2.6;
      const mid = $('.pwr-mid');
      mid.innerHTML = `<small>ROUND ${leg + 1} DONE<br>YOU ARE ${nth[place]}<br>NEXT: ${makeCourse(legs[leg + 1]).label}</small>`;
      return;
    }
    finished = true;
    const winner = total(placing[0]);
    const panel = $('.pwr-end');
    panel.style.display = 'block';
    panel.innerHTML = `<h2>${place === 1 ? 'YOU WIN' : 'YOU FINISHED ' + nth[place]}</h2>` +
      placing.map((r, i) => `<div class="pwr-row"><span>${i + 1}</span><span style="width:12px;height:12px;background:${r.css}"></span>
        <span><b></b><small></small></span><span>${i ? '+' + (total(r) - winner).toFixed(2) : total(r).toFixed(2) + 's'}</span></div>`).join('') +
      `<div class="pwr-note">${legs.length > 1 ? 'Both rounds added together. ' : ''}Worked out from power, weight, grip and 0-60. It is a game, not a lap time you could quote.</div>
       <div class="pwr-btns">${next ? '<button data-a="next" style="background:#ff2bd6;border-color:#ff2bd6"></button>' : ''}<button data-a="again">WATCH AGAIN</button><button data-a="close">DONE</button></div>`;
    if (next) panel.querySelector('[data-a=next]').textContent = next.label;
    panel.querySelectorAll('.pwr-row').forEach((row, i) => {
      row.querySelector('b').textContent = `${placing[i].car.year} ${placing[i].car.make} ${placing[i].car.model}`;
      row.querySelector('small').textContent = `${placing[i].who} · ${engineFor(placing[i].car).label}`;
    });
  }
  function loop(now) {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
    frame(dt);
    raf = requestAnimationFrame(loop);
  }
  resize();
  // let "LOADING" appear before the landscape is built
  setTimeout(() => {
    if (closed) return;
    runners = entries.map((e, i) => {
      const paint = i ? GHOSTS[i - 1] : nationColour(e.car);
      const model = makeCar(e.car, paint);
      if (i) model.root.traverse(o => {           // ghosts are see-through and cars drive straight through them
        if (!o.isMesh) return;
        o.castShadow = false;
        [].concat(o.material).forEach(m => { m.transparent = true; m.opacity = .55; });
      });
      scene.add(model.root);
      const tag = nameTag(i ? e.who : '▼ YOU', i ? hex(paint) : '#ffe600');
      scene.add(tag);
      return { ...e, i, model, tag, css: i ? hex(paint) : '#ffe600', total: 0 };
    });
    loadLeg(0);
    try { sound = createSound(runners.map(r => r.car), runners.map(r => Math.max(...r.run.v) * 1.1)); } catch (e) { console.warn('sound', e); }
    soundLabel();
    window.__pwrDebug = () => ({ leg, legs, clock, slowest, course: course.name, length: course.length, traffic: course.traffic.map(c => ({ d: c.d + course.trafficSpeed * Math.max(0, clock), off: c.off, kind: c.kind })), cars: runners.map(r => ({ d: r.d, off: r.off, v: r.v })), sound: sound?.debug() });
    if (!window.__pwrManual) raf = requestAnimationFrame(loop);
    // lets an automated test jump to any moment
    window.__pwrSeek = (t, cam = -1) => { cancelAnimationFrame(raf); manual = cam; first = true; clock = t - .4; for (let i = 0; i < 8; i++) frame(.05); };
    window.__pwrStep = dt => frame(dt);
    window.__pwrLeg = n => { runners.forEach(r => { r.total = 0; }); loadLeg(n); };
  }, 60);
}
