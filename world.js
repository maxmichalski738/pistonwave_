// PISTONWAVE courses. Each day's brief picks where the race happens: the French coast, a race circuit,
// a supermarket car park, a motorway full of traffic, or a country road (with or without snow).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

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
export let track, LENGTH, SAMPLES;
export const N = 800;
const SEA = -7;
const flat = v => new THREE.Vector3(v.x, 0, v.z).normalize();
export const sideways = t => new THREE.Vector3(t.z, 0, -t.x).normalize();
function roadDistance(x, z) {
  let best = 1e12, y = 0;
  for (const p of SAMPLES) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; y = p.y; } }
  return { d: Math.sqrt(best), y };
}
const coastHeight = (x, z) => 3 + 9 * smooth(-40, 340, x) + 2.6 * Math.sin(z / 85) * smooth(-20, 90, x);
const hillHeight = (x, z) => 6 + 4 * Math.sin(x / 70) + 3.5 * Math.cos(z / 55 + 1);
const level = () => 0;

// ---------- where each brief races ----------
const MOODS = {
  day:      { low: [.66, .74, .83], high: [.09, .26, .62], ground: [.22, .2, .16], glow: 1, cloud: .85, stars: 0, fog: 0xa9bdd4, hemi: [0xcfe0ff, 0x6d5a3c, .55], sun: [0xfff0d8, 3], exposure: .92, lamp: [-.55, .42, .5] },
  sunset:   { low: [.95, .5, .28], high: [.16, .14, .42], ground: [.2, .13, .12], glow: 1.8, cloud: .6, stars: 0, fog: 0xc98a7a, hemi: [0xffc9a0, 0x4a3550, .6], sun: [0xffa860, 2.6], exposure: .95, lamp: [-.75, .16, .5] },
  overcast: { low: [.68, .71, .74], high: [.38, .43, .5], ground: [.2, .2, .2], glow: .1, cloud: 1, stars: 0, fog: 0xb4bcc4, hemi: [0xe6edf5, 0x55524a, 1.15], sun: [0xe8eef5, 1.4], exposure: .92, lamp: [-.3, .7, .4] },
  night:    { low: [.07, .05, .16], high: [.004, .006, .025], ground: [.02, .02, .03], glow: 0, cloud: .08, stars: 1, fog: 0x0d0a22, hemi: [0x9aa8ff, 0x403050, 1.35], sun: [0xc4ccff, 1.6], exposure: 1.18, lamp: [-.4, .55, .5] }
};
const LAYOUTS = {
  coast: { height: coastHeight, half: 5.1, pts: [[0, 0], [-8, 110], [4, 210], [55, 272], [130, 280], [188, 232], [176, 160], [225, 108], [305, 100],
    [348, 30], [312, -55], [218, -62], [166, -20], [110, -56], [100, -135], [38, -172], [-6, -105]] },
  circuit: { height: level, half: 5.6, pts: [[0, 0], [0, 130], [20, 175], [70, 185], [105, 150], [95, 100], [130, 70], [185, 95], [225, 60], [215, -10], [160, -40], [110, -20], [70, -55], [75, -110], [40, -135], [5, -105]] },
  carpark: { height: level, half: 2.6, pts: [[0, 0], [0, 48], [8, 62], [24, 62], [32, 48], [32, 4], [40, -10], [56, -10], [64, 4], [64, 56], [74, 70], [90, 66], [96, 50], [96, -28], [86, -42], [20, -44], [4, -34]] },
  motorway: { height: level, half: 7.2, pts: [[0, 0], [0, 180], [8, 320], [60, 420], [160, 455], [255, 405], [285, 300], [270, 150], [285, 0], [265, -135], [180, -205], [75, -190], [12, -110]] },
  country: { height: hillHeight, half: 3.6, pts: [[0, 0], [6, 70], [-22, 130], [4, 190], [70, 196], [104, 150], [150, 166], [196, 132], [180, 70], [120, 56], [118, 8], [166, -24], [150, -84], [82, -92], [50, -58], [14, -78], [-12, -48]] }
};
const PLACES = {
  riviera: ['coast', 'day', 'THE SOUTH OF FRANCE'], riviera_eve: ['coast', 'sunset', 'THE COAST AT SUNSET'],
  circuit: ['circuit', 'day', 'TRACK DAY'], carpark: ['carpark', 'day', 'THE SUPERMARKET CAR PARK'],
  motorway: ['motorway', 'day', 'MOTORWAY DASH'], motorway_night: ['motorway', 'night', 'MIDNIGHT MOTORWAY'],
  broad: ['country', 'overcast', 'THE B-ROAD'], snow: ['country', 'overcast', 'SNOW STAGE', true]
};
const THEMES = {
  'THE LOTTERY WIN': ['riviera_eve'], 'BANGER BUDGET': ['broad'], 'THE PURIST': ['broad'], 'SENSIBLE SHOES': ['carpark', 'circuit'],
  'MIDNIGHT RUN': ['motorway_night'], 'THE TRACK WEAPON': ['circuit'], 'THE SLEEPER': ['carpark', 'motorway'], 'FIRST CAR FEVER': ['carpark'],
  'THE INHERITANCE': ['riviera'], 'WEEKEND WARRIOR': ['motorway', 'circuit'], 'GARAGE QUEEN': ['riviera_eve'], 'THE IMPULSE BUY': ['broad'],
  'RETIREMENT REWARD': ['riviera_eve'], 'PROJECT CAR': ['broad'], 'GRAND TOURER': ['riviera'], 'MOTORSPORT MONDAY': ['circuit'],
  'THE GUMBALL RACER': ['motorway'], 'SKINT SUNDAY': ['carpark'], 'THE DAILY DRIVER': ['motorway', 'carpark'], 'AWD ONLY': ['snow']
};
export const legsFor = title => THEMES[title] || ['riviera'];

