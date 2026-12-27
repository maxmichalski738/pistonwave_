// PISTONWAVE 3D race. Loaded only when someone presses a race button.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const G = 9.81;
const PAINT = [0xff2bd6, 0x00d9ff, 0xffd400, 0x35f08a];
const PAINT_CSS = ['#ff2bd6', '#00d9ff', '#ffd400', '#35f08a'];
const LANES = [-1.6, 1.6, -4.8, 4.8];

// ---------- track ----------
const track = new THREE.CatmullRomCurve3([
  [0, 0], [0, 190], [35, 265], [120, 285], [185, 235], [170, 160], [220, 105], [300, 100],
  [345, 30], [310, -55], [215, -60], [165, -20], [110, -55], [100, -135], [40, -170], [0, -110]
].map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
const LENGTH = track.getLength();
const N = 800, DS = LENGTH / N;
const curvature = [];
for (let i = 0; i < N; i++) {
  const a = track.getTangentAt(i / N), b = track.getTangentAt(((i + 4) % N) / N);
  curvature.push(a.angleTo(b) / (4 * DS));
}

// ---------- the result: worked out from the car's own figures ----------
export function simulate(car) {
  const bodyGrip = { supercar: .2, coupe: .08, roadster: .08, hatch: .02, saloon: 0, estate: -.03, '4x4': -.22 }[car.body] ?? 0;
  const age = car.year < 1975 ? -.2 : car.year < 1990 ? -.12 : car.year < 2005 ? -.05 : 0;
  const mu = Math.max(.6, .98 + bodyGrip + age + (car.drivetrain === 'AWD' ? .06 : 0) - (car.weight - 1400) / 9000);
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
  return { time: t[N], t, v };
}
function at(run, time) {               // distance and speed at a moment
  if (time <= 0) return { d: 0, v: 0, k: 0 };
  if (time >= run.time) {
    const vf = run.v[N - 1], x = time - run.time;
    return { d: LENGTH + vf * x * Math.max(0, 1 - x / 8), v: vf * Math.max(0, 1 - x / 4), k: 0 };
  }
  let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; run.t[m] <= time ? lo = m : hi = m; }
  const f = (time - run.t[lo]) / (run.t[hi] - run.t[lo]);
  return { d: (lo + f) * DS, v: run.v[lo % N] + f * (run.v[hi % N] - run.v[lo % N]), k: curvature[lo] };
}

