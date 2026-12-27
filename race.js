// PISTONWAVE 3D race: a coast road in the south of France. Loaded when someone presses a race button.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { makeCar } from './cars3d.js';
import { choreograph } from './drive.js';
import { createSound, engineFor } from './sound.js';

const G = 9.81;
const PAINT = [0xb3101c, 0x123f9c, 0xe8a800, 0xd9dde2];
const PAINT_CSS = ['#e0202e', '#3f74e0', '#f2b705', '#e6e9ee'];
const LANES = [-1.55, 1.55, -4.45, 4.45];
const SEA = -7;

// ---------- small helpers ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function seeded(n) { let s = n >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .28 + noise(x * 4.3, y * 4.3) * .17;

// ---------- the road ----------
const roadHeight = (x, z) => 3 + 9 * smooth(-40, 340, x) + 2.6 * Math.sin(z / 85) * smooth(-20, 90, x);
const track = new THREE.CatmullRomCurve3([
  [0, 0], [-8, 110], [4, 210], [55, 272], [130, 280], [188, 232], [176, 160], [225, 108], [305, 100],
  [348, 30], [312, -55], [218, -62], [166, -20], [110, -56], [100, -135], [38, -172], [-6, -105]
].map(([x, z]) => new THREE.Vector3(x, roadHeight(x, z), z)), true, 'centripetal');
track.arcLengthDivisions = 2000;
const LENGTH = track.getLength();
const N = 800, DS = LENGTH / N;
const flat = v => new THREE.Vector3(v.x, 0, v.z).normalize();
const SAMPLES = Array.from({ length: 480 }, (_, i) => track.getPointAt(i / 480));
function roadDistance(x, z) {
  let best = 1e12, y = 0;
  for (const p of SAMPLES) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; y = p.y; } }
  return { d: Math.sqrt(best), y };
}
const sideways = t => new THREE.Vector3(t.z, 0, -t.x).normalize();

// ---------- the racing line: the widest, smoothest way round inside the road ----------
const CENTRE = Array.from({ length: N }, (_, i) => {
  const p = track.getPointAt(i / N), n = sideways(track.getTangentAt(i / N));
  return { x: p.x, z: p.z, nx: n.x, nz: n.z };
});
const HALF = 5.1;
const LINE = (() => {
  const off = new Float32Array(N), P = i => { const k = ((i % N) + N) % N, c = CENTRE[k]; return [c.x + c.nx * off[k], c.z + c.nz * off[k]]; };
  for (const step of [32, 16, 8, 4, 2, 1]) {
    for (let pass = 0; pass < 260; pass++) for (let i = 0; i < N; i += step) {
      const a = P(i - 2 * step), b = P(i - step), c = P(i + step), d = P(i + 2 * step), k = CENTRE[i];
      const tx = (4 * (b[0] + c[0]) - a[0] - d[0]) / 6, tz = (4 * (b[1] + c[1]) - a[1] - d[1]) / 6;
      off[i] = clamp((tx - k.x) * k.nx + (tz - k.z) * k.nz, -HALF, HALF);
    }
    const half = step >> 1;                      // fill in the points between before going finer
    if (half) for (let i = 0; i < N; i += step) off[(i + half) % N] = (off[i] + off[(i + step) % N]) / 2;
  }
  return off;
})();
// signed curvature of that line: how hard each car has to turn there
const bend = Array.from({ length: N }, (_, i) => {
  const P = k => { const j = (k + N) % N, c = CENTRE[j]; return [c.x + c.nx * LINE[j], c.z + c.nz * LINE[j]]; };
  const a = P(i - 4), b = P(i), c = P(i + 4);
  const h1 = Math.atan2(b[0] - a[0], b[1] - a[1]), h2 = Math.atan2(c[0] - b[0], c[1] - b[1]);
  return Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1)) / (4 * DS);
});
const curvature = bend.map(Math.abs);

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
  if (time <= 0) return { d: 0, v: 0 };
  if (time >= run.time) {
    const vf = run.v[N - 1], x = Math.min(time - run.time, 8);
    return { d: LENGTH + vf * (x - x * x / 16), v: vf * (1 - x / 8) };
  }
  let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; run.t[m] <= time ? lo = m : hi = m; }
  const f = (time - run.t[lo]) / (run.t[hi] - run.t[lo]);
  return { d: (lo + f) * DS, v: run.v[lo % N] + f * (run.v[hi % N] - run.v[lo % N]) };
}