// Lays out the road for one leg and works out the racing line and how hard it bends.
export function makeCourse(name) {
  const [layout, mood, label, snow] = PLACES[name], def = LAYOUTS[layout];
  track = new THREE.CatmullRomCurve3(def.pts.map(([x, z]) => new THREE.Vector3(x, def.height(x, z), z)), true, 'centripetal');
  track.arcLengthDivisions = 2000;
  LENGTH = track.getLength();
  SAMPLES = Array.from({ length: 480 }, (_, i) => track.getPointAt(i / 480));
  const DS = LENGTH / N, HALF = def.half - (layout === 'carpark' ? .9 : layout === 'country' ? 1 : .2);
  const centre = Array.from({ length: N }, (_, i) => {
    const p = track.getPointAt(i / N), n = sideways(track.getTangentAt(i / N));
    return { x: p.x, z: p.z, nx: n.x, nz: n.z };
  });
  // the racing line: the widest, smoothest way round inside the road
  const off = new Float32Array(N), P = i => { const k = ((i % N) + N) % N, c = centre[k]; return [c.x + c.nx * off[k], c.z + c.nz * off[k]]; };
  for (const step of [32, 16, 8, 4, 2, 1]) {
    for (let pass = 0; pass < 260; pass++) for (let i = 0; i < N; i += step) {
      const a = P(i - 2 * step), b = P(i - step), c = P(i + step), d = P(i + 2 * step), k = centre[i];
      const tx = (4 * (b[0] + c[0]) - a[0] - d[0]) / 6, tz = (4 * (b[1] + c[1]) - a[1] - d[1]) / 6;
      off[i] = clamp((tx - k.x) * k.nx + (tz - k.z) * k.nz, -HALF, HALF);
    }
    const half = step >> 1;                      // fill in the points between before going finer
    if (half) for (let i = 0; i < N; i += step) off[(i + half) % N] = (off[i] + off[(i + step) % N]) / 2;
  }
  const curvature = Array.from({ length: N }, (_, i) => {
    const Q = k => P((k + N) % N);
    const a = Q(i - 4), b = Q(i), c = Q(i + 4);
    const h1 = Math.atan2(b[0] - a[0], b[1] - a[1]), h2 = Math.atan2(c[0] - b[0], c[1] - b[1]);
    return Math.abs(Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1)) / (4 * DS));
  });
  // slower traffic to weave through on the motorway: one vehicle every 60 m or so, so there is always a gap
  const traffic = [];
  if (layout === 'motorway') {
    const rnd = seeded(77), lanes = [-5.25, -1.75, 1.75, 5.25];
    let last = -1;
    for (let d = 70; d < LENGTH - 420; d += 58 + rnd() * 22) {
      let lane = (rnd() * 4) | 0; if (lane === last) lane = (lane + 1) % 4; last = lane;
      traffic.push({ d, off: lanes[lane], kind: rnd() < .22 ? 'lorry' : rnd() < .4 ? 'van' : 'car', colour: (rnd() * 6) | 0 });
    }
  }
  const course = {
    name, label, layout, snow: !!snow, length: LENGTH, ds: DS, curvature, half: def.half, limit: HALF + (layout === 'motorway' ? .2 : .5),
    grip: snow ? .62 : mood === 'overcast' ? .92 : 1,
    lanes: layout === 'carpark' ? [0, -1.2, 1.2, -.6, .6] : layout === 'country' ? [0, -2, 2, -1, 1] : [0, -2.5, 2.5, -5, 5],
    traffic, trafficSpeed: 24, path: track,
    line: d => { const x = (((d / DS) % N) + N) % N, k = x | 0; return off[k] + (off[(k + 1) % N] - off[k]) * (x - k); },
    floor: null, build: null, sunDir: new THREE.Vector3(...MOODS[mood].lamp).normalize()
  };
  course.build = (scene, renderer) => {
    SUN.copy(course.sunDir);
    const worlds = { coast: coastWorld, circuit: circuitWorld, carpark: carparkWorld, motorway: motorwayWorld, country: countryWorld };
    const world = worlds[layout](scene, renderer, MOODS[mood], course);
    course.floor = world.floor || (p => { const r = roadDistance(p.x, p.z); return layout === 'coast' ? (r.d < 14 ? r.y : landHeight(p.x, p.z).h) : r.y; });
    return world;
  };
  return course;
}