// ---------- car models ----------
// side profiles, metres: x = front(+) to back(-), y = height
const SHAPES = {
  hatch:    { L: 4.0, body: [[2,.35],[2,.68],[1.35,.88],[-1.85,.98],[-2,.7],[-2,.35]], glass: [[1.15,.9],[.45,1.43],[-1.3,1.45],[-1.9,.98]], w: 1.78, r: .33 },
  coupe:    { L: 4.5, body: [[2.25,.34],[2.22,.62],[1.2,.83],[-1.55,.95],[-2.2,.86],[-2.25,.34]], glass: [[.8,.87],[0,1.3],[-.75,1.31],[-1.6,.95]], w: 1.84, r: .34 },
  saloon:   { L: 4.8, body: [[2.4,.36],[2.36,.68],[1.3,.9],[-1.6,1.0],[-2.35,.94],[-2.4,.36]], glass: [[1.0,.93],[.25,1.42],[-.9,1.43],[-1.65,1.0]], w: 1.86, r: .34 },
  estate:   { L: 4.8, body: [[2.4,.36],[2.36,.68],[1.3,.9],[-2.3,1.0],[-2.4,.36]], glass: [[1.0,.93],[.25,1.43],[-2.05,1.45],[-2.3,1.0]], w: 1.86, r: .34 },
  roadster: { L: 4.1, body: [[2.05,.33],[2.02,.6],[1.1,.8],[-1.4,.9],[-2,.8],[-2.05,.33]], glass: [[.55,.83],[.15,1.17],[0,1.17],[.2,.83]], w: 1.76, r: .33, open: true },
  supercar: { L: 4.6, body: [[2.3,.27],[2.25,.48],[.9,.73],[-1.6,.96],[-2.3,.9],[-2.3,.27]], glass: [[.95,.73],[.1,1.14],[-.65,1.13],[-1.55,.95]], w: 1.98, r: .35 },
  '4x4':    { L: 4.6, body: [[2.3,.55],[2.3,1.1],[1.25,1.18],[-2.3,1.22],[-2.3,.55]], glass: [[1.1,1.2],[.75,1.9],[-2.05,1.92],[-2.25,1.22]], w: 1.95, r: .43 }
};
function slab(points, width, mat, taper = 0, baseY = 0) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  const g = new THREE.ExtrudeGeometry(s, { depth: width - .16, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 3 });
  g.translate(0, 0, -(width - .16) / 2);
  if (taper) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1 - taper * Math.min(1, Math.max(0, (p.getY(i) - baseY) / .6))));
    g.computeVertexNormals();
  }
  g.rotateY(-Math.PI / 2);           // length now runs along +z
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
}
function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}
function makeCar(car, colour) {
  const s = SHAPES[car.body] || SHAPES.coupe;
  const root = new THREE.Group(), chassis = new THREE.Group(), wheels = [];
  const paint = new THREE.MeshStandardMaterial({ color: colour, metalness: .55, roughness: .28 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0b1030, metalness: .9, roughness: .08 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x111116, roughness: .8 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xc9ccd6, metalness: .9, roughness: .3 });
  chassis.add(slab(s.body, s.w, paint));
  if (s.open) {
    chassis.add(slab(s.glass, s.w * .84, glass));
    for (const x of [-.4, .4]) chassis.add(box(.36, .42, .14, dark, x, 1.02, -.55));
  } else {
    const baseY = Math.min(...s.glass.map(p => p[1]));
    chassis.add(slab(s.glass, s.w * .9, glass, .2, baseY));
    const top = [...s.glass].sort((a, b) => b[1] - a[1]).slice(0, 2);
    const front = Math.max(top[0][0], top[1][0]), rear = Math.min(top[0][0], top[1][0]), h = Math.max(top[0][1], top[1][1]);
    chassis.add(box(s.w * .9 * .8, .07, front - rear + .1, paint, 0, h + .07, (front + rear) / 2));
  }
  const lamp = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6 });
  const head = lamp(0xfff3c4), tail = lamp(0xff1230);
  const y = s.body[1][1] - .1, nose = s.L / 2 + .06;
  for (const x of [-1, 1]) {
    chassis.add(box(.34, .11, .06, head, x * s.w * .3, y, nose));
    chassis.add(box(.42, .1, .06, tail, x * s.w * .28, s.body[s.body.length - 2][1] - .12, -nose));
    chassis.add(box(.24, .11, .16, paint, x * (s.w / 2 + .09), s.body[2][1] + .1, s.body[2][0] - .2));
  }
  chassis.add(box(s.w - .1, .14, s.L * .96, dark, 0, s.body[0][1] - .03, 0));
  if (car.body === 'supercar') chassis.add(box(s.w * .92, .06, .34, dark, 0, 1.1, -2.1));
  root.add(chassis);
  const tyre = new THREE.CylinderGeometry(s.r, s.r, .3, 24).rotateZ(Math.PI / 2);
  const rim = new THREE.CylinderGeometry(s.r * .66, s.r * .66, .32, 18).rotateZ(Math.PI / 2);
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const w = new THREE.Group(), spin = new THREE.Group();
    spin.add(new THREE.Mesh(tyre, dark), new THREE.Mesh(rim, silver));
    for (let i = 0; i < 5; i++) {
      const spoke = box(.34, s.r * 1.2, .06, dark, 0, 0, 0);
      spoke.rotation.x = i * Math.PI / 5;
      spin.add(spoke);
    }
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .36, 10).rotateZ(Math.PI / 2), silver));
    w.add(spin);
    w.position.set(sx * (s.w / 2 - .08), s.r, sz * s.L * .31);
    w.castShadow = true;
    root.add(w);
    wheels.push({ pivot: w, spin, front: sz > 0, r: s.r });
  }
  return { root, chassis, wheels };
}