// ---------- textures drawn in code ----------
function texture(size, draw, repeatX = 1, repeatY = 1, colour = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeatX, repeatY); t.anisotropy = 8;
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const speckle = (base, spread, seed) => (x, s) => {
  const img = x.createImageData(s, s), r = seeded(seed);
  for (let i = 0; i < s * s; i++) {
    const n = (r() - .5) * spread;
    img.data.set([base[0] + n, base[1] + n, base[2] + n, 255], i * 4);
  }
  x.putImageData(img, 0, 0);
};

// ---------- sky ----------
const SUN = new THREE.Vector3(-.55, .42, .5).normalize();
function skyMesh(radius) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 sun; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.03; a*=0.5; } return s; }
      void main(){
        vec3 v = normalize(d); float up = max(v.y, 0.0);
        vec3 col = mix(vec3(0.66,0.74,0.83), vec3(0.09,0.26,0.62), pow(up, 0.55));
        float s = max(dot(v, sun), 0.0);
        col += vec3(1.0,0.78,0.5) * (pow(s, 8.0)*0.22 + pow(s, 900.0)*6.0);
        float c = fbm(v.xz / (v.y + 0.18) * 1.6);
        col = mix(col, vec3(1.0,0.97,0.93), smoothstep(0.5,0.8,c) * smoothstep(0.02,0.25,v.y) * 0.85);
        if (v.y < 0.0) col = mix(col, vec3(0.22,0.2,0.16), smoothstep(0.0,-0.15,v.y));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
}