function lighting(scene, renderer, mood) {
  const envScene = new THREE.Scene(); envScene.add(skyMesh(50, mood));
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(envScene);
  scene.environment = env.texture;
  pmrem.dispose();
  envScene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  renderer.toneMappingExposure = mood.exposure;
  const sky = skyMesh(2600, mood); scene.add(sky);
  scene.fog = new THREE.Fog(mood.fog, mood === MOODS.night ? 90 : 220, mood === MOODS.night ? 900 : 1500);
  scene.add(new THREE.HemisphereLight(...mood.hemi));
  const sun = new THREE.DirectionalLight(...mood.sun);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 200 });
  scene.add(sun, sun.target);
  return { sun, sky, env };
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
function skyMesh(radius, mood = MOODS.day) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN }, low: { value: new THREE.Color(...mood.low) }, high: { value: new THREE.Color(...mood.high) }, glow: { value: mood.glow }, cloud: { value: mood.cloud }, stars: { value: mood.stars }, ground: { value: new THREE.Color(...mood.ground) } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 sun, low, high, ground; uniform float glow, cloud, stars; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.03; a*=0.5; } return s; }
      void main(){
        vec3 v = normalize(d); float up = max(v.y, 0.0);
        vec3 col = mix(low, high, pow(up, 0.55));
        float s = max(dot(v, sun), 0.0);
        col += vec3(1.0,0.78,0.5) * (pow(s, 8.0)*0.22 + pow(s, 900.0)*6.0) * glow;
        col += vec3(step(0.9965, h(floor(v.xz / (v.y + 0.4) * 240.0)))) * stars * smoothstep(0.05, 0.3, v.y);
        float c = fbm(v.xz / (v.y + 0.18) * 1.6);
        col = mix(col, vec3(1.0,0.97,0.93), smoothstep(0.5,0.8,c) * smoothstep(0.02,0.25,v.y) * cloud);
        if (v.y < 0.0) col = mix(col, ground, smoothstep(0.0,-0.15,v.y));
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
function coastWorld(scene, renderer, mood) {
  const lights = lighting(scene, renderer, mood);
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
  gate(scene, 9.9);
  return { ...lights, update: dt => { ripples.offset.x += dt * .006; ripples.offset.y += dt * .004; } };
}
function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}
function gate(scene, w) {
  const cells = Math.min(24, Math.floor(w * 1.3 / .52));
  // start / finish arch and line
  const p = track.getPointAt(0), t = track.getTangentAt(0), gate = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: 0x20232a, metalness: .6, roughness: .4 });
  for (const x of [-w, w]) gate.add(box(.45, 6.4, .45, frame, x, 3.2, 0));
  const sign = new THREE.MeshStandardMaterial({ map: texture(512, (x, s) => {
    x.fillStyle = '#14001f'; x.fillRect(0, 0, s, s);
    x.fillStyle = '#ffe600'; x.font = 'bold 56px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.save(); x.translate(s / 2, s / 2); x.scale(1, 8.5); x.fillText('PISTONWAVE', 0, 0); x.restore();
  }), roughness: .6 });
  gate.add(box(w * 2 + .4, 1.5, .4, sign, 0, 6.2, 0));
  for (let i = 0; i < cells; i++) for (let j = 0; j < 2; j++)
    gate.add(box(.52, .02, .52, new THREE.MeshStandardMaterial({ color: (i + j) % 2 ? 0x111111 : 0xeeeeee }), (i - (cells - 1) / 2) * .52, .08, j * .52));
  gate.position.copy(p); gate.rotation.y = Math.atan2(t.x, t.z);
  gate.children.slice(0, 3).forEach(o => { o.castShadow = true; });
  scene.add(gate);
}