// ---------- scenery ----------
function ribbon(inner, outer, y, colourAt, segments = N) {
  const pos = [], col = [], c = new THREE.Color();
  for (let i = 0; i < segments; i++) {
    const quad = [];
    for (const u of [i / segments, ((i + 1) % segments) / segments]) {
      const p = track.getPointAt(u), t = track.getTangentAt(u), n = new THREE.Vector3(t.z, 0, -t.x);
      quad.push(p.clone().addScaledVector(n, inner), p.clone().addScaledVector(n, outer));
    }
    c.set(colourAt(i));
    for (const k of [0, 1, 2, 2, 1, 3]) { pos.push(quad[k].x, y, quad[k].z); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  return m;
}
function sky() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
  [[0, '#07001a'], [.3, '#1c0750'], [.43, '#6b1a7c'], [.49, '#ff4fa8'], [.5, '#ffb35c'], [.51, '#1a0636'], [1, '#07000f']]
    .forEach(([s, col]) => g.addColorStop(s, col));
  x.fillStyle = g; x.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }));
}
function sunDisc() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#fff200'); g.addColorStop(.5, '#ff8800'); g.addColorStop(1, '#ff2bd6');
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 126, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 6; i++) x.clearRect(0, 150 + i * 18, 256, 3 + i * 1.4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, transparent: true }));
  s.scale.set(360, 360, 1); s.position.set(250, 120, 1200);
  return s;
}
function buildWorld(scene) {
  scene.add(sky(), sunDisc());
  scene.fog = new THREE.Fog(0x3a0f5c, 160, 900);
  scene.add(new THREE.HemisphereLight(0xc9b8ff, 0x341050, 1.7));
  const key = new THREE.DirectionalLight(0xffc9a0, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 120 });
  scene.add(key, key.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: 0x14042b, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.06; ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(2400, 150, 0x9a1f88, 0x55115e);
  grid.position.y = -.03; scene.add(grid);

  scene.add(ribbon(-7.5, 7.5, .02, () => 0x2b2838));
  scene.add(ribbon(-8.6, -7.5, .04, i => (i % 6 < 3 ? 0xff2bd6 : 0xf4f4ff)));
  scene.add(ribbon(7.5, 8.6, .04, i => (i % 6 < 3 ? 0x00d9ff : 0xf4f4ff)));
  for (const off of [-3.2, 0, 3.2]) scene.add(ribbon(off - .08, off + .08, .035, i => (i % 8 < 4 ? 0x9d99b5 : 0x2b2838)));

  // neon posts and palms beside the road
  const trunk = new THREE.MeshStandardMaterial({ color: 0x4a2a5e }), leaf = new THREE.MeshStandardMaterial({ color: 0x11806a, side: THREE.DoubleSide });
  const postMat = [0x00f0ff, 0xff2bd6].map(c => new THREE.MeshBasicMaterial({ color: c }));
  const postGeo = new THREE.BoxGeometry(.18, 1.3, .18), trunkGeo = new THREE.CylinderGeometry(.22, .4, 7, 7), leafGeo = new THREE.ConeGeometry(.55, 3.6, 4);
  for (let i = 0; i < 90; i++) {
    const u = i / 90, p = track.getPointAt(u), t = track.getTangentAt(u), n = new THREE.Vector3(t.z, 0, -t.x);
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(postGeo, postMat[side > 0 ? 0 : 1]);
      post.position.copy(p).addScaledVector(n, side * 10); post.position.y = .65; scene.add(post);
    }
    if (i % 3) continue;
    const spot = p.clone().addScaledVector(n, (i % 2 ? 1 : -1) * (15 + (i * 7) % 9));
    let clear = true;
    for (let j = 0; j < 200; j++) if (track.getPointAt(j / 200).distanceTo(spot) < 12) { clear = false; break; }
    if (!clear) continue;
    const palm = new THREE.Group(), tr = new THREE.Mesh(trunkGeo, trunk);
    tr.position.y = 3.5; palm.add(tr);
    for (let k = 0; k < 7; k++) {
      const l = new THREE.Mesh(leafGeo, leaf), a = k * Math.PI * 2 / 7;
      l.position.set(Math.cos(a) * 1.5, 6.8, Math.sin(a) * 1.5);
      l.rotation.set(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9);
      l.scale.z = .2; palm.add(l);
    }
    palm.position.copy(spot); scene.add(palm);
  }
  // mountains
  const rock = new THREE.MeshStandardMaterial({ color: 0x2a0d55, flatShading: true });
  const edge = new THREE.LineBasicMaterial({ color: 0xb23bd6 });
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * Math.PI * 2, r = 620 + (i * 53) % 210, h = 60 + (i * 97) % 120;
    const geo = new THREE.ConeGeometry(70 + (i * 31) % 70, h, 5);
    const m = new THREE.Mesh(geo, rock);
    m.position.set(150 + Math.cos(a) * r, h / 2 - 2, 60 + Math.sin(a) * r);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge));
    scene.add(m);
  }
  // start / finish gantry
  const p = track.getPointAt(0), white = new THREE.MeshBasicMaterial({ color: 0xffe600 });
  for (const x of [-9.4, 9.4]) scene.add(box(.4, 6, .4, white, p.x + x, 3, p.z));
  scene.add(box(19.2, .8, .4, white, p.x, 6, p.z));
  for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++)
    scene.add(box(.75, .02, .75, new THREE.MeshBasicMaterial({ color: (i + j) % 2 ? 0x111111 : 0xffffff }), p.x - 7.1 + i * .75, .05, p.z + j * .75));
  return key;
}