// ---------- landscape ----------
function landHeight(x, z) {
  const road = roadDistance(x, z);
  const coast = -30 - 16 * noise(z / 90, 3.1) - 12 * noise(z / 33, 9.7);   // where the land meets the sea
  const inland = smooth(coast - 18, coast + 24, x);
  const hills = 2 + 26 * fbm(x / 130, z / 130) * smooth(20, 260, x)
    + 150 * smooth(430, 700, x) * fbm(x / 170 + 4, z / 170)
    + 70 * smooth(380, 650, Math.abs(z - 60)) * smooth(0, 250, x) * fbm(x / 120, z / 120 + 7);
  const natural = THREE.MathUtils.lerp(SEA - 6, road.y * .5 + hills + 3 * noise(x / 22, z / 22), inland);
  return { h: THREE.MathUtils.lerp(road.y - .3, natural, smooth(12, 34, road.d)), road: road.d };
}
function terrain(scene) {
  const size = 1800, seg = 240;
  const g = new THREE.PlaneGeometry(size, size, seg, seg).rotateX(-Math.PI / 2);
  g.translate(170, 0, 60);
  const p = g.attributes.position, roadD = [];
  for (let i = 0; i < p.count; i++) {
    const l = landHeight(p.getX(i), p.getZ(i));
    p.setY(i, l.h); roadD.push(l.road);
  }
  g.computeVertexNormals();
  const nrm = g.attributes.normal, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const grass = new THREE.Color(0x66713a), dry = new THREE.Color(0xa08f55), soil = new THREE.Color(0x8d6a48),
    rock = new THREE.Color(0x9a9082), sand = new THREE.Color(0xc9b48c), forest = new THREE.Color(0x3d4c27);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    c.copy(grass).lerp(dry, smooth(.35, .7, fbm(x / 45, z / 45)));
    c.lerp(forest, smooth(.5, .72, fbm(x / 80 + 9, z / 80)));
    c.lerp(soil, smooth(.62, .8, fbm(x / 17, z / 17 + 5)) * .7);
    c.lerp(rock, smooth(.12, .34, 1 - nrm.getY(i)));
    c.lerp(rock, smooth(70, 130, y) * .7);
    c.lerp(sand, smooth(SEA + 3.5, SEA + .5, y));
    c.lerp(soil, smooth(13, 8, roadD[i]) * .6);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const detail = texture(256, speckle([215, 215, 215], 80, 7), 260, 260);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: detail, roughness: 1 }));
  m.receiveShadow = true;
  scene.add(m);
}
function ribbon(inner, outer, lift, material, { from = 0, dash = 0, vScale = 8 } = {}) {
  const pos = [], uv = [], segs = 1000;
  for (let i = from; i < segs; i++) {
    if (dash && i % dash >= dash / 2) continue;
    const q = [];
    for (const k of [i, i + 1]) {
      const u = (k % segs) / segs, p = track.getPointAt(u), n = sideways(track.getTangentAt(u)), v = k / segs * LENGTH / vScale;
      q.push([p.clone().addScaledVector(n, inner), 0, v], [p.clone().addScaledVector(n, outer), 1, v]);
    }
    for (const k of [0, 1, 2, 2, 1, 3]) { pos.push(q[k][0].x, q[k][0].y + lift, q[k][0].z); uv.push(q[k][1], q[k][2]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  material.side = THREE.DoubleSide;
  const m = new THREE.Mesh(g, material);
  m.receiveShadow = true;
  return m;
}
function road(scene) {
  const tarmac = texture(256, (x, s) => {
    speckle([74, 73, 74], 46, 3)(x, s);
    for (const u of [.2, .36, .64, .8]) { x.fillStyle = 'rgba(20,20,22,.16)'; x.fillRect(u * s - 11, 0, 22, s); }
  });
  const gravel = texture(128, speckle([158, 138, 108], 90, 5));
  const std = o => new THREE.MeshStandardMaterial({ roughness: .9, ...o });
  scene.add(ribbon(-7.4, 7.4, .04, std({ map: tarmac, roughness: .82 })));
  scene.add(ribbon(-9.4, -7.4, .0, std({ map: gravel })), ribbon(7.4, 9.4, .0, std({ map: gravel })));
  const white = () => std({ color: 0xe4e2da, roughness: .65 });
  scene.add(ribbon(-6.25, -6.05, .06, white()), ribbon(6.05, 6.25, .06, white()));
  scene.add(ribbon(-.09, .09, .06, white(), { dash: 12 }), ribbon(-3.05, -2.93, .06, white(), { dash: 12 }), ribbon(2.93, 3.05, .06, white(), { dash: 12 }));
  // steel crash barriers, both sides
  const steel = new THREE.MeshStandardMaterial({ color: 0xb8bfc6, metalness: .8, roughness: .38 });
  const post = new THREE.BoxGeometry(.12, .8, .12), posts = new THREE.InstancedMesh(post, steel, 700);
  const m4 = new THREE.Matrix4();
  for (let i = 0, k = 0; i < 350; i++) {
    const p = track.getPointAt(i / 350), n = sideways(track.getTangentAt(i / 350));
    for (const s of [-9.6, 9.6]) { const q = p.clone().addScaledVector(n, s); posts.setMatrixAt(k++, m4.makeTranslation(q.x, q.y + .4, q.z)); }
  }
  posts.castShadow = true;
  scene.add(posts);
  for (const s of [-9.5, 9.5]) {
    const pos = [];
    for (let i = 0; i < 700; i++) {
      const q = [i, i + 1].map(k => { const u = (k % 700) / 700; return track.getPointAt(u).addScaledVector(sideways(track.getTangentAt(u)), s); });
      const v = [[q[0], .5], [q[0], .82], [q[1], .5], [q[1], .5], [q[0], .82], [q[1], .82]];
      for (const [pt, h] of v) pos.push(pt.x, pt.y + h, pt.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const rail = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xc3cad1, metalness: .75, roughness: .34, side: THREE.DoubleSide }));
    rail.castShadow = true; scene.add(rail);
  }
}
function lumpy(radius, detail, squash, amount, seed) {
  const g = new THREE.IcosahedronGeometry(radius, detail), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + (noise(v.x * 1.7 + seed, v.z * 1.7 + v.y * 2.3) - .5) * amount;
    p.setXYZ(i, v.x * k, v.y * k * squash, v.z * k);
  }
  g.computeVertexNormals();
  return g;
}
// a cloud of small leaf cards, lit as one rounded crown
function foliage(cards, rx, ry, rz, size, seed) {
  const rnd = seeded(seed), pos = [], nrm = [], uv = [], v = new THREE.Vector3();
  for (let i = 0; i < cards; i++) {
    do v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); while (v.lengthSq() > 1);
    const c = new THREE.Vector3(v.x * rx, v.y * ry, v.z * rz);
    const out = new THREE.Vector3(c.x / (rx * rx), c.y / (ry * ry) + .25 / ry, c.z / (rz * rz)).normalize();
    const a = new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize();
    const b = new THREE.Vector3().crossVectors(a, new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5)).normalize();
    const h = size * (.7 + rnd() * .6) / 2;
    const q = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i2, j]) => [c.clone().addScaledVector(a, i2 * h).addScaledVector(b, j * h), (i2 + 1) / 2, (j + 1) / 2]);
    for (const k of [0, 1, 2, 2, 1, 3]) { pos.push(...q[k][0].toArray()); nrm.push(...out.toArray()); uv.push(q[k][1], q[k][2]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
function plants(scene) {
  const rnd = seeded(42), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  const leaves = () => new THREE.MeshStandardMaterial({ roughness: 1 });
  const sprig = texture(128, (x, s) => {
    const r = seeded(21);
    for (let i = 0; i < 260; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * s * .44, l = 150 + r() * 105 | 0;
      x.fillStyle = `rgb(${l},${l},${l})`; x.save();
      x.translate(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d); x.rotate(r() * 6.283);
      x.beginPath(); x.ellipse(0, 0, 7, 2.6, 0, 0, 6.283); x.fill(); x.restore();
    }
  });
  const leafy = () => {
    const m = new THREE.MeshStandardMaterial({ map: sprig, alphaTest: .45, side: THREE.DoubleSide, roughness: 1 });
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); };
    return m;
  };
  const kinds = [
    { n: 420, make: [[foliage(150, 3.3, 1.25, 3.3, 1.7, 1), 5.6, leafy(), 0x6d8c45], [new THREE.CylinderGeometry(.2, .36, 5, 6), 2.5, leaves(), 0x6b4a33]] },   // umbrella pines
    { n: 260, make: [[foliage(150, .75, 4, .75, 1.05, 4), 4.1, leafy(), 0x45633a]] },                                                                      // cypresses
    { n: 1500, make: [[foliage(36, 1.2, .7, 1.2, 1.1, 8), .5, leafy(), 0x8a9a52]] },                                                                      // scrub
    { n: 300, make: [[lumpy(1, 1, .65, .8, 12), .25, leaves(), 0x948b7c]] }                                                                       // rocks
  ];
  kinds.forEach((kind, ki) => {
    const spots = [];
    for (let tries = 0; spots.length < kind.n && tries < kind.n * 8; tries++) {
      const near = rnd() < .75;
      const p = near ? SAMPLES[(rnd() * SAMPLES.length) | 0] : { x: 150, z: 60 };
      const spread = near ? 70 : 480;
      const x = p.x + (rnd() - .5) * spread * 2, z = p.z + (rnd() - .5) * spread * 2;
      const l = landHeight(x, z);
      if (l.road < (ki === 2 ? 11.5 : 15) || l.h < SEA + 2) continue;
      if (ki < 2 && x < 0 && z > -100 && z < 230 && rnd() < .9) continue;
      spots.push([x, l.h, z, .7 + rnd() * .7, rnd() * 6.3, .8 + rnd() * .4]);
    }
    for (const [geo, lift, mat, colour] of kind.make) {
      const inst = new THREE.InstancedMesh(geo, mat, spots.length);
      spots.forEach(([x, y, z, s, turn, shade], i) => {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn);
        m.compose(new THREE.Vector3(x, y + lift * s, z), q, new THREE.Vector3(s, s, s));
        inst.setMatrixAt(i, m); inst.setColorAt(i, c.set(colour).multiplyScalar(shade));
      });
      inst.castShadow = true; inst.receiveShadow = ki > 1;
      scene.add(inst);
    }
  });
}
function villas(scene) {
  const rnd = seeded(9);
  const walls = [0xf0d9b5, 0xe8c39e, 0xf4ece0, 0xd9a47c].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .9 }));
  const roof = new THREE.MeshStandardMaterial({ color: 0xa9482c, roughness: .85 }), dark = new THREE.MeshStandardMaterial({ color: 0x2c3a44, roughness: .3, metalness: .4 });
  const clusters = [[62, 80], [255, 30], [140, 215], [-35, 248], [280, 175], [60, -90]];
  for (const [cx, cz] of clusters) for (let i = 0; i < 9; i++) {
    const x = cx + (rnd() - .5) * 60, z = cz + (rnd() - .5) * 60, l = landHeight(x, z);
    if (l.road < 24 || l.h < SEA + 3) continue;
    const w = 5 + rnd() * 5, h = 3 + rnd() * 3.5, d = 5 + rnd() * 4, house = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h + 3, d), walls[(rnd() * 4) | 0]);
    base.position.y = h / 2 - 1.5;
    const top = new THREE.Mesh(new THREE.ConeGeometry(.74, 1, 4).rotateY(Math.PI / 4), roof);
    top.scale.set(w * 1.02, 1.7, d * 1.02); top.position.y = h + .85;
    house.add(base, top);
    for (let k = -1; k <= 1; k += 2) for (const face of [-1, 1]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.3, .08), dark);
      win.position.set(k * w * .24, h * .55, face * (d / 2 + .02)); house.add(win);
    }
    house.position.set(x, l.h, z); house.rotation.y = rnd() * 3.1;
    house.traverse(o => { o.castShadow = true; });
    scene.add(house);
  }
}
function buildWorld(scene, renderer) {
  const envScene = new THREE.Scene(); envScene.add(skyMesh(50));
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene).texture;
  pmrem.dispose();
  const sky = skyMesh(2600); scene.add(sky);
  scene.fog = new THREE.Fog(0xa9bdd4, 220, 1500);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x6d5a3c, .55));
  const sun = new THREE.DirectionalLight(0xfff0d8, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 200 });
  scene.add(sun, sun.target);

  terrain(scene); road(scene); plants(scene); villas(scene);

  const ripples = texture(256, (x, s) => {
    const img = x.createImageData(s, s), wave = (i, j) => Math.sin((i * 3 + j * 2) / s * 6.283) + Math.sin((i * -5 + j * 7) / s * 6.283) * .6 + Math.sin((i * 11 + j * 4) / s * 6.283) * .35;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++)
      img.data.set([128 - (wave(i + 1, j) - wave(i, j)) * 420, 128 - (wave(i, j + 1) - wave(i, j)) * 420, 255, 255], (j * s + i) * 4);
    x.putImageData(img, 0, 0);
  }, 90, 90, false);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200), new THREE.MeshStandardMaterial({ color: 0x0f5872, roughness: .16, metalness: .35, normalMap: ripples, normalScale: new THREE.Vector2(.18, .18) }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = SEA; scene.add(sea);

  // boats out on the water
  const hull = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: .4 }), rnd = seeded(3);
  for (let i = 0; i < 14; i++) {
    const boat = new THREE.Group();
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), hull); h.scale.set(1.4, .8, 5);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(2.2, 9, 3), hull); sail.scale.z = .08; sail.position.y = 5;
    boat.add(h, sail); boat.position.set(-150 - rnd() * 380, SEA + .3, -250 + rnd() * 650); boat.rotation.y = rnd() * 3; scene.add(boat);
  }
  // start / finish arch and line
  const p = track.getPointAt(0), t = track.getTangentAt(0), gate = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: 0x20232a, metalness: .6, roughness: .4 });
  for (const x of [-9.9, 9.9]) gate.add(box(.45, 6.4, .45, frame, x, 3.2, 0));
  const sign = new THREE.MeshStandardMaterial({ map: texture(512, (x, s) => {
    x.fillStyle = '#14001f'; x.fillRect(0, 0, s, s);
    x.fillStyle = '#ffe600'; x.font = 'bold 56px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.save(); x.translate(s / 2, s / 2); x.scale(1, 8.5); x.fillText('PISTONWAVE', 0, 0); x.restore();
  }), roughness: .6 });
  gate.add(box(20.2, 1.5, .4, sign, 0, 6.2, 0));
  for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++)
    gate.add(box(.52, .02, .52, new THREE.MeshStandardMaterial({ color: (i + j) % 2 ? 0x111111 : 0xeeeeee }), -5.98 + i * .52, .08, j * .52));
  gate.position.copy(p); gate.rotation.y = Math.atan2(t.x, t.z);
  gate.children.slice(0, 3).forEach(o => { o.castShadow = true; });
  scene.add(gate);
  return { sun, sky, ripples };
}
function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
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