// ---------- shared scenery pieces ----------
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o });
const glowing = color => new THREE.MeshBasicMaterial({ color });
function instances(scene, geo, mat, spots, { shadow = false, colours } = {}) {
  const inst = new THREE.InstancedMesh(geo, mat, spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
  spots.forEach(([x, y, z, turn = 0, sx = 1, sy = sx, sz = sx, colour], i) => {
    q.setFromAxisAngle(up, turn);
    inst.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz)));
    if (colours) inst.setColorAt(i, c.set(colours[colour ?? 0]));
  });
  inst.castShadow = shadow; inst.receiveShadow = true;
  scene.add(inst);
  return inst;
}
function ground(scene, colour, spread, height, seed = 11, size = 1800) {
  const g = new THREE.PlaneGeometry(size, size, 220, 220).rotateX(-Math.PI / 2);
  g.translate(120, 0, 60);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const map = texture(256, speckle(colour, spread, seed), 260, 260);
  const mesh = new THREE.Mesh(g, std(0xffffff, { map, roughness: 1 }));
  mesh.receiveShadow = true;
  scene.add(mesh);
}
// points beside the road, every so often, on one side or both
function beside(every, distance, sides = [-1, 1]) {
  const out = [];
  for (let d = 0; d < LENGTH; d += every) {
    const u = d / LENGTH, p = track.getPointAt(u), t = track.getTangentAt(u), n = sideways(t);
    for (const s of sides) {
      const x = p.x + n.x * distance * s, z = p.z + n.z * distance * s;
      if (roadDistance(x, z).d > distance - 1) out.push({ x, y: p.y, z, turn: Math.atan2(t.x, t.z), s, d });
    }
  }
  return out;
}
function scatter(count, box, clear, seed, accept = () => true) {
  const rnd = seeded(seed), out = [];
  for (let tries = 0; out.length < count && tries < count * 12; tries++) {
    const x = box[0] + rnd() * (box[1] - box[0]), z = box[2] + rnd() * (box[3] - box[2]);
    if (roadDistance(x, z).d > clear && accept(x, z)) out.push([x, z, .7 + rnd() * .8, rnd() * 6.3, rnd()]);
  }
  return out;
}
function trees(scene, spots, height, colour) {
  instances(scene, new THREE.CylinderGeometry(.22, .34, 3, 6), std(0x5a3f2c), spots.map(([x, z, s]) => [x, height(x, z) + 1.4 * s, z, 0, s]), { shadow: true });
  instances(scene, lumpy(2.4, 2, .95, .55, 5), std(colour, { roughness: 1 }), spots.map(([x, z, s, turn]) => [x, height(x, z) + 4.3 * s, z, turn, s]), { shadow: true });
}
function signBoard(text, w, h, back, ink) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
  const x = c.getContext('2d');
  x.fillStyle = back; x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = ink; x.lineWidth = 10; x.strokeRect(14, 14, c.width - 28, c.height - 28);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `bold ${Math.min(c.height * .55, 1500 / text.length)}px sans-serif`; x.fillText(text, c.width / 2, c.height / 2, c.width - 60);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: .7, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .25, side: THREE.DoubleSide }));
}
function tarmacRoad(scene, half, shade = 74) {
  const map = texture(256, (x, s) => {
    speckle([shade, shade - 1, shade], 44, 3)(x, s);
    for (const u of [.2, .36, .64, .8]) { x.fillStyle = 'rgba(20,20,22,.16)'; x.fillRect(u * s - 11, 0, 22, s); }
  });
  scene.add(ribbon(-half, half, .04, std(0xffffff, { map, roughness: .82 })));
}

