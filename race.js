// PISTONWAVE 3D race: a coast road in the south of France. Loaded when someone presses a race button.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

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
const curvature = [];
for (let i = 0; i < N; i++) curvature.push(flat(track.getTangentAt(i / N)).angleTo(flat(track.getTangentAt(((i + 4) % N) / N))) / (4 * DS));
const SAMPLES = Array.from({ length: 480 }, (_, i) => track.getPointAt(i / 480));
function roadDistance(x, z) {
  let best = 1e12, y = 0;
  for (const p of SAMPLES) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; y = p.y; } }
  return { d: Math.sqrt(best), y };
}
const sideways = t => new THREE.Vector3(t.z, 0, -t.x).normalize();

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

// ---------- cars ----------
// metres. body: [position (+ = front), height of bonnet/boot line, half-width]. cabin: [position, roof height]
const SHAPES = {
  hatch:    { r: .32, base: .24, roof: .74, body: [[2,.56,.64],[1.82,.72,.82],[1.3,.86,.9],[.5,.95,.91],[-1.2,.99,.91],[-1.85,.98,.86],[-2,.8,.74]], cabin: [[1.12,.9],[.45,1.42],[-.1,1.48],[-1.15,1.45],[-1.75,1.28],[-1.92,.98]] },
  coupe:    { r: .34, base: .22, roof: .72, body: [[2.28,.5,.62],[2.08,.66,.84],[1.4,.78,.93],[.7,.9,.92],[-.7,.93,.93],[-1.5,.96,.94],[-2.12,.92,.86],[-2.28,.72,.74]], cabin: [[.82,.88],[.05,1.28],[-.45,1.34],[-.95,1.26],[-1.72,.95]] },
  saloon:   { r: .34, base: .23, roof: .73, body: [[2.4,.55,.66],[2.2,.72,.86],[1.4,.86,.93],[.9,.94,.93],[-1.5,1.03,.93],[-2.2,1.0,.87],[-2.4,.76,.76]], cabin: [[1.05,.94],[.3,1.4],[-.2,1.46],[-.95,1.41],[-1.65,1.02]] },
  estate:   { r: .34, base: .23, roof: .75, body: [[2.4,.55,.66],[2.2,.72,.86],[1.4,.86,.93],[.9,.94,.93],[-1.6,1.02,.93],[-2.28,1.0,.9],[-2.4,.78,.8]], cabin: [[1.05,.94],[.3,1.42],[-.3,1.48],[-1.9,1.45],[-2.33,1.0]] },
  roadster: { r: .33, base: .21, roof: 0, body: [[2.08,.46,.6],[1.9,.62,.8],[1.25,.76,.89],[.55,.85,.88],[-.8,.82,.9],[-1.35,.92,.91],[-1.9,.86,.83],[-2.08,.66,.7]], cabin: [[.6,.82],[.22,1.16],[.08,1.17],[.02,1.1]] },
  supercar: { r: .35, base: .17, roof: .7, body: [[2.32,.34,.66],[2.05,.48,.9],[1.4,.72,.99],[.8,.72,.95],[-.6,.86,.99],[-1.6,.98,1.02],[-2.15,.94,.96],[-2.32,.68,.84]], cabin: [[1.02,.72],[.2,1.12],[-.3,1.17],[-.9,1.06],[-1.75,.95]] },
  '4x4':    { r: .42, base: .42, roof: .82, body: [[2.3,.9,.76],[2.12,1.1,.93],[1.3,1.18,.97],[-1.8,1.24,.97],[-2.22,1.22,.95],[-2.32,.95,.86]], cabin: [[1.22,1.18],[.78,1.86],[.3,1.93],[-1.95,1.91],[-2.26,1.22]] }
};
function lerpTable(table, x, col) {           // table runs from front (+) to back (-)
  if (x >= table[0][0]) return table[0][col];
  for (let i = 1; i < table.length; i++) if (x >= table[i][0]) {
    const [a, b] = [table[i - 1], table[i]];
    return b[col] + (a[col] - b[col]) * (x - b[0]) / (a[0] - b[0]);
  }
  return table[table.length - 1][col];
}
// join cross-sections into a smooth skin; each section is half the car, mirrored
function loft(sections, pick) {
  const rings = sections.map(({ z, pts }) => {
    const full = pts.concat(pts.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
    return full.map(([x, y]) => [x, y, z]);
  });
  const M = rings[0].length, pos = [], idx = [[], []];
  rings.forEach(r => r.forEach(p => pos.push(...p)));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M;
    const half = j < M / 2 ? j : M - 1 - j;
    idx[pick ? pick(i, half) : 0].push(a, b, c, b, d, c);
  }
  for (const [ring, flip] of [[0, true], [rings.length - 1, false]]) {   // close both ends
    const centre = pos.length / 3, mid = rings[ring].reduce((s, p) => [s[0] + p[0] / M, s[1] + p[1] / M, s[2] + p[2] / M], [0, 0, 0]);
    pos.push(...mid);
    for (let j = 0; j < M; j++) {
      const a = ring * M + j, b = ring * M + (j + 1) % M;
      idx[0].push(...(flip ? [centre, b, a] : [centre, a, b]));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx[0].concat(idx[1]));
  g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1);
  g.computeVertexNormals();
  return g;
}
function makeWheel(r, mats) {
  const spin = new THREE.Group(), w = .27;
  const profile = [[r * .66, -w / 2], [r * .9, -w / 2 - .012], [r * .98, -w * .4], [r, -w * .22], [r, w * .22], [r * .98, w * .4], [r * .9, w / 2 + .012], [r * .66, w / 2]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  spin.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 32).rotateZ(Math.PI / 2), mats.rubber));
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .66, r * .66, w * .9, 32, 1, true).rotateZ(Math.PI / 2), mats.rim));
  for (const side of [-1, 1]) {
    const face = new THREE.Group();
    face.add(new THREE.Mesh(new THREE.TorusGeometry(r * .63, .018, 8, 32).rotateY(Math.PI / 2), mats.rim));
    face.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .15, r * .17, .06, 16).rotateZ(Math.PI / 2), mats.rim));
    for (let i = 0; i < 5; i++) for (const off of [-.11, .11]) {
      const arm = new THREE.Group(), spoke = box(.035, r * .52, r * .085, mats.rim, 0, r * .38, 0);
      arm.add(spoke); arm.rotation.x = i * Math.PI * 2 / 5 + off; face.add(arm);
    }
    face.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .5, r * .5, .02, 24).rotateZ(Math.PI / 2), mats.disc));
    face.children[face.children.length - 1].position.x = -side * .07;
    face.position.x = side * w * .43;
    spin.add(face);
  }
  return spin;
}
function makeCar(car, colour) {
  const s = SHAPES[car.body] || SHAPES.coupe;
  const root = new THREE.Group(), chassis = new THREE.Group(), wheels = [];
  const std = o => new THREE.MeshStandardMaterial(o);
  const mats = {
    paint: new THREE.MeshPhysicalMaterial({ color: colour, metalness: .5, roughness: .32, clearcoat: 1, clearcoatRoughness: .06, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1a232b, metalness: .2, roughness: .03, clearcoat: 1, envMapIntensity: 1.6, side: THREE.DoubleSide }),
    rubber: std({ color: 0x141414, roughness: .92 }), rim: std({ color: 0xc8ccd2, metalness: .95, roughness: .24 }),
    disc: std({ color: 0x55585e, metalness: .8, roughness: .5 }), trim: std({ color: 0x0c0c0e, roughness: .55, metalness: .2 }),
    head: std({ color: 0xaab4c0, emissive: 0xbfd4ff, emissiveIntensity: .15, metalness: .9, roughness: .08 }),
    tail: std({ color: 0x8e0712, emissive: 0xff1220, emissiveIntensity: .35, roughness: .2 })
  };
  const front = s.body[0][0], rear = s.body[s.body.length - 1][0], L = front - rear;
  const axles = [front - L * .19, rear + L * .2], arch = s.r + .07;

  const sections = [];
  for (let i = 0; i <= 90; i++) {
    const x = front - L * i / 90;
    const top = lerpTable(s.body, x, 1), end = Math.min(front - x, x - rear);
    const w = lerpTable(s.body, x, 2) * (.9 + .1 * smooth(0, .3, end));
    const low = s.base + .14 * (1 - smooth(0, .45, end));
    let lift = low;
    for (const a of axles) if (Math.abs(x - a) < arch) lift = Math.max(lift, s.r + Math.sqrt(arch * arch - (x - a) ** 2));
    lift = Math.min(lift, top - .1);
    const h = top - lift;
    const flare = axles.some(a => Math.abs(x - a) < arch * 1.25) ? .022 : 0;
    sections.push({ z: x, pts: [[0, low], [w * .58, low], [w * .95 + flare, lift], [w + flare, lift + h * .3], [w * .985 + flare, lift + h * .62], [w * .93, top - .045], [w * .8, top], [w * .4, top + .028], [0, top + .04]] });
  }
  chassis.add(new THREE.Mesh(loft(sections), [mats.paint, mats.paint]));

  const cFront = s.cabin[0][0], cRear = s.cabin[s.cabin.length - 1][0], peak = Math.max(...s.cabin.map(c => c[1]));
  const cab = [];
  for (let i = 0; i <= 56; i++) {
    const x = cFront - (cFront - cRear) * i / 56;
    const belt = lerpTable(s.body, x, 1) - .02, roof = Math.max(lerpTable(s.cabin, x, 1), belt + .03);
    const w = lerpTable(s.body, x, 2) * .9, rise = clamp((roof - belt) / Math.max(peak - belt, .1), 0, 1);
    const wt = w * (1 - (1 - (s.roof || .8)) * rise);
    cab.push({ z: x, roof, belt, pts: [[0, belt - .05], [w, belt - .05], [w * .985, belt + .04], [wt + .02, roof - .085], [wt * .9, roof - .022], [wt * .55, roof + .012], [0, roof + .025]] });
  }
  const pillar = (cFront + cRear) / 2 - .12;
  const skin = loft(cab, (i, j) => {
    const x = cab[i].z, roofZone = s.roof && cab[i].roof > peak - .1;
    if (roofZone && j >= 3) return 0;                                 // roof panel
    if (j === 3 && s.roof) return 0;                                  // roof rail
    if (Math.abs(x - pillar) < .05 && j >= 1) return 0;               // centre pillar
    return 1;
  });
  chassis.add(new THREE.Mesh(skin, [mats.paint, mats.glass]));
  if (!s.roof) {
    for (const x of [-.36, .36]) { chassis.add(box(.42, .5, .16, mats.trim, x, .93, -.55), box(.3, .16, .14, mats.trim, x, 1.2, -.6)); }
    chassis.add(box(1.5, .05, 1.0, mats.trim, 0, lerpTable(s.body, -.4, 1) + .035, -.3));
  }

  const nose = lerpTable(s.body, front, 2), tailW = lerpTable(s.body, rear, 2);
  const yF = lerpTable(s.body, front - .06, 1), yR = lerpTable(s.body, rear + .06, 1);
  for (const x of [-1, 1]) {
    const hl = box(nose * .28, .06, .06, mats.head, x * nose * .6, yF - .07, front - .012); hl.rotation.y = x * .16; chassis.add(hl);
    const tl = box(tailW * .5, .085, .05, mats.tail, x * tailW * .55, yR - .09, rear + .004); chassis.add(tl);
    const mx = x * (lerpTable(s.body, cFront - .25, 2) + .08), my = lerpTable(s.body, cFront - .25, 1) + .09;
    chassis.add(box(.17, .09, .11, mats.paint, mx, my, cFront - .28), box(.12, .04, .05, mats.trim, mx - x * .1, my - .04, cFront - .26));
    chassis.add(new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .14, 14).rotateX(Math.PI / 2), mats.rim));
    chassis.children[chassis.children.length - 1].position.set(x * tailW * .5, s.base + .2, rear + .02);
    for (const a of axles) chassis.add(box(.06, s.r * 1.5, arch * 1.9, mats.trim, x * (lerpTable(s.body, a, 2) - .38), s.r + .08, a));
  }
  chassis.add(box(nose * 1.05, .14, .05, mats.trim, 0, s.base + .24, front - .02), box(nose * 1.3, .05, .1, mats.trim, 0, s.base + .13, front - .09));
  chassis.add(box(tailW * 1.6, .14, .1, mats.trim, 0, s.base + .17, rear + .04));
  chassis.add(box(.52, .115, .02, std({ color: 0xf2c200, roughness: .4 }), 0, yR - .27, rear - .012));
  chassis.add(box(.5, .11, .02, std({ color: 0xf4f4f0, roughness: .4 }), 0, s.base + .34, front - .004));
  if (car.body === 'supercar') for (const x of [-1, 1]) chassis.add(box(.04, .22, .5, mats.trim, x * lerpTable(s.body, -1.1, 2), .66, -1.1));
  chassis.traverse(o => { o.castShadow = true; });
  root.add(chassis);

  for (const [sx, z, isFront] of [[-1, axles[0], true], [1, axles[0], true], [-1, axles[1], false], [1, axles[1], false]]) {
    const pivot = new THREE.Group(), spin = makeWheel(s.r, mats);
    pivot.add(spin);
    pivot.position.set(sx * (lerpTable(s.body, z, 2) - .13), s.r, z);
    pivot.traverse(o => { o.castShadow = true; });
    root.add(pivot);
    wheels.push({ pivot, spin, front: isFront, r: s.r });
  }
  return { root, chassis, wheels };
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
      <button data-a="close">EXIT</button><button data-a="cam">CAMERA</button><button data-a="skip">SKIP</button></div></div>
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
  let runners, order, slowest, world;
  el.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'close') close();
    if (a === 'next') { close(); next.go(); }
    if (!runners) return;
    if (a === 'cam') { manual = (Math.max(manual, -1) + 1) % 4; first = true; }
    if (a === 'skip' && !finished) clock = slowest + 1.3;
    if (a === 'again') { $('.pwr-end').style.display = 'none'; finished = false; clock = -4; first = true; shot = -1; runners.forEach(r => { r.d = 0; }); }
  });
  addEventListener('resize', resize); addEventListener('keydown', key);

  const camPos = new THREE.Vector3(), look = new THREE.Vector3(), prev = new THREE.Vector3(), roadside = new THREE.Vector3();

  function place(r) {
    const s = at(r.run, clock); r.v = s.v;
    const u = ((s.d / LENGTH) % 1 + 1) % 1;
    const p = track.getPointAt(u), t = track.getTangentAt(u), n = sideways(t);
    r.pos = p.addScaledVector(n, r.lane); r.pos.y += .05; r.tan = t; r.u = u;
    const m = r.model;
    m.root.position.copy(r.pos);
    m.root.rotation.set(-Math.asin(clamp(t.y, -1, 1)), Math.atan2(t.x, t.z), 0, 'YXZ');
    const t2 = track.getTangentAt((u + 7 / LENGTH) % 1);
    const turn = t.x * t2.z - t.z * t2.x;          // which way the road bends
    const accel = (at(r.run, clock + .15).v - r.v) / .15;
    m.chassis.rotation.z += (clamp(-turn * (r.v / 40) * .3, -.045, .045) - m.chassis.rotation.z) * .15;
    m.chassis.rotation.x += (clamp(-accel * .003, -.03, .03) - m.chassis.rotation.x) * .15;
    const moved = s.d - r.d; r.d = s.d;
    for (const w of m.wheels) {
      w.spin.rotation.x += moved / w.r;
      if (w.front) w.pivot.rotation.y = clamp(-turn * 2, -.4, .4);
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
    if (which === 1) { want.copy(me.pos).addScaledVector(side, me.lane > 0 ? 4.6 : -4.6).addScaledVector(fwd, narrow ? 7.5 : 5).addScaledVector(up, .75); fov = 50; }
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
    runners.forEach(place);
    const me = runners[0];
    director(me, dt);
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
      row.querySelector('small').textContent = order[i].who;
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
      return { ...e, i, model, run: simulate(e.car), lane: LANES[i], d: 0, v: 0 };
    });
    order = [...runners].sort((a, b) => a.run.time - b.run.time);
    slowest = order[order.length - 1].run.time;
    if (!window.__pwrManual) raf = requestAnimationFrame(loop);
    // lets an automated test jump to any moment
    window.__pwrSeek = (t, cam = -1) => { cancelAnimationFrame(raf); manual = cam; first = true; clock = t - .4; for (let i = 0; i < 8; i++) frame(.05); };
  }, 60);
}