export function open({ mine, rivals, next }) {
  const entries = [{ car: mine, who: 'YOU' }, ...rivals.slice(0, 3)];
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
  let runners, order, slowest, world, sound = null, path;
  const soundLabel = () => { const b = $('[data-a=sound]'); if (b) b.textContent = sound?.muted ? 'SOUND: OFF' : 'SOUND: ON'; };
  el.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'close') close();
    if (a === 'next') { close(); next.go(); }
    if (!runners) return;
    if (a === 'sound' && sound) { sound.mute(!sound.muted); soundLabel(); }
    if (a === 'cam') { manual = (Math.max(manual, -1) + 1) % 4; first = true; }
    if (a === 'skip' && !finished) clock = slowest + 1.3;
    if (a === 'again') { sound?.reset(); $('.pwr-end').style.display = 'none'; finished = false; clock = -4; first = true; shot = -1; runners.forEach(r => { r.d = 0; }); }
  });
  addEventListener('resize', resize); addEventListener('keydown', key);

  const camPos = new THREE.Vector3(), look = new THREE.Vector3(), prev = new THREE.Vector3(), roadside = new THREE.Vector3();

  // where a car is on the road at any moment
  function spot(r, time) {
    const d = at(r.run, time).d, u = ((d / LENGTH) % 1 + 1) % 1;
    const p = track.getPointAt(u), t = track.getTangentAt(u);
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
      const u = (me.u + Math.max(30, me.v * 2.2) / LENGTH) % 1;
      roadside.copy(track.getPointAt(u)).addScaledVector(sideways(track.getTangentAt(u)), 8.4).setY(track.getPointAt(u).y + 3);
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
    camPos.y = Math.max(camPos.y, landFloor(camPos) + .5);
    camera.position.copy(camPos);
    if (which === 0 && me.v > 20) camera.position.y += Math.sin(clock * 37) * .006 * (me.v / 60);
    camera.lookAt(look);
    camera.fov = fov; camera.updateProjectionMatrix();
  }
  const landFloor = p => { const r = roadDistance(p.x, p.z); return r.d < 14 ? r.y : landHeight(p.x, p.z).h; };

  function frame(dt) {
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
    world.sun.position.copy(me.pos).addScaledVector(SUN, 90); world.sun.target.position.copy(me.pos);
    world.sky.position.copy(camera.position);
    world.ripples.offset.x += dt * .006; world.ripples.offset.y += dt * .004;

    const standing = [...runners].sort((a, b) => (clock >= a.run.time && clock >= b.run.time) ? a.run.time - b.run.time : b.d - a.d);
    const html = standing.map((r, i) => `<div><i style="background:${PAINT_CSS[r.i]}"></i>${i + 1}. ${r.i === 0 ? 'YOU' : 'RIVAL ' + r.i}</div>`).join('');
    if (html !== $('.pwr-board').innerHTML) $('.pwr-board').innerHTML = html;
    $('.pwr-mid').textContent = clock < -3 ? '' : clock < 0 ? Math.ceil(-clock) : clock < .8 ? 'GO!' : '';
    $('.pwr-speed span').textContent = Math.round(me.v * 2.237);
    $('.pwr-bar b').style.width = Math.min(100, me.d / LENGTH * 100) + '%';
    renderer.render(scene, camera);
    if (!finished && clock > slowest + 1.2) end();
  }
  function end() {
    finished = true;
    const winner = order[0].run.time, place = order.indexOf(runners[0]) + 1;
    const panel = $('.pwr-end');
    panel.style.display = 'block';
    panel.innerHTML = `<h2>${place === 1 ? 'YOU WIN' : 'YOU FINISHED ' + ['', '1ST', '2ND', '3RD', '4TH'][place]}</h2>` +
      order.map((r, i) => `<div class="pwr-row"><span>${i + 1}</span><span style="width:12px;height:12px;background:${PAINT_CSS[r.i]}"></span>
        <span><b></b><small></small></span><span>${i ? '+' + (r.run.time - winner).toFixed(2) : r.run.time.toFixed(2) + 's'}</span></div>`).join('') +
      `<div class="pwr-note">Worked out from power, weight, grip and 0-60. It is a game, not a lap time you could quote.</div>
       <div class="pwr-btns">${next ? '<button data-a="next" style="background:#ff2bd6;border-color:#ff2bd6"></button>' : ''}<button data-a="again">WATCH AGAIN</button><button data-a="close">DONE</button></div>`;
    if (next) panel.querySelector('[data-a=next]').textContent = next.label;
    panel.querySelectorAll('.pwr-row').forEach((row, i) => {
      row.querySelector('b').textContent = `${order[i].car.year} ${order[i].car.make} ${order[i].car.model}`;
      row.querySelector('small').textContent = `${order[i].who} · ${engineFor(order[i].car).label}`;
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
    world = buildWorld(scene, renderer);
    runners = entries.map((e, i) => {
      const model = makeCar(e.car, PAINT[i]);
      scene.add(model.root);
      return { ...e, i, model, run: simulate(e.car), d: 0, v: 0, accel: 0, steer: 0, slip: 0, roll: 0, rollV: 0, pitch: 0, pitchV: 0 };
    });
    order = [...runners].sort((a, b) => a.run.time - b.run.time);
    slowest = order[order.length - 1].run.time;
    path = choreograph({
      count: runners.length, duration: slowest + 14, lanes: LANES, limit: 5.6,
      distance: (i, t) => at(runners[i].run, t).d,
      line: d => { const x = (((d / DS) % N) + N) % N, k = x | 0; return LINE[k] + (LINE[(k + 1) % N] - LINE[k]) * (x - k); }
    });
    try { sound = createSound(runners.map(r => r.car), runners.map(r => Math.max(...r.run.v))); } catch (e) { console.warn('sound', e); }
    soundLabel();
    window.__pwrDebug = () => ({ cars: runners.map(r => ({ d: r.d, off: r.off, v: r.v })), sound: sound?.debug() });
    if (!window.__pwrManual) raf = requestAnimationFrame(loop);
    // lets an automated test jump to any moment
    window.__pwrSeek = (t, cam = -1) => { cancelAnimationFrame(raf); manual = cam; first = true; clock = t - .4; for (let i = 0; i < 8; i++) frame(.05); };
    window.__pwrStep = dt => frame(dt);
  }, 60);
}