// a small, cheap car for parked rows and traffic
const PARKED = [0xc3c9d1, 0x24272e, 0x8d1f27, 0x21468b, 0xe9e7e0, 0x3d6b58];
function simpleCars(cars, scene) {          // cars: [x, y, z, turn, colour, kind]
  const rounded = (w, h, d, r) => {
    const s = new THREE.Shape(), x = d / 2, y = h / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    const g = new THREE.ExtrudeGeometry(s, { depth: w - .16, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2, curveSegments: 5 });
    g.translate(0, 0, -(w - .16) / 2); g.rotateY(Math.PI / 2);
    return g;
  };
  const shapes = {
    car:   { body: [1.75, .62, 4.1, .26, .66, 0], top: [1.55, .52, 2.1, .24, 1.2, -.25], wheels: 1.3 },
    van:   { body: [1.95, 1.5, 4.8, .3, 1.15, 0], top: [1.8, .3, 3.2, .12, 2.0, -.4], wheels: 1.55 },
    lorry: { body: [2.45, 2.6, 9, .2, 2.25, -1.3], top: [2.4, 2.3, 2.4, .5, 1.75, 4.4], wheels: 4.1 }
  };
  const paint = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: .45 });
  const glass = std(0x10161d, { roughness: .12, metalness: .4 });
  const out = [];
  for (const [kind, def] of Object.entries(shapes)) {
    const list = cars.filter(c => (c[5] || 'car') === kind);
    if (!list.length) continue;
    const part = (geo, mat, lift, along, colours, side = 0) => {
      const inst = instances(scene, geo, mat, list.map(([x, y, z, turn, colour]) => {
        const fx = Math.sin(turn), fz = Math.cos(turn);
        return [x + fx * along + fz * side, y + lift, z + fz * along - fx * side, turn, 1, 1, 1, colour];
      }), { shadow: true, colours });
      out.push({ inst, list, lift, along, side });
      return inst;
    };
    const [w, h, d, r, lift, along] = def.body; part(rounded(w, h, d, r), paint, lift, along, PARKED);
    const [w2, h2, d2, r2, l2, a2] = def.top; part(rounded(w2, h2, d2, r2), kind === 'car' ? glass : paint, l2, a2, kind === 'car' ? undefined : PARKED);
    if (kind === 'car') part(rounded(1.5, .06, 1.35, .02), paint, 1.47, -.4, PARKED);
    else part(rounded(w2 + .04, .5, .08, .03), glass, l2 + .25, a2 + d2 / 2);
    const wheel = new THREE.CylinderGeometry(.34, .34, .24, 14).rotateZ(Math.PI / 2);
    for (const a of [-def.wheels, def.wheels]) for (const s of [-1, 1]) part(wheel, std(0x0c0c0e), .34, a, undefined, s * (w / 2 - .08));
    if (kind !== 'lorry') for (const s of [-1, 1]) {
      part(new THREE.BoxGeometry(.38, .14, .04), glowing(0xd81420), lift + .1, along - d / 2 - .07, undefined, s * w * .3);
      part(new THREE.BoxGeometry(.4, .14, .04), glowing(0xfff1c4), lift + .1, along + d / 2 + .07, undefined, s * w * .3);
    } else for (const s of [-1, 1]) part(new THREE.BoxGeometry(.4, .2, .04), glowing(0xd81420), 1.1, along - d / 2 - .07, undefined, s * .85);
  }
  // moves the whole set, for traffic
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  return () => {
    for (const { inst, list, lift, along, side } of out) {
      list.forEach(([x, y, z, turn], i) => {
        const fx = Math.sin(turn), fz = Math.cos(turn);
        q.setFromAxisAngle(up, turn);
        inst.setMatrixAt(i, m.compose(new THREE.Vector3(x + fx * along + fz * side, y + lift, z + fz * along - fx * side), q, one));
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.frustumCulled = false;
    }
  };
}

// ---------- the race circuit ----------
function circuitWorld(scene, renderer, mood) {
  const lights = lighting(scene, renderer, mood), flat0 = () => -.06;
  ground(scene, [86, 120, 52], 46, flat0);
  scene.add(ribbon(-11.5, -7, .0, std(0xffffff, { map: texture(128, speckle([176, 156, 112], 80, 5)) })), ribbon(7, 11.5, .0, std(0xffffff, { map: texture(128, speckle([176, 156, 112], 80, 6)) })));
  tarmacRoad(scene, 7, 66);
  scene.add(ribbon(-6.45, -6.2, .07, std(0xf2f2ee)), ribbon(6.2, 6.45, .07, std(0xf2f2ee)));
  // red and white kerbs
  for (const [a, b] of [[-7.7, -6.6], [6.6, 7.7]]) {
    scene.add(ribbon(a, b, .09, std(0xc81420), { dash: 6 }), ribbon(a, b, .085, std(0xf4f4f0)));
  }
  const tyres = beside(1.5, 12.6).map(p => [p.x, .35, p.z, 0, 1, 1, 1, (Math.floor(p.d / 6) % 3)]);
  instances(scene, new THREE.CylinderGeometry(.62, .62, .72, 10), std(0xffffff), tyres, { colours: [0x15151a, 0x15151a, 0xc81420] });
  // grandstands full of people along the main straight and the far side
  const stands = [[-18, 20, 1], [-18, 75, 1], [18, 40, -1], [155, 112, 0], [120, -52, 0]];
  const seats = [], rnd = seeded(12);
  for (const [cx, cz, face] of stands) {
    const along = face !== 0, len = 34;
    for (let row = 0; row < 7; row++) {
      const back = row * 1.1 * (face || 1) * -1, y = .6 + row * .7;
      const step = box(along ? 1.1 : len, y * 2, along ? len : 1.1, std(row % 2 ? 0x8f949c : 0x7b8089), cx + (along ? back : 0), 0, cz + (along ? 0 : back));
      step.castShadow = true; scene.add(step);
      for (let k = -len / 2 + .5; k < len / 2; k += .75)
        if (rnd() < .82) seats.push([cx + (along ? back : k), y + .42, cz + (along ? k : back), 0, 1, .8 + rnd() * .4, 1, (rnd() * 6) | 0]);
    }
    const roof = box(along ? 9 : len + 1, .25, along ? len + 1 : 9, std(0xd8202c), cx + (along ? -3.6 * face : 0), 7.4, cz + (along ? 0 : -3.6));
    roof.castShadow = true; scene.add(roof);
  }
  instances(scene, new THREE.BoxGeometry(.42, .8, .36), std(0xffffff), seats, { colours: [0xd8202c, 0x2458c8, 0xf2c200, 0xf4f4f4, 0x23252c, 0x2e9a5a] });
  // pit building and boards
  const pit = box(9, 5, 62, std(0xe6e8ec), 17, 2.5, 100); pit.castShadow = true; scene.add(pit);
  for (let i = 0; i < 8; i++) scene.add(box(.2, 3, 5.2, std(0x1c2028), 12.4, 1.5, 74 + i * 7.4));
  const boards = ['PISTONWAVE', 'PICK OF THE DAY', 'BUILD YOUR 3-CAR GARAGE'];
  beside(105, 13.8, [1]).forEach((p, i) => {
    const b = signBoard(boards[i % 3], 12, 2, i % 2 ? '#14001f' : '#ffe600', i % 2 ? '#ffe600' : '#14001f');
    b.position.set(p.x, 1.6, p.z); b.rotation.y = p.turn - Math.PI / 2; scene.add(b);
  });
  trees(scene, scatter(260, [-190, 420, -320, 380], 42, 4, (x, z) => !(x > -45 && x < 40 && z > -30 && z < 140)), flat0, 0x3f6b2c);
  gate(scene, 9.9);
  return { ...lights, update: () => {}, floor: () => 0 };
}

// ---------- the car park ----------
function carparkWorld(scene, renderer, mood, course) {
  const lights = lighting(scene, renderer, mood);
  ground(scene, [96, 122, 66], 40, () => -.12);
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(168, 180).rotateX(-Math.PI / 2), std(0xffffff, { map: texture(256, speckle([92, 92, 96], 36, 9), 30, 32) }));
  lot.position.set(48, -.02, 12); lot.receiveShadow = true; scene.add(lot);
  tarmacRoad(scene, course.half + .6, 64);
  const yellow = std(0xe8b800);
  scene.add(ribbon(-course.half - .5, -course.half - .3, .06, yellow), ribbon(course.half + .3, course.half + .5, .06, yellow));
  // rows of bays; most have a car in
  const lines = [], cars = [], rnd = seeded(31);
  for (let x = -31; x <= 127; x += 8) for (let z = -70; z <= 94; z += 2.8) {
    const clear = roadDistance(x, z).d;
    if (clear < course.half + 4) continue;
    lines.push([x, .012, z - 1.4, 0, 1]);
    if (rnd() < .68) cars.push([x, 0, z, (rnd() < .5 ? 1 : -1) * Math.PI / 2, (rnd() * 6) | 0, 'car']);
  }
  instances(scene, new THREE.BoxGeometry(4.6, .01, .1), std(0xe8e8e4), lines);
  simpleCars(cars, scene);
  // the shop
  const shop = box(30, 10, 92, std(0xd9cdb8), 151, 5, 12); shop.castShadow = true; scene.add(shop);
  const front = box(1, 3.6, 80, std(0x1a2632, { roughness: .1, metalness: .5 }), 135.6, 1.8, 12); scene.add(front);
  const sign = signBoard('PISTONMART', 34, 4.6, '#c81420', '#ffffff'); sign.position.set(135.4, 7.4, 12); sign.rotation.y = -Math.PI / 2; scene.add(sign);
  // lamp posts and cones round the course
  const posts = [];
  for (let x = -27; x <= 130; x += 24) for (let z = -60; z <= 90; z += 30) if (roadDistance(x, z).d > course.half + 1.4) posts.push([x, 3.6, z]);
  instances(scene, new THREE.CylinderGeometry(.09, .13, 7.2, 8), std(0x4a4f58), posts);
  instances(scene, new THREE.BoxGeometry(.9, .2, .5), glowing(0xfff3c8), posts.map(([x, , z]) => [x, 7.25, z]));
  const cones = beside(7, course.half + 1.05);
  instances(scene, new THREE.ConeGeometry(.26, .7, 10), std(0xff6a00), cones.map(p => [p.x, .35, p.z]));
  trees(scene, scatter(90, [-120, 260, -190, 210], 30, 8, (x, z) => x < -40 || x > 172 || z < -82 || z > 106), () => -.1, 0x4c7a34);
  gate(scene, 4.6);
  return { ...lights, update: () => {}, floor: () => 0 };
}