// ---------- the race screen ----------
const CSS = `
.pwr{position:fixed;inset:0;z-index:2000;background:#07000f;font-family:Rajdhani,sans-serif;color:#f4f4ff;touch-action:none}
.pwr canvas{display:block;width:100%;height:100%}
.pwr button{font-family:'Press Start 2P',monospace;font-size:11px;min-height:44px;padding:0 16px;cursor:pointer;background:rgba(7,0,15,.75);color:#00f0ff;border:2px solid #00f0ff}
.pwr-top{position:absolute;left:12px;right:12px;top:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.pwr-board{background:rgba(7,0,15,.7);padding:8px 12px;font-weight:700;font-size:15px;line-height:1.6;min-width:170px;max-width:62vw}
.pwr-board div{display:flex;gap:8px;white-space:nowrap;overflow:hidden}
.pwr-board i{width:10px;height:10px;margin-top:7px;flex:none}
.pwr-btns{display:flex;flex-direction:column;gap:8px;align-items:flex-end}
.pwr-speed{position:absolute;left:16px;bottom:16px;font-family:'Press Start 2P',monospace;font-size:26px;text-shadow:0 0 12px #ff2bd6}
.pwr-speed small{font-size:10px;margin-left:8px}
.pwr-bar{position:absolute;left:0;right:0;bottom:0;height:5px;background:#2a1050}.pwr-bar b{display:block;height:100%;background:#ffe600}
.pwr-mid{position:absolute;left:0;right:0;top:34%;text-align:center;font-family:'Press Start 2P',monospace;font-size:48px;color:#ffe600;text-shadow:0 0 24px #ff2bd6;pointer-events:none}
.pwr-end{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;background:rgba(12,2,30,.95);border:2px solid #ff2bd6;padding:20px;display:none}
.pwr-end h2{font-family:'Press Start 2P',monospace;font-size:18px;color:#ffe600;margin:0 0 16px;line-height:1.5}
.pwr-row{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid #3a1a66;font-size:16px}
.pwr-row span:nth-child(3){flex:1}
.pwr-row small{display:block;color:#b9a8e0}
.pwr-end .pwr-btns{flex-direction:row;justify-content:flex-start;margin-top:16px}
.pwr-note{font-size:13px;color:#b9a8e0;margin-top:12px}`;

export function open({ mine, rivals, title }) {
  const entries = [{ car: mine, who: 'YOU' }, ...rivals.slice(0, 3)];
  if (!document.getElementById('pwr-css')) {
    const st = document.createElement('style'); st.id = 'pwr-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  const el = document.createElement('div');
  el.className = 'pwr';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Race');
  el.innerHTML = `<div class="pwr-top"><div class="pwr-board"></div><div class="pwr-btns">
      <button data-a="close">EXIT</button><button data-a="cam">CAMERA</button><button data-a="skip">SKIP</button></div></div>
    <div class="pwr-mid"></div><div class="pwr-speed"><span>0</span><small>MPH</small></div><div class="pwr-bar"><b></b></div>
    <div class="pwr-end"></div>`;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); }
  catch { alert('This browser cannot show 3D graphics, so the race cannot run here.'); return; }
  document.body.appendChild(el);
  const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  el.prepend(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .5, 2500);
  const light = buildWorld(scene);

  const runners = entries.map((e, i) => {
    const model = makeCar(e.car, PAINT[i]);
    scene.add(model.root);
    return { ...e, i, model, run: simulate(e.car), lane: LANES[i], d: 0, v: 0, spin: 0 };
  });
  const order = [...runners].sort((a, b) => a.run.time - b.run.time);
  const slowest = order[order.length - 1].run.time;
  const $ = s => el.querySelector(s);
  const name = r => `${r.car.make} ${r.car.model}`;

  let clock = -3.6, last = performance.now(), mode = 0, finished = false, raf = 0;
  const camPos = new THREE.Vector3(), look = new THREE.Vector3();
  let first = true;

  function place(r) {
    const s = at(r.run, clock); r.v = s.v;
    const d = s.d;
    const u = ((d / LENGTH) % 1 + 1) % 1;
    const p = track.getPointAt(u), t = track.getTangentAt(u), n = new THREE.Vector3(t.z, 0, -t.x);
    r.pos = p.addScaledVector(n, r.lane); r.tan = t;
    const m = r.model;
    m.root.position.copy(r.pos);
    m.root.rotation.y = Math.atan2(t.x, t.z);
    const t2 = track.getTangentAt((u + 6 / LENGTH) % 1);
    const turn = t.x * t2.z - t.z * t2.x;          // which way the road bends
    const lean = Math.max(-.06, Math.min(.06, -turn * (r.v / 40) * .35));
    const accel = (at(r.run, clock + .15).v - r.v) / .15;
    m.chassis.rotation.z += (lean - m.chassis.rotation.z) * .15;
    m.chassis.rotation.x += (Math.max(-.045, Math.min(.045, -accel * .004)) - m.chassis.rotation.x) * .15;
    const moved = d - r.d; r.d = d;
    for (const w of m.wheels) {
      w.spin.rotation.x += moved / w.r;
      if (w.front) w.pivot.rotation.y = Math.max(-.4, Math.min(.4, -turn * 2.2));
    }
  }
  function frame(dt) {
    clock += dt;
    runners.forEach(place);
    const me = runners[0], fwd = me.tan, side = new THREE.Vector3(fwd.z, 0, -fwd.x);
    const narrow = camera.aspect < 1;
    const views = [
      [fwd.clone().multiplyScalar(narrow ? -12 : -9.5).add(new THREE.Vector3(0, narrow ? 4.6 : 3.4, 0)), 5],
      [side.clone().multiplyScalar(narrow ? 13 : 8.5).add(fwd.clone().multiplyScalar(3)).add(new THREE.Vector3(0, 1.9, 0)), 0],
      [fwd.clone().multiplyScalar(-24).add(new THREE.Vector3(0, 17, 0)), 8]
    ];
    const want = me.pos.clone().add(views[mode][0]), aim = me.pos.clone().addScaledVector(fwd, views[mode][1]).add(new THREE.Vector3(0, 1, 0));
    if (clock < 0) {                               // opening orbit of your car
      const a = (clock + 3.6) * .75 + .9;
      want.copy(me.pos).add(new THREE.Vector3(Math.sin(a) * 9, 2.4, Math.cos(a) * 9));
      aim.copy(me.pos).add(new THREE.Vector3(0, .8, 0));
    }
    const k = first ? 1 : 1 - Math.exp(-dt * 6); first = false;
    camPos.sub(me.pos0 || me.pos).lerp(want.clone().sub(me.pos), k).add(me.pos);
    look.sub(me.pos0 || me.pos).lerp(aim.clone().sub(me.pos), k).add(me.pos);
    me.pos0 = me.pos.clone();
    camera.position.copy(camPos); camera.lookAt(look);
    camera.fov = 58 + Math.min(16, me.v * .22); camera.updateProjectionMatrix();
    light.position.copy(me.pos).add(new THREE.Vector3(18, 30, 14)); light.target.position.copy(me.pos);

    const standing = [...runners].sort((a, b) => (clock >= a.run.time && clock >= b.run.time) ? a.run.time - b.run.time : b.d - a.d);
    $('.pwr-board').innerHTML = standing.map((r, i) =>
      `<div><i style="background:${PAINT_CSS[r.i]}"></i>${i + 1}. ${r.i === 0 ? 'YOU' : 'RIVAL ' + r.i}</div>`).join('');
    $('.pwr-mid').textContent = clock < -3 ? '' : clock < 0 ? Math.ceil(-clock) : clock < .8 ? 'GO!' : '';
    $('.pwr-speed span').textContent = Math.round(me.v * 2.237);
    $('.pwr-bar b').style.width = Math.min(100, me.d / LENGTH * 100) + '%';
    renderer.render(scene, camera);
    if (!finished && clock > slowest + 1.2) end();
  }
  function end() {
    finished = true;
    const winner = order[0].run.time, place = order.indexOf(runners[0]) + 1;
    const box = $('.pwr-end');
    box.style.display = 'block';
    box.innerHTML = `<h2>${place === 1 ? 'YOU WIN' : 'YOU FINISHED ' + ['', '1ST', '2ND', '3RD', '4TH'][place]}</h2>` +
      order.map((r, i) => `<div class="pwr-row"><span>${i + 1}</span><span style="width:12px;height:12px;background:${PAINT_CSS[r.i]}"></span>
        <span><b></b><small></small></span><span>${i ? '+' + (r.run.time - winner).toFixed(2) : r.run.time.toFixed(2) + 's'}</span></div>`).join('') +
      `<div class="pwr-note">Worked out from power, weight, grip and 0-60. It is a game, not a lap time you could quote.</div>
       <div class="pwr-btns"><button data-a="again">WATCH AGAIN</button><button data-a="close">DONE</button></div>`;
    box.querySelectorAll('.pwr-row').forEach((row, i) => {
      row.querySelector('b').textContent = `${order[i].car.year} ${name(order[i])}`;
      row.querySelector('small').textContent = order[i].who;
    });
  }
  function resize() {
    renderer.setSize(el.clientWidth, el.clientHeight, false);
    camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix();
  }
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    frame(dt);
    raf = requestAnimationFrame(loop);
  }
  function close() {
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize); removeEventListener('keydown', key);
    scene.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); });
    renderer.dispose(); el.remove(); document.body.style.overflow = overflow;
  }
  const key = e => { if (e.key === 'Escape') close(); };
  el.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'close') close();
    if (a === 'cam') mode = (mode + 1) % 3;
    if (a === 'skip' && !finished) clock = slowest + 1.3;
    if (a === 'again') {
      $('.pwr-end').style.display = 'none'; finished = false; clock = -3.6; first = true;
      runners.forEach(r => { r.d = 0; r.pos0 = null; });
    }
  });
  addEventListener('resize', resize); addEventListener('keydown', key);
  resize();
  raf = requestAnimationFrame(loop);
  // lets an automated test jump to any moment
  window.__pwrSeek = t => { cancelAnimationFrame(raf); clock = t - .5; for (let i = 0; i < 30; i++) frame(1 / 60); };
}