// ---------- the motorway ----------
function motorwayWorld(scene, renderer, mood, course) {
  const lights = lighting(scene, renderer, mood), night = mood === MOODS.night;
  ground(scene, night ? [30, 40, 34] : [98, 128, 62], 34, (x, z) => -.1 + Math.max(0, roadDistance(x, z).d - 40) * .03 * (1 + fbm(x / 90, z / 90) * 2));
  scene.add(ribbon(-10.2, -8, .01, std(0x6d6f74)), ribbon(8, 10.2, .01, std(0x6d6f74)));
  tarmacRoad(scene, 8, night ? 58 : 76);
  const white = std(0xf0efe8, night ? { emissive: 0x555550 } : {});
  scene.add(ribbon(-7.2, -7.0, .07, white), ribbon(7.0, 7.2, .07, white));
  for (const x of [-3.5, 0, 3.5]) scene.add(ribbon(x - .07, x + .07, .07, white, { dash: 8 }));
  // crash barriers
  for (const s of [-10.4, 10.4]) {
    const rail = ribbon(s - .08, s + .08, .75, std(0xc6ccd3, { metalness: .7, roughness: .35 }));
    scene.add(rail, ribbon(s - .06, s + .06, .48, std(0x9aa1a9, { metalness: .6 })));
  }
  instances(scene, new THREE.BoxGeometry(.14, .8, .14), std(0x8d949c), beside(4, 10.4).map(p => [p.x, .4, p.z, p.turn]));
  // lamp posts
  const lamps = beside(night ? 30 : 60, 11.4);
  instances(scene, new THREE.CylinderGeometry(.12, .18, 10, 8), std(0x5c636d), lamps.map(p => [p.x, 5, p.z]));
  instances(scene, new THREE.BoxGeometry(2.4, .2, .5), glowing(night ? 0xffd98a : 0xcfd3d8), lamps.map(p => [p.x - Math.cos(p.turn) * p.s * 1.1, 10, p.z + Math.sin(p.turn) * p.s * 1.1, p.turn]));
  if (night) {
    const pool = document.createElement('canvas'); pool.width = pool.height = 128;
    const g = pool.getContext('2d'), grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,205,120,.55)'); grad.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    const map = new THREE.CanvasTexture(pool); map.colorSpace = THREE.SRGBColorSpace;
    instances(scene, new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      lamps.map(p => [p.x - Math.cos(p.turn) * p.s * 5, .12, p.z + Math.sin(p.turn) * p.s * 5]));
  }
  // bridges with blue signs
  [['LONDON  M1', .16], ['SERVICES  1 MILE', .43], ['THE NORTH', .68], ['PISTONWAVE  J7', .9]].forEach(([text, u]) => {
    const p = track.getPointAt(u), t = track.getTangentAt(u), bridge = new THREE.Group();
    for (const x of [-12.6, 12.6]) bridge.add(box(1.2, 6.6, 1.2, std(0x9a958c), x, 3.3, 0));
    bridge.add(box(27, 1.1, 4.2, std(0xa8a298), 0, 7.1, 0));
    const sign = signBoard(text, 12, 2.8, '#0b4fa8', '#ffffff'); sign.position.set(-4, 7, -2.2); sign.rotation.y = Math.PI; bridge.add(sign);
    bridge.position.copy(p); bridge.rotation.y = Math.atan2(t.x, t.z); scene.add(bridge);
  });
  trees(scene, scatter(420, [-190, 470, -380, 620], 24, 6), () => -.1, night ? 0x1f3326 : 0x45702f);
  // the traffic
  const rows = course.traffic.map(c => [0, 0, 0, 0, c.colour, c.kind]);
  const move = simpleCars(rows, scene);
  const update = (dt, clock) => {
    course.traffic.forEach((c, i) => {
      const d = c.d + course.trafficSpeed * Math.max(0, clock), u = ((d / LENGTH) % 1 + 1) % 1;
      const p = track.getPointAt(u), t = track.getTangentAt(u), n = sideways(t);
      rows[i][0] = p.x + n.x * c.off; rows[i][1] = p.y + .05; rows[i][2] = p.z + n.z * c.off; rows[i][3] = Math.atan2(t.x, t.z);
    });
    move();
  };
  update(0, 0);
  gate(scene, 11.2);
  return { ...lights, update, floor: () => 0 };
}

// ---------- the country road, dry or under snow ----------
function countryWorld(scene, renderer, mood, course) {
  const lights = lighting(scene, renderer, mood), snow = course.snow;
  const height = (x, z) => {
    const r = roadDistance(x, z), away = smooth(8, 45, r.d);
    return THREE.MathUtils.lerp(r.y - .12, hillHeight(x, z) + (fbm(x / 90, z / 90) - .35) * 26 + 60 * smooth(170, 420, Math.hypot(x - 80, z - 50)) * fbm(x / 160 + 3, z / 160), away);
  };
  ground(scene, snow ? [228, 232, 240] : [92, 122, 54], snow ? 18 : 48, height);
  const verge = std(snow ? 0xdfe5ee : 0x6f7a44);
  scene.add(ribbon(-5.4, -3.8, .0, verge), ribbon(3.8, 5.4, .0, verge));
  tarmacRoad(scene, 3.9, snow ? 118 : 70);
  if (!snow) scene.add(ribbon(-.07, .07, .07, std(0xeeeee6), { dash: 8 }));
  // dry stone walls and hedges by turns, or marker poles in the snow
  const edge = beside(2.2, 6.2);
  const walls = edge.filter(p => Math.floor(p.d / 90) % 2 === 0), hedges = edge.filter(p => Math.floor(p.d / 90) % 2 === 1);
  instances(scene, new THREE.BoxGeometry(.6, .95, 2.35), std(snow ? 0xb9bec8 : 0x8b867a), walls.map(p => [p.x, p.y + .3, p.z, p.turn]), { shadow: true });
  instances(scene, lumpy(1.15, 1, .75, .5, 3), std(snow ? 0xc9d6dc : 0x3f5f2a), hedges.map(p => [p.x, p.y + .5, p.z, p.turn]), { shadow: true });
  if (snow) {
    const poles = beside(12, 4.6);
    instances(scene, new THREE.CylinderGeometry(.06, .06, 1.6, 6), std(0xd8202c), poles.map(p => [p.x, p.y + .8, p.z]));
    const flakes = new Float32Array(2400 * 3), rnd = seeded(14);
    for (let i = 0; i < flakes.length; i += 3) flakes.set([rnd() * 70 - 35, rnd() * 18, rnd() * 70 - 35], i);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(flakes, 3));
    const fall = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .11, transparent: true, opacity: .9 }));
    fall.frustumCulled = false; scene.add(fall);
    lights.flakes = fall;
  } else {
    const sheep = scatter(80, [-120, 300, -200, 310], 13, 19);
    instances(scene, lumpy(.62, 2, .72, .35, 2), std(0xece8dc), sheep.map(([x, z, , turn]) => [x, height(x, z) + .75, z, turn, 1, 1, 1.35]), { shadow: true });
    instances(scene, new THREE.SphereGeometry(.22, 8, 6), std(0x1d1b19), sheep.map(([x, z, , turn]) => [x + Math.sin(turn) * .85, height(x, z) + .92, z + Math.cos(turn) * .85]));
  }
  trees(scene, scatter(520, [-170, 340, -260, 370], 10.5, 2, (x, z) => noise(x / 40, z / 40) > .45), height, snow ? 0x8fa8a2 : 0x49702c);
  gate(scene, 6.2);
  const flakes = lights.flakes;
  return { ...lights, floor: p => Math.max(height(p.x, p.z), roadDistance(p.x, p.z).y),
    update: (dt, clock, at) => { if (flakes && at) { flakes.position.set(at.x, at.y - 2 - (clock * 2.2 % 6), at.z); } } };
}
