// The tabletop: a hand-made-looking model of the route, with die-cast cars driving on it.
import * as THREE from '/vendor/three.module.js';
import { makeCar } from './cars3d.js';
import * as T from './toys.js';
import { dress, cargo } from './landmarks.js';
import { makeSky, groundMaterial, contact, contacts, spray, shafts, mirror, look as worldLook } from './realism.js';
import { tiltShift } from './lens.js';
import { macroLens } from './dof.js';
import { puffGeometry, smokeMaterials, figure, fence, hayBale, logPile, marker, modelHouse } from './craft.js';
import { scenery, groundMaterialMini, resinMaterial, addDepth, weathered, clearView } from './mini.js';
import { buildYaris, fridgeLoad } from './yaris.js';
import { skyBackdrop, farLand } from './flora.js';
import { effects } from './fx.js';
import { TARMAC, makeBumps, roadMesh, waterMaterial, riverMesh, lakeMesh, halfWidth, laneOffset, setGround } from './ground.js';

const V = (x, z) => new THREE.Vector3(x, 0, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// a fine distance table: with three.js's default of 200 entries the car's speed visibly stutters on a long road
const curveFor = (roads, r) => Object.assign(new THREE.CatmullRomCurve3([...roads.head, ...roads[r], ...roads.tail].map(([x, z]) => V(x, z)), false, 'centripetal'), { arcLengthDivisions: 8000 });

let land_ = null;                       // the world being built
function raw(x, z) {
  if (land_.flat) return land_.rim ? smooth(60, 70, Math.abs(x)) * 7 + smooth(36, 46, -z) * 8 * (.6 + .4 * Math.sin(x * .13)) : 0;
  if (land_.peak) { const k = land_.peak, d = Math.hypot(x - k.x, z - k.z); let h = k.h * Math.pow(clamp(1 - d / k.r, 0, 1), 1.25) + Math.sin(x * .21) * Math.cos(z * .26) * .9 + Math.sin(x * .09 + z * .13) * .8;
    if (k.crater && d < k.crater) h -= (1 - d / k.crater) * k.h * .42; return h; }
  const g = (cx, cz, r, h) => h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
  let h = Math.sin(x * .19) * Math.cos(z * .23) * .7 + Math.sin(x * .07 + z * .11) * 1.1;
  h += g(-24, -10, 11, 11) + g(-33, -2, 7, 6) + g(-12, -16, 9, 8) + g(14, -26, 12, 9) + g(30, 28, 14, 8) + g(58, 14, 12, 7);
  h += smooth(10, 36, x) * 4.5;
  return h;
}
let riverPhase = 0;
let riverAt = null, noRiver = false;
const riverX = z => noRiver ? 1e4 : riverAt !== null ? riverAt : 1.5 + Math.sin(z * .11 + riverPhase) * 3;

export function createDiorama(canvas, theme) {
  riverPhase = theme.roads.phase; riverAt = theme.riverAt ?? null; noRiver = !!theme.noRiver; land_ = theme;
  const half = theme.riverHalf || 4;
  const drive = theme.drive === 'right' ? 1 : -1;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Sharpness is the dial: start crisp, never draw more than the screen needs, and turn it down if frames come slowly
  const STEPS = [1.5, 1.25, 1, .8]; let step = 0, tick = 0, slow = 16, settled = 0, stamp = 0;
  const ratio = () => Math.min(window.devicePixelRatio || 1, STEPS[step], Math.sqrt(2.4e6 / Math.max(1, canvas.clientWidth * canvas.clientHeight)));
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const lens = tiltShift(renderer); const macro = window.__toy ? macroLens(renderer) : null; let exposure = 1, moon = 0;
  const TOY = !!window.__toy;
  // die-cast paint needs something to reflect: a bright daylight set, blue above, pale horizon, warm ground, big soft lamps
  const studio = (() => { const room = new THREE.Scene();
    const dome = new THREE.SphereGeometry(60, 48, 24), P = dome.attributes.position, cols = [], c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const h = P.getY(i) / 60; if (h > 0) c.setRGB(1.05, 1.1, 1.15).lerp(new THREE.Color(.28, .46, .86), Math.min(1, h * 1.8)); else c.setRGB(.55, .52, .42).lerp(new THREE.Color(.16, .15, .09), Math.min(1, -h * 4)); cols.push(c.r, c.g, c.b); }
    dome.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); room.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    for (const [x, y, z, w, h, k] of [[-20, 28, 14, 16, 16, 7], [30, 12, -6, 6, 22, 2.6], [6, 10, 34, 30, 7, 1.8], [-30, 6, -12, 5, 16, 2]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k * .98, k * .95), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); room.add(p); }
    const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(room, .012).texture; pm.dispose(); return t; })();
  function diecast(m) {
    m.root.traverse(o => { if (!o.isMesh) return; for (const s of [].concat(o.material)) { if (!s.isMeshStandardMaterial) continue;
      s.envMap = studio; s.flatShading = false;
      if (s.clearcoat === 1) { s.roughness = .2; s.metalness = .55; s.envMapIntensity = 1.35; s.color.offsetHSL(0, .08, 0); }        // enamel
      else if (s.metalness > .55) { s.roughness = .14; s.envMapIntensity = 1.9; }                                                  // chrome
      else s.envMapIntensity = .8;
      s.needsUpdate = true; } });
    m.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m.root), size = box.getSize(new THREE.Vector3());
    const base = new THREE.Mesh(new THREE.BoxGeometry(size.x * .78, .16, size.z * .9), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: .45, envMap: studio }));
    base.position.set(0, .36, (box.max.z + box.min.z) / 2); m.chassis.add(base);
    for (const w of m.wheels) w.spin.scale.set(1.14, 1.05, 1.05);
  }
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a1f17); scene.fog = new THREE.Fog(0x2a1f17, 300, 620);
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, .5, 900);
  const heaven = makeSky(renderer, theme); if (window.__toy) heaven.horizon.set(0xc3d6e8); scene.environment = TOY ? studio : heaven.env; heaven.dome.visible = false; scene.add(heaven.dome);
  const backdrop = TOY ? skyBackdrop() : null; if (backdrop) { backdrop.visible = false; scene.add(backdrop); }
  const phone = Math.min(window.innerWidth, window.innerHeight) < 620;
  const hemi = new THREE.HemisphereLight(TOY ? 0xdce9ff : heaven.horizon.getHex(), TOY ? 0x8f8660 : 0x5a4634, .5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(TOY ? 0xfff0dc : worldLook(theme)[2], 2.3); sun.position.set(-50, 70, 35); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(TOY && !(Math.min(window.innerWidth, window.innerHeight) < 620) ? 4096 : 2048); Object.assign(sun.shadow.camera, { left: -85, right: 85, top: 65, bottom: -65, near: 10, far: 220 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .4; scene.add(sun);

  const curves = { ridge: curveFor(theme.roads, 'ridge'), lake: curveFor(theme.roads, 'lake') };
  // where each road meets the river
  const crossing = {};
  for (const [k, c] of Object.entries(curves)) { let best = 1e9; for (let i = 0; i <= 600; i++) { const u = .35 + i / 600 * .35, p = c.getPointAt(u), d = Math.abs(p.x - riverX(p.z)); if (d < best) { best = d; crossing[k] = u; } } if (noRiver) crossing[k] = .5; }
  setGround({ ...theme, crossing, heightAt: (x, z) => height(x, z) });
  const samples = [];
  for (const [k, c] of Object.entries(curves)) for (const p of c.getSpacedPoints(420)) {
    let y = raw(p.x, p.z) * .55 + .35;
    if (Math.abs(p.x - riverX(p.z)) < half) y = -.55;
    samples.push({ x: p.x, z: p.z, y, k });
  }
  // smooth the road heights so it never steps
  for (let pass = 0; pass < 30; pass++) for (let i = 1; i < samples.length - 1; i++) if (samples[i - 1].k === samples[i + 1].k) samples[i].y = (samples[i - 1].y + samples[i].y * 2 + samples[i + 1].y) / 4;
  // where the two routes are the same road, they are exactly the same road
  const ridgeS = samples.filter(s => s.k === 'ridge'), lakeS = samples.filter(s => s.k === 'lake');
  for (const s of lakeS) { let best = 1e9, y = 0; for (const q of ridgeS) { const d = (q.x - s.x) ** 2 + (q.z - s.z) ** 2; if (d < best) { best = d; y = q.y; } } s.gap = Math.sqrt(best); s.y = THREE.MathUtils.lerp(y, s.y, smooth(.6, 3, s.gap)); }
  const heights = { ridge: ridgeS.map(s => s.y), lake: lakeS.map(s => s.y) };
  const yAt = (route, u) => { const a = heights[route], k = clamp(u, 0, 1) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(k)); return a[i] + (a[i + 1] - a[i]) * (k - i); };
  const WATER = noRiver ? -30 : Math.min(...ridgeS.filter(s => Math.abs(s.x - riverX(s.z)) < half - 1).map(s => s.y), 0) + .4;
  const bumps = { ridge: makeBumps('ridge', curves.ridge.getLength(), rnd), lake: makeBumps('lake', curves.lake.getLength(), rnd) };

  // distance to the nearest road, from a coarse grid so a detailed landscape stays quick to build
  const cell = 8, grid = new Map(), key = (i, j) => i * 1000 + j;
  for (const s of samples) { const k = key(Math.floor(s.x / cell), Math.floor(s.z / cell)); (grid.get(k) || grid.set(k, []).get(k)).push(s); }
  const near = (x, z) => {
    const ci = Math.floor(x / cell), cj = Math.floor(z / cell); let best = 144, y = 0;
    for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) for (const s of grid.get(key(i, j)) || []) { const d = (s.x - x) ** 2 + (s.z - z) ** 2; if (d < best) { best = d; y = s.y; } }
    return [Math.sqrt(best), y];
  };
  const lake = theme.id === 'jungle' ? (x, z) => Math.hypot((x + 15) / 1.25, z - 24) : () => 99;
  const noise = (x, z) => Math.sin(x * 1.3 + Math.sin(z * .9) * 2) * Math.sin(z * 1.1 + Math.sin(x * .7) * 2);
  function height(x, z) {
    let h = raw(x, z) + noise(x, z) * .12;
    const l = lake(x, z); if (l < 13) h = THREE.MathUtils.lerp(-2.2, h, smooth(8, 13, l));
    const rv = Math.abs(x - riverX(z));
    if (rv < half + 3) h = Math.max(h, THREE.MathUtils.lerp(WATER + .5, h, smooth(half, half + 3, rv)));
    const [d, y] = near(x, z); if (d < 9) h = THREE.MathUtils.lerp(y - (window.__toy ? .17 : .3), h, smooth(3.3, 8.5, d));
    if (rv < half) h = Math.min(h, THREE.MathUtils.lerp(WATER - (window.__toy ? .72 : 1.1), h, smooth(half - 2.1, half, rv)));
    return h;
  }

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .95, flatShading: true, ...o });
  const add = (geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; scene.add(o); return o; };

  // table
  const wc = document.createElement('canvas'); wc.width = 1024; wc.height = 512; const w = wc.getContext('2d');
  w.fillStyle = '#6a4327'; w.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 900; i++) { w.strokeStyle = `rgba(${rnd() > .5 ? '40,20,8' : '160,110,70'},${.08 + rnd() * .18})`; w.lineWidth = .5 + rnd() * 3; const y = rnd() * 512, x = rnd() * 900; w.beginPath(); w.moveTo(x, y); w.bezierCurveTo(x + 80, y + rnd() * 8 - 4, x + 180, y + rnd() * 8 - 4, x + 300, y); w.stroke(); }
  const wt = new THREE.CanvasTexture(wc); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 4); wt.colorSpace = THREE.SRGBColorSpace;
  const table = add(new THREE.PlaneGeometry(900, 700), new THREE.MeshStandardMaterial({ map: wt, roughness: .6 }), 0, -7.02, 0, false); table.rotation.x = -Math.PI / 2;

  // land
  const X0 = -70, X1 = 70, Z0 = -45, Z1 = 47, NX = 300, NZ = 200;
  const pos = [], col = [], idx = [], C = new THREE.Color();
  const tint = new THREE.Color(), uvs = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = X0 + (X1 - X0) * i / NX, z = Z0 + (Z1 - Z0) * j / NZ, y = height(x, z), [d] = near(x, z);
    pos.push(x, y, z); uvs.push(x / 9, z / 9);
    // blend the regions into each other instead of hard stripes
    C.set(theme.land[0]).lerp(tint.set(theme.land[1]), smooth(-46, -32, x)).lerp(tint.set(theme.land[2]), smooth(2, 14, x)).lerp(tint.set(theme.land[3]), smooth(24, 36, x));
    const patchy = noise(x * .23, z * .19); C.lerp(tint.set(theme.patch[patchy > 0 ? 0 : 1]), Math.abs(patchy) * .45);
    if (x > 4 && x < 36 && d < 9) C.lerp(tint.set(theme.earth), smooth(9, 3, d) * smooth(4, 10, x));
    else if (d < 4.6) C.lerp(tint.set(theme.verge[x < -34 ? 0 : 1]), smooth(4.6, 2.6, d) * .8);
    if (y > 5.5) C.lerp(tint.set(theme.high), smooth(5.5, 8.5, y));
    if (theme.snowline && y > theme.snowline) C.lerp(tint.set(0xf6f8fb), smooth(theme.snowline, theme.snowline + 1.4, y));
    if (TOY && y > 5 && !theme.snowline && !theme.lava) C.lerp(tint.set(noise(x * .37, z * .41) > 0 ? 0x66772e : 0x7a5c38), smooth(5, 7, y) * .85);
    if (TOY && theme.id === 'mountain') C.lerp(tint.set(0xf1f4fa), clamp(.58 + noise(x * .19, z * .23) * .75 + noise(x * .9, z * .8) * .14, 0, .95) * (d < 3 ? .75 : 1));     // flocked snow with rock showing through
    if (TOY && theme.id === 'salt') C.lerp(tint.set(0xf3efe4), .7);
    const bank = Math.min(lake(x, z) - 11.2, Math.abs(x - riverX(z)) - (half - 1.1));
    if (theme.grid && d > 3.4 && (Math.abs(((x + 700) % 9) - 4.5) > 3.7 || Math.abs(((z + 700) % 9) - 4.5) > 3.7)) C.set(0x55585d);
    if (theme.runway && d < 7) C.lerp(tint.set(0x7d7f80), smooth(7, 5.5, d));
    if (theme.lava) { const v = Math.abs(Math.sin(x * .17 + Math.sin(z * .11) * 3) + Math.sin(z * .14 + x * .05) * .5); if (v < .09 && d > 4.5 && Math.hypot(x - theme.peak.x, z - theme.peak.z) < theme.peak.r * .8) C.set(v < .045 ? 0xffa12a : 0xd2400f); }
    if (bank < 1.2) C.lerp(tint.set(0xbda376), smooth(1.2, 0, bank)).lerp(tint.set(0x5f5138), smooth(0, -1.4, bank));
    C.offsetHSL(0, 0, (rnd() - .5) * .05 + noise(x * 2.1, z * 1.7) * .018); if (TOY) { C.offsetHSL(0, .02, .025); C.lerp(tint.set(0x9a7248), smooth(5, 3, d) * .5); } col.push(C.r, C.g, C.b);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); }
  const land = new THREE.BufferGeometry(); land.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); land.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); land.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); land.setIndex(idx); land.computeVertexNormals();
  const grain = document.createElement('canvas'); grain.width = grain.height = 256; { const g = grain.getContext('2d'); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { const v = rnd() > .5 ? 255 : 120; g.fillStyle = `rgba(${v},${v},${v},${.15 + rnd() * .4})`; g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2.5, 1 + rnd() * 5); } }
  const grainT = new THREE.CanvasTexture(grain); grainT.wrapS = grainT.wrapT = THREE.RepeatWrapping; grainT.anisotropy = 8;
  add(land, TOY ? groundMaterialMini() : groundMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, map: grainT, bumpMap: grainT, roughness: .94, envMapIntensity: .55, color: 0xffffff }), theme), 0, 0, 0, true);
  const colourAt = (x, z) => { const i = Math.round(clamp((x - X0) / (X1 - X0), 0, 1) * NX), j = Math.round(clamp((z - Z0) / (Z1 - Z0), 0, 1) * NZ), k = (j * (NX + 1) + i) * 3; return new THREE.Color(col[k], col[k + 1], col[k + 2]); };
  let beyond = null;
  // cut edges of the model, in layers like a school geography model
  const edge = (pts) => { for (const [lo, hi, colr] of [[-7, -5, 0x4a2f1d], [-5, -3, 0x7b4a2a], [-3, null, 0xa9763f]]) { const p = [], id = []; pts.forEach(([x, z], i) => { const top = height(x, z); p.push(x, Math.min(lo, top), z, x, hi === null ? top : Math.min(hi, top), z); if (i) { const a = (i - 1) * 2; id.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); add(g, mat(colr, { side: THREE.DoubleSide }), 0, 0, 0, false); } };
  const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  edge(line(NX, t => [X0 + (X1 - X0) * t, Z1])); edge(line(NX, t => [X0 + (X1 - X0) * t, Z0])); edge(line(NZ, t => [X0, Z0 + (Z1 - Z0) * t])); edge(line(NZ, t => [X1, Z0 + (Z1 - Z0) * t]));

  // water
  const water = TOY ? resinMaterial(studio) : waterMaterial();
  if (!TOY) { water.uniforms.deep.value.set(theme.waterColour[0]); water.uniforms.shallow.value.set(theme.waterColour[1]); }
  if (theme.id === 'jungle') { const lm = lakeMesh(water); lm.position.set(-15, -.95, 24); lm.scale.x = 1.25; scene.add(lm); if (TOY) addDepth(lm, height); }
  if (!noRiver) { const rm = riverMesh(riverX, Z0, Z1, TOY ? half : half - .5, WATER, water); scene.add(rm); if (TOY) addDepth(rm, height); }
  if (theme.peak?.crater) { const k = theme.peak, glow = new THREE.Mesh(new THREE.CircleGeometry(k.crater * .55, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff6a18 })); glow.position.set(k.x, height(k.x, k.z) + .5, k.z); scene.add(glow); const l = new THREE.PointLight(0xff6a20, 220, 40, 1.6); l.position.copy(glow.position).y += 3; scene.add(l); }

  // roads
  const roadRnd = rnd;
  const lakeAll = curves.lake.getSpacedPoints(900);
  roadMesh(scene, 'ridge', curves.ridge, yAt, bumps.ridge.bump, () => true, roadRnd, undefined, (x, z) => ridgeS.length && lakeAll.some(q => { const d = (q.x - x) ** 2 + (q.z - z) ** 2; return d < 6.2 && !ridgeS.some(r => (r.x - q.x) ** 2 + (r.z - q.z) ** 2 < 1.2); }));
  roadMesh(scene, 'lake', curves.lake, yAt, bumps.lake.bump, p => { let best = 1e9; for (let i = 0; i < ridgeS.length; i += 2) { const q = ridgeS[i]; best = Math.min(best, (q.x - p.x) ** 2 + (q.z - p.z) ** 2); } return best > 1.2; }, roadRnd, p => ridgeS.some(q => (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < 30));
  // the stones the wheels actually ride over, and loose ones along the verges
  const rockGeo = new THREE.IcosahedronGeometry(1, 1); { const p = rockGeo.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 7) * Math.cos(p.getZ(i) * 5 + p.getY(i) * 9) * .22; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } rockGeo.computeVertexNormals(); }
  { const spots = [];
    for (const k of ['ridge', 'lake']) { const c = curves[k], len = c.getLength();
      const put = (s, lat, sx, sy, sz, under) => { const u = s / len; if (u <= 0 || u >= 1) return; const p = c.getPointAt(u), t = c.getTangentAt(u); if (k === 'lake' && near(p.x, p.z)[0] < .3 && u < .2) return; spots.push([p.x - t.z * lat, yAt(k, u) + bumps[k].bump(u, lat) - under, p.z + t.x * lat, sx, sy, sz, Math.atan2(t.x, t.z)]); };
      for (const st of bumps[k].stones) { put(st.s, st.lat, .34, .15, .42, .09); put(st.s + .45, st.lat + .2, .13, .09, .14, .02); put(st.s - .4, st.lat - .22, .1, .08, .12, .01); }
      for (let s = len * .22; s < len; s += .7) { const side = rnd() > .5 ? 1 : -1, r = .07 + rnd() * rnd() * .26; put(s, side * (halfWidth(k, s / len) - .15 + rnd() * .7), r, r * .7, r, 0); }
    }
    const inst = new THREE.InstancedMesh(rockGeo, mat(0xffffff), spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    spots.forEach(([x, y, z, sx, sy, sz, a], i) => { inst.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set((rnd() - .5) * .3, a + rnd(), (rnd() - .5) * .3)), new THREE.Vector3(sx, sy, sz))); inst.setColorAt(i, C.set([0x8f8377, 0xa4907a, 0x776a60, 0xb29a7c][i % 4])); });
    inst.castShadow = inst.receiveShadow = true; if (!TOY) scene.add(inst);
    // boulders in the river beside the ford, with the water breaking round them
    for (let i = 0; !noRiver && i < (TOY ? 12 : 46); i++) { const z = -22 + rnd() * 40, x = riverX(z) + (rnd() - .5) * 5.4; if (near(x, z)[0] < 3.2) continue; const r = .2 + rnd() * rnd() * .8; const o = add(rockGeo, mat([0x6f665c, 0x84786a][i % 2]), x, WATER - r * .25, z); o.scale.set(r, r * .7, r * 1.2); o.rotation.y = rnd() * 3; }
  }

  // trees, rocks, buildings
  const free = (x, z, gap) => near(x, z)[0] > gap && lake(x, z) > 13 && Math.abs(x - riverX(z)) > 4;
  const leafy = (list, n = 9) => { const out = []; for (const [x, y, z, r] of list) { out.push([x, y, z, r * .86]); for (let i = 0; i < n; i++) { const a = rnd() * 6.3, b = Math.acos(rnd() * 2 - 1); out.push([x + Math.sin(b) * Math.cos(a) * r * .92, y + Math.cos(b) * r * .8, z + Math.sin(b) * Math.sin(a) * r * .92, r * (.2 + rnd() * .16)]); } } return out; };
  // foam trees: each crown is a clump of blobs, the way model-railway trees are made
  const blob = (list) => { const parts = leafy(list).map(([x, y, z, r]) => new THREE.IcosahedronGeometry(r, r > .5 ? 1 : 0).translate(x, y, z)); const n = parts.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(n * 3); let i = 0; for (const g of parts) { const p = g.attributes.position; for (let k = 0; k < p.count; k++) pos.set([p.getX(k) + (rnd() - .5) * .22, p.getY(k) + (rnd() - .5) * .22, p.getZ(k) + (rnd() - .5) * .22], i + k * 3); i += p.count * 3; } const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.computeVertexNormals(); return out; };
  const crowns = {
    round: blob([[0, 2.3, 0, 1.0], [.7, 2.0, .2, .7], [-.6, 2.1, -.3, .75], [.1, 3.0, -.1, .65], [-.2, 1.9, .65, .65]]),
    pine: blob([[0, 1.6, 0, .95], [0, 2.4, 0, .75], [0, 3.1, 0, .55], [0, 3.65, 0, .32]]),
    flat: blob([[0, 2.4, 0, .75], [1.0, 2.5, .2, .65], [-1.0, 2.5, -.1, .7], [.3, 2.55, -.9, .6], [-.3, 2.55, .9, .6]]).scale(1, .55, 1).translate(0, 1.1, 0)
  };
  const forest = (n, x0, x1, z0, z1, kind, leaf) => {
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .22, 2.3, 6), mat(0x6a4426), n);
    const top = new THREE.InstancedMesh(crowns[kind], mat(0xffffff), n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); let c = 0;
    for (let tries = 0; c < n && tries < n * 6; tries++) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (!free(x, z, 6.6)) continue;
      const s = .65 + rnd() * .7, y = height(x, z); q.setFromAxisAngle(up, rnd() * 6);
      trunk.setMatrixAt(c, m.compose(new THREE.Vector3(x, y + 1.0 * s, z), q, new THREE.Vector3(s, s, s)));
      top.setMatrixAt(c, m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)));
      top.setColorAt(c, C.set(leaf).offsetHSL((rnd() - .5) * .07, 0, (rnd() - .5) * .14)); c++;
    }
    for (const o of [trunk, top]) { o.count = c; o.castShadow = o.receiveShadow = true; scene.add(o); }
  };
  const trees = [];
  if (!TOY) for (const f of theme.forests) forest(...f);
  else { const kit = scenery({ scene, theme, height, near, samples, free, riverX, noRiver, lake, WATER, bumps, curves, yAt, halfWidth, solids: trees }); beyond = farLand({ x0: X0, x1: X1, z0: Z0, z1: Z1, height, colourAt, kit }); beyond.visible = false; scene.add(beyond); }
  // clumps of grass blades, low bushes and reeds along the water
  const clumpGeo = (n, h, spread, w) => { const p = []; for (let i = 0; i < n; i++) { const a = rnd() * 6.3, d = rnd() * spread, x = Math.cos(a) * d, z = Math.sin(a) * d, lean = .15 + rnd() * .35, hh = h * (.6 + rnd() * .6), tx = x + Math.cos(a) * hh * lean, tz = z + Math.sin(a) * hh * lean, sx = -Math.sin(a) * w, sz = Math.cos(a) * w; p.push(x - sx, 0, z - sz, x + sx, 0, z + sz, tx, hh, tz); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); return g; };
  const scatter = (geo, n, gap, colour, scale, where) => {
    const inst = new THREE.InstancedMesh(geo, mat(0xffffff, { side: THREE.DoubleSide }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); let c = 0;
    for (let i = 0; i < n * 8 && c < n; i++) { const [x, z] = where(); if (near(x, z)[0] < gap) continue; const y = height(x, z); if (y < -1.3) continue; const s = scale * (.6 + rnd() * .8); inst.setMatrixAt(c, m.compose(new THREE.Vector3(x, y - .03, z), q.setFromAxisAngle(up, rnd() * 6), new THREE.Vector3(s, s, s))); inst.setColorAt(c, C.set(colour(x, z)).offsetHSL((rnd() - .5) * .04, 0, (rnd() - .5) * .12)); c++; }
    inst.count = c; inst.receiveShadow = true; if (!TOY) scene.add(inst);
  };
  const anywhere = () => [-68 + rnd() * 136, -44 + rnd() * 89], roadside = () => { const s = samples[Math.floor(rnd() * samples.length)], a = rnd() * 6.3, d = 3 + rnd() * 6; return [s.x + Math.cos(a) * d, s.z + Math.sin(a) * d]; };
  const grassCol = x => theme.grass[x > 26 ? 2 : x > -38 ? 1 : 0];
  const clump = clumpGeo(16, .55, .3, .035);
  const sparse = theme.flat && !theme.runway ? .04 : theme.lava || theme.grid ? .12 : 1;
  scatter(clump, Math.round(3200 * sparse), 3.4, grassCol, 1, anywhere); scatter(clump, Math.round(2600 * sparse), 2.9, grassCol, .8, roadside);
  scatter(clumpGeo(26, 1.5, .35, .045), theme.bare ? 0 : 420, 3.2, () => theme.grass[2], 1, () => { if (rnd() < .5) { const z = -44 + rnd() * 89; return [riverX(z) + (rnd() > .5 ? 1 : -1) * (2.9 + rnd() * .8), z]; } const a = rnd() * 6.3; return [-15 + Math.cos(a) * 15 * (.98 + rnd() * .1), 24 + Math.sin(a) * 12 * (.98 + rnd() * .1)]; });
  const bush = blob([[0, .35, 0, .5], [.4, .25, .15, .34], [-.35, .28, -.1, .38]]);
  { const inst = new THREE.InstancedMesh(bush, mat(0xffffff), 320), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); let c = 0; for (let i = 0; i < (theme.flat && !theme.runway ? 0 : 3000) && c < (theme.lava || theme.grid ? 60 : 320); i++) { const [x, z] = i % 2 ? roadside() : anywhere(); if (!free(x, z, 4.4)) continue; const s = .6 + rnd() * .8; inst.setMatrixAt(c, m.compose(new THREE.Vector3(x, height(x, z) - .1, z), q.setFromAxisAngle(up, rnd() * 6), new THREE.Vector3(s, s, s))); inst.setColorAt(c, C.set(theme.bush[x > 26 ? 1 : 0]).offsetHSL((rnd() - .5) * .06, 0, (rnd() - .5) * .12)); c++; } inst.count = c; inst.castShadow = inst.receiveShadow = true; if (!TOY) scene.add(inst); }
  const fixed = new THREE.Group();
  const set = (obj, x, z, ry = 0, lift = 0) => { obj.position.set(x, height(x, z) + lift, z); obj.rotation.y = ry; fixed.add(obj); return obj; };
  for (let i = 0; i < (TOY || theme.flat || theme.bare && theme.grid ? 0 : 120); i++) { const x = -37 + rnd() * 32, z = -22 + rnd() * 36; if (!free(x, z, 5)) continue; const r = .25 + rnd() * rnd() * 1.6; const o = set(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), T.matte([0x8b7f72, 0x9a8d7c, 0x75695f][i % 3])), x, z, rnd() * 3, r * .4); o.rotation.x = rnd() * 3; }
  // the city: tin-roofed houses, shops with awnings, market stalls, people, palms
  const walls = theme.walls, roofs = theme.roofs, shops = [0xd8342a, 0x1656c4, 0x2c8a4a, 0xf08a12];
  const taken = [];
  const want_ = theme.blocks || (theme.id === 'jungle' ? 62 : theme.id === 'salt' || theme.id === 'airfield' ? 7 : 22);
  const start = curves.ridge.getPointAt(.04);
  for (let i = 0, made = 0; i < 3000 && made < want_; i++) {
    const [x, z] = theme.grid ? [-66 + Math.floor(rnd() * 15) * 9 + 1.5, -40 + Math.floor(rnd() * 10) * 9 + .5] : theme.id === 'jungle' ? [-68 + rnd() * 34, 4 + rnd() * 39] : [clamp(start.x + rnd() * 26 - 9, -68, 68), clamp(start.z + rnd() * 26 - 13, -42, 44)], w = 2.3 + rnd() * 1.5, d = 2.4 + rnd() * 1.6;
    if (!free(x, z, 6.4) || taken.some(([a, b]) => Math.hypot(a - x, b - z) < 4)) continue;
    const [dist] = near(x, z), tall = theme.grid ? rnd() * rnd() * 6 : rnd() > .84 ? 3.6 : rnd() * .9;
    set((TOY ? modelHouse : T.house)(walls[made % 7], roofs[made % 4], w, 1.7 + tall, d, dist < 11 ? shops[made % 4] : 0, theme.roof), x, z, (rnd() - .5) * .5 + (made % 2 ? 0 : Math.PI / 2)); taken.push([x, z]); made++;
  }
  const along = curves.ridge;
  for (let i = 0; i < 46; i++) {
    const u = theme.id === 'salt' ? .012 + rnd() * .05 : .012 + rnd() * .17, p = along.getPointAt(u), t = along.getTangentAt(u), side = (rnd() > .5 ? 1 : -1) * (i >= 40 ? 6.5 + rnd() : 4.2 + rnd() * 1.4), x = p.x - t.z * side, z = p.z + t.x * side;
    if (i < 10 && theme.stalls) set(T.stall(shops[i % 4]), x, z, Math.atan2(t.x, t.z));
    else if (i >= 10 && i < 40 && !TOY) set(T.person([0xe0512d, 0x1656c4, 0xf2b311, 0x2c8a4a, 0xf4f1e6, 0x9b2f8a][i % 6]), x, z, rnd() * 6);
    else if (theme.palms && !TOY) set(T.palm(), x, z, rnd() * 6);
  }
  for (let i = 0; i < 16; i++) { const a = rnd() * 6.3, x = -15 + Math.cos(a) * 17.5, z = 24 + Math.sin(a) * 14.5; if (!TOY && theme.palms && near(x, z)[0] > 6 && lake(x, z) > 12.5) set(T.palm(), x, z, rnd() * 6); }
  // wildlife
  for (const [x, z, r, k] of [[-27, 20, .8, 1.15], [-24, 17, 1.4, .7], [-31, -13, 2.2, 1]]) if (!TOY && theme.wildlife && near(x, z)[0] > 6) set(T.elephant(k), x, z, r);
  for (const [x, z, r] of [[-36, 5, 1.2], [-18, -9, -.7], [-22, -15, 2]]) if (!TOY && theme.wildlife && near(x, z)[0] > 6) set(T.giraffe(), x, z, r);
  const living = [];
  const float = (o, x, z, ry, y, sway) => { o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); living.push({ o, y, sway, phase: rnd() * 6, ry }); return o; };
  if (!TOY && theme.wildlife) { float(T.hippo(), -20, 26, 1, -1.05, .12); float(T.hippo(), -23, 23, 2.4, -1.15, .1); } if (!TOY) float(T.boat(), -11, 27, .8, -1.1, .08); if (!TOY) float(T.boat(0xc0392b), -14, 17, 2.6, -1.1, .08);
  const fordAt = z => ({ x: riverX(z), z });
  for (const [z, r] of [[-12, .4], [13, 2.8], [-22, -1]]) { const f = fordAt(z); if (theme.crocs && !TOY) float(T.croc(), f.x, f.z, r, WATER - .06, .04); }
  const propsFrom = scene.children.length; T.tableProps(scene, -7); const bench = scene.children.slice(propsFrom);
  // cotton-wool clouds on wires, because it is a model
  const clouds = [];
  if (TOY) { const skin = smokeMaterials(), puff = puffGeometry();
    for (const [x, y, z, k] of [[-46, 19, -34, 1.2], [6, 22, -44, 1], [44, 23, -30, 1.4]]) { const b = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(puff, skin); m.position.set((i - 2) * 1.7, rnd() * .9, rnd() * 1.6 - .8); m.scale.setScalar(1.6 + rnd() * 1.1); m.rotation.y = rnd() * 6; b.add(m); } b.position.set(x, y, z); b.scale.setScalar(k * .8); scene.add(b); clouds.push({ b, x }); } }
  else for (const [x, y, z, k] of [[-42, 17, -20, 1.3], [8, 19, -30, 1], [40, 21, 10, 1.6]]) { const g = new THREE.Group(); for (let i = 0; i < 9; i++) T.put(g, new THREE.IcosahedronGeometry(1.4 + rnd() * 1.4, 1), T.matte(0xf6f3ec), (i - 4) * 1.25, rnd() * 1.4, rnd() * 2.4 - 1.2); g.children.forEach(c => c.castShadow = false); const b = T.bake(g); b.children.forEach(c => c.castShadow = false); b.position.set(x, y, z); b.scale.setScalar(k * .8); scene.add(b); clouds.push({ b, x }); }

  // the spring
  const end = samples.filter(s => s.k === 'ridge').at(-1);
  if (theme.id === 'jungle') { const pool = add(new THREE.CircleGeometry(2.2, 24), water, 61.5, end.y + .2, -25, false); pool.rotation.x = -Math.PI / 2; }
  for (let i = 0; theme.id === 'jungle' && i < 11; i++) add(new THREE.DodecahedronGeometry(.55, 0), mat(0x776c60), 61.5 + Math.cos(i * .57) * 2.3, end.y + .3, -25 + Math.sin(i * .57) * 2.3);

  // paper flags naming each place
  const signs = [];
  function flag(text, x, z, h = 5.5) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#ffd21a'; g.fillRect(4, 4, 504, 120); g.strokeStyle = '#141414'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 108);
    g.fillStyle = '#141414'; g.font = 'italic 900 72px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68, 460);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const y = height(x, z);
    signs.push(add(new THREE.CylinderGeometry(.09, .09, h, 6), mat(0x6b4a2f), x, y + h / 2, z));
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.set(5.6, 1.4, 1); s.position.set(x, y + h + .6, z); scene.add(s); signs.push(s); return s;
  }
  // one flag at each beat of the route, set just off the road
  const beside = (route, u, off) => { const c = curves[route], p = c.getPointAt(u), t = c.getTangentAt(u); return [p.x - t.z * off, p.z + t.x * off]; };
  [['ridge', .03, 7], ['ridge', .33, -6, 4], ['lake', .33, 6, 4], ['ridge', crossing.ridge, -8], ['ridge', Math.min(.8, crossing.ridge + .15), 7], ['ridge', .985, -5, 7]].forEach(([r, u, o, h], i) => flag(theme.flags[i], ...beside(r, u, o), h));
  dress({ theme, scene, fixed, set, height, near, beside, curves, rnd, add, mat, WATER });
  // nothing solid may stand where a car will drive
  { const lanes = []; for (const k of ['ridge', 'lake']) { const cv = curves[k]; for (let i = 0; i <= 900; i++) { const u = i / 900, p = cv.getPointAt(u), t = cv.getTangentAt(u), l = laneOffset(u); lanes.push([p.x - t.z * l, p.z + t.x * l]); } }
    fixed.updateMatrixWorld(true);
    for (const o of [...fixed.children]) { const b = new THREE.Box3().setFromObject(o); if (lanes.some(([x, z]) => Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z)) < 1.15)) fixed.remove(o); } }
  // remember how tall everything is, so the camera can look over it rather than through it
  const solids = fixed.children.map(o => new THREE.Box3().setFromObject(o)).filter(b => b.max.y - b.min.y > .9).concat(trees);
  { const shade = contacts(fixed.children, height); shade.userData.set = true; scene.add(shade); }
  if (TOY && theme.forests) {                     // the dressing that makes it somebody's diorama
    let n = 0;
    const spot = (k, u, out, side) => { const c = curves[k], p = c.getPointAt(u), t = c.getTangentAt(u), lat = side * (halfWidth(k, u) + out); return { x: p.x - t.z * lat, z: p.z + t.x * lat, ry: Math.atan2(t.x, t.z), lat, t }; };
    const clearAt = (x, z, gap) => near(x, z)[0] > gap && lake(x, z) > 13.5 && Math.abs(x - riverX(z)) > 5;
    const stand = (obj, x, z, ry, s = 1, lift = 0) => { obj.position.set(x, height(x, z) + lift, z); obj.rotation.y = ry; obj.scale.setScalar(s); fixed.add(obj); };
    for (const k of ['ridge', 'lake']) { const c = curves[k], len = c.getLength();
      for (let d = len * .03, i = 0; d < len * .97; d += 3.3 + rnd() * 2.4, i++) {
        const u = d / len, side = rnd() > .5 ? 1 : -1, a = spot(k, u, 1.45, side);
        const kinds = { salt: [2, 5, 2, 5], city: [0, 5, 3, 5], airfield: [0, 1, 2, 0, 5], volcano: [2, 5, 0, 5], mountain: [0, 2, 3, 4, 5] }[theme.id] || [0, 1, 2, 3, 4, 5], kind = kinds[i % kinds.length];
        if (k === 'lake' && near(c.getPointAt(u).x, c.getPointAt(u).z)[0] < 6 && u < .4) continue;       // shared with the other road
        if (!clearAt(a.x, a.z, 3.2)) continue;
        if (kind === 0 || kind === 3) {                     // a stretch of fence with a few people behind it
          const L = 3.4 + rnd() * 3, ok = [0, .5, 1].every(f => { const b = spot(k, Math.min(1, u + f * L / len), 1.45, side); return clearAt(b.x, b.z, 3.2); }); if (!ok) continue;
          const b = spot(k, Math.min(1, u + L / len), 1.45, side), run = Math.hypot(b.x - a.x, b.z - a.z), f = fence(run, kind === 0), g = f.group, ry = Math.atan2(b.x - a.x, b.z - a.z);
          f.build(at => height(a.x + Math.sin(ry) * at, a.z + Math.cos(ry) * at)); g.position.set(a.x, 0, a.z); g.rotation.y = ry; fixed.add(g);
          if (kind === 0) for (let p = 0, many = 2 + (rnd() * 4 | 0); p < many; p++) { const q = spot(k, Math.min(1, u + (p + .3 + rnd() * .5) / many * L / len), 2.15 + rnd() * .9, side); if (clearAt(q.x, q.z, 3.5)) stand(figure(n++), q.x, q.z, Math.atan2(q.t.z * side, -q.t.x * side) + (rnd() - .5) * .9, 1.15 + rnd() * .15, -.02); }
        } else if (kind === 1) { for (let p = 0; p < 3; p++) { const q = spot(k, Math.min(1, u + p * .95 / len), 1.0 + rnd() * .25, side); if (clearAt(q.x, q.z, 2.9)) stand(hayBale(), q.x, q.z, q.ry + (rnd() - .5) * .5, 1.05); } }
        else if (kind === 2) { stand(marker(0), a.x, a.z, a.ry, 1.25); for (let p = 0; p < 2; p++) { const q = spot(k, Math.min(1, u + (p + 1.2) * 1.1 / len), .75, side); if (clearAt(q.x, q.z, 2.6)) stand(marker(1), q.x, q.z, q.ry, 1.1); } }
        else if (kind === 4) { const q = spot(k, u, 2.8, side); if (clearAt(q.x, q.z, 4.5)) stand(logPile(), q.x, q.z, q.ry + (rnd() - .5) * .4, 1.1); }
        else for (let p = 0, many = 1 + (rnd() * 3 | 0); p < many; p++) { const q = spot(k, Math.min(1, u + p * .8 / len), 1.2 + rnd() * .8, side); if (clearAt(q.x, q.z, 3)) stand(figure(n++), q.x, q.z, Math.atan2(q.t.z * side, -q.t.x * side) + (rnd() - .5), 1.15 + rnd() * .15, -.02); }
      } }
  }
  if (TOY && theme.grid) {                        // painted card pavement: kerb stones and slabs beside every street
    const box = new THREE.BoxGeometry(1, 1, 1), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), lay = [];
    for (const k of ['ridge', 'lake']) { const c = curves[k], len = c.getLength();
      for (let d = 0, i = 0; d < len; d += .62, i++) { const u = d / len, p = c.getPointAt(u), t = c.getTangentAt(u), hw = halfWidth(k, u);
        for (const side of [1, -1]) for (let row = 0; row < 4; row++) { const lat = side * (hw + (row ? .02 + row * .6 - .12 : .08)), x = p.x - t.z * lat, z = p.z + t.x * lat;
          if (near(x, z)[0] < Math.abs(lat) - .12) continue;
          lay.push({ x, z, y: yAt(k, u) + (row ? .04 : .09) - rnd() * .006, ry: Math.atan2(t.x, t.z), w: row ? .57 : .16, h: row ? .07 : .14, l: .59, c: row ? [0xaaa79f, 0xb6b2a9, 0x9f9c95][(i + row) % 3 === 0 ? 2 : rnd() * 2 | 0] : (i % 2 ? 0xd8d4ca : 0xc4c0b6) }); } } }
    const mesh = new THREE.InstancedMesh(box, weathered(new THREE.MeshStandardMaterial({ roughness: .92 }), [1.06, 1.03, .96]), lay.length);
    lay.forEach((o, i) => { mesh.setMatrixAt(i, m4.compose(new THREE.Vector3(o.x, o.y, o.z), q.setFromAxisAngle(up, o.ry), new THREE.Vector3(o.w, o.h, o.l))); mesh.setColorAt(i, col.set(o.c)); });
    mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  }
  if (TOY) { fixed.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    for (const o of fixed.children) { const b = new THREE.Box3().setFromObject(o), mid = b.getCenter(new THREE.Vector3()); o.userData.mid = [mid.x, mid.z]; o.userData.tall = b.max.y - b.min.y > 2; }
    scene.add(fixed); }
  else { const baked = T.bake(fixed); baked.userData.set = true; if (TOY) baked.traverse(o => { if (o.isMesh && !o.material.map) { o.material = o.material.clone(); o.material.flatShading = false; o.material.roughness = Math.max(.55, o.material.roughness ?? 1); o.material.color?.offsetHSL(0, -.18, -.05); weathered(o.material, [1.1, 1.0, .85]); } }); baked.position.set(0, 0, 0); scene.add(baked); }

  function vehicles() {
    const [a, b, c] = theme.traffic;
    return [T.minibus(a[0], a[1]), theme.bikes ? T.boda() : T.minibus(b[0], b[1]), T.bus(b[0], b[1]), T.minibus(c[0], c[1]), theme.bikes ? T.boda(0x2c8a4a) : T.truck(c[1], theme.id === 'jungle'), T.truck(a[1], theme.id === 'jungle')];
  }
  // traffic: all in the other lane, all one way, evenly spaced, so nothing ever drives through anything
  const LOOP = .216, traffic = vehicles().map((g, i) => {
    g.scale.setScalar(.82); g.userData = { u: i * LOOP / 6 }; scene.add(g); return g;
  });

  // ---------- cars ----------
  const cars = [];
  function spawn(car, colour, tag, load) {
    const cast = TOY && car.make === 'Toyota' && /^Yaris 1/.test(car.model), m = cast ? buildYaris() : makeCar(car, colour); if (!cast) m.root.traverse(o => { o.castShadow = true; }); if (TOY && !cast) diecast(m);
    const stuff = cast && load === 'fridge' ? fridgeLoad() : cargo(load); if (stuff) { const b = new THREE.Box3().setFromObject(m.root); stuff.position.set(0, cast ? 1.54 : b.max.y, cast ? -.35 : (b.max.z + b.min.z) / 2 - .25); stuff.scale.setScalar(.9); m.root.add(stuff); }
    const holder = new THREE.Group(); holder.add(m.root); holder.scale.setScalar(.9); scene.add(holder);
    if (!TOY) { const under = contact(2.9, 5.6); under.position.y = .05; holder.add(under); }
    let label = null;
    if (tag) { const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d'); g.fillStyle = tag === 'YOU' ? '#ff4d1c' : '#1743d6'; g.beginPath(); g.roundRect(4, 4, 248, 72, 36); g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = 'italic 900 48px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tag, 128, 42, 240); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; label = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); label.scale.set(2.0, .62, 1); label.position.y = 3.2; holder.add(label); if (TOY) label.visible = false; }
    const it = { holder, model: m, label, u: 0, side: 0, sink: 0, spin: 0, sag: 0, hop: 0, whirl: 0, bob: false, curve: curves.ridge, route: 'ridge', phys: null };
    cars.push(it); return it;
  }
  // a driver never holds a perfectly straight line: a gentle wander, only clear of town and its traffic
  const wander = u => .17 * clamp((u - .25) / .05, 0, 1) * (Math.sin(u * 137) * .65 + Math.sin(u * 61 + 1.3) * .35);
  const lateral = it => it.side && it.u < .235 ? drive * 3.3 : it.side + laneOffset(clamp(it.u, 0, 1)) + (it.side ? 0 : wander(clamp(it.u, 0, 1)));   // parked mates stay out of the traffic
  // how sharply the road turns over the next few metres (radians per metre, + towards the car's +x side)
  const headingAt = (curve, u) => { const t = curve.getTangentAt(clamp(u, 0, 1)); return Math.atan2(t.x, t.z); };
  const bend = (curve, u, from = 0, span = 3.2) => { const len = curve.getLength(); let d = headingAt(curve, u + (from + span) / len) - headingAt(curve, u + from / len); d = Math.atan2(Math.sin(d), Math.cos(d)); return d / span; };
  function place(it, moved = 0) {                   // where on the map it is; height and lean come from the springs
    const u = clamp(it.u, 0, 1), p = it.curve.getPointAt(u), lat = lateral(it), span = 4 / it.curve.getLength();
    // the lane sits off the centre line: average the direction over a car's length so bends join without a jerk
    const t = new THREE.Vector3(); for (let i = -4; i <= 4; i++) t.addScaledVector(it.curve.getTangentAt(clamp(u + i / 4 * span, 0, 1)), 5 - Math.abs(i)); t.normalize();
    const x = p.x - t.z * lat, z = p.z + t.x * lat, jumped = !it.phys || Math.hypot(it.holder.position.x - x, it.holder.position.z - z) > 2.5;
    it.holder.position.x = x; it.holder.position.z = z;
    // point where the car is actually going, wander included
    const len = it.curve.getLength(), du = 1 / len, drift = it.side ? 0 : Math.atan2(wander(u + du) - wander(u), 1);
    it.yawWant = Math.atan2(t.x, t.z) + it.spin + drift + (it.slip || 0); if (jumped) it.holder.rotation.set(0, it.yawWant, 0);
    it.odo = (it.odo || 0) + (jumped ? 0 : moved);
    it.kappa = bend(it.curve, u, -.8, 2.6);
    for (const w of it.model.wheels) if (w.home === undefined) w.home = w.pivot.position.y;
    if (jumped) { it.phys = null; suspend(it, 0); }
  }
  // put each tyre on the surface: find where the hub really is, then what is under that very spot
  const seatAt = new THREE.Vector3(), upAxis = new THREE.Vector3();
  function seat(it) {
    const len = it.curve.getLength(), p = it.curve.getPointAt(clamp(it.u, 0, 1)), t = it.curve.getTangentAt(clamp(it.u, 0, 1)), b = bumps[it.route].bump;
    it.holder.updateMatrixWorld(true);
    upAxis.set(0, 1, 0).transformDirection(it.model.root.matrixWorld);
    for (const w of it.model.wheels) {
      w.pivot.getWorldPosition(seatAt);
      const dx = seatAt.x - p.x, dz = seatAt.z - p.z, u = clamp(it.u + (dx * t.x + dz * t.z) / len, 0, 1), q = it.curve.getPointAt(u), tq = it.curve.getTangentAt(u);
      const lat = (seatAt.x - q.x) * -tq.z + (seatAt.z - q.z) * tq.x, half = halfWidth(it.route, u);
      const road = yAt(it.route, u) + b(u, clamp(lat, -half, half)) + .02, g = Math.abs(lat) < half + .25 ? road : height(seatAt.x, seatAt.z);
      const drop = g + w.r * it.holder.scale.x * .985 - seatAt.y;
      w.pivot.position.y = w.home + clamp(drop / (it.holder.scale.x * Math.max(.8, upAxis.y)), -.2, .2);
    }
  }
  // each wheel feels the ground under it; the body rides on soft springs above them
  function suspend(it, dt) {
    // wheels turn by the ground actually covered, measured where the car is drawn (the casting is scaled to .9)
    if (dt > 0 && it.last) { const dx = it.holder.position.x - it.last.x, dz = it.holder.position.z - it.last.z, d = Math.hypot(dx, dz), h = it.holder.rotation.y; if (d < 1.5) { const fwd = dx * Math.sin(h) + dz * Math.cos(h) < 0 ? -1 : 1; for (const w of it.model.wheels) w.spin.rotation.x += fwd * d / (w.r * it.holder.scale.x); } }
    (it.last || (it.last = {})).x = it.holder.position.x; it.last.z = it.holder.position.z;
    const S = .9, len = it.curve.getLength(), lat = lateral(it), b = bumps[it.route].bump, wheels = it.model.wheels;
    let front = 0, rear = 0, left = 0, right = 0, nf = 0, nr = 0, nl = 0, nx = 0, track = 1, wb = 2.4, zf = 0, zr = 0;
    const ground = wheels.map(w => {
      const wx = w.pivot.position.x, wz = w.pivot.position.z, u = clamp(it.u + wz * S / len, 0, 1), side = lat - wx * S;
      let g = yAt(it.route, u) + b(u, side) + .02;
      if (Math.abs(side) > halfWidth(it.route, u) + .3) { const p = it.curve.getPointAt(u), t = it.curve.getTangentAt(u); g = height(p.x - t.z * side, p.z + t.x * side); }
      if (wz > 0) { front += g; nf++; zf = wz; } else { rear += g; nr++; zr = wz; }
      if (wx > 0) { left += g; nl++; track = wx * 2; } else { right += g; nx++; }
      return g;
    });
    front /= nf || 1; rear /= nr || 1; left /= nl || 1; right /= nx || 1; wb = (zf - zr) || wb;
    const want = { y: (front + rear) / 2, p: Math.atan2(rear - front, wb * S), r: Math.atan2(left - right, track * S) * .8 };
    const q = it.phys || (it.phys = { y: want.y, p: want.p, r: want.r, vy: 0, vp: 0, vr: 0 });
    // weight transfer: the nose dips under braking, lifts pulling away, and the body leans out of bends
    if (dt > 0) {
      // the heading eases round (shortest way), so a corner in the data never shows as a flick
      const turn = Math.atan2(Math.sin(it.yawWant - it.holder.rotation.y), Math.cos(it.yawWant - it.holder.rotation.y));
      it.holder.rotation.y += it.whirl > 0 ? turn : turn * (1 - Math.exp(-dt * 14));
      for (let t = dt; t > 0; t -= .008) { const h = Math.min(.008, t); it.vs = (it.vs || 0) + (30 * ((it.sink || 0) - (it.sunk || 0)) - 11 * (it.vs || 0)) * h; it.sunk = (it.sunk || 0) + it.vs * h; }
      const v = clamp(((it.odo || 0) - (it.odoLast || 0)) / dt, -14, 14), was = it.v || 0;
      it.v = was + (v - was) * Math.min(1, dt * 7); it.odoLast = it.odo || 0;
      it.acc = (it.acc || 0) + (clamp((it.v - was) / dt, -12, 12) - (it.acc || 0)) * Math.min(1, dt * 6);
    }
    want.p += clamp(-(it.acc || 0) * .011, -.085, .085);
    want.r += clamp((it.kappa || 0) * (it.v || 0) * (it.v || 0) * .016, -.085, .085) + (it.slip || 0) * .25;
    // front wheels turn into the bend, and against a slide
    const lock = clamp(Math.atan(bend(it.curve, it.u, .4, 2.4) * 2.7) * 1.3 - (it.slip || 0) * 1.7, -.45, .45);
    it.steer = (it.steer || 0) + (lock - (it.steer || 0)) * Math.min(1, dt * 8);
    for (const w of wheels) if (w.front) w.pivot.rotation.y = it.steer;
    for (let left_ = dt; left_ > 0; left_ -= .016) { const h = Math.min(.016, left_);
      for (const [a, v, w, z] of [['y', 'vy', 11, .75], ['p', 'vp', 8, .7], ['r', 'vr', 7, .6]]) { q[v] += (w * w * (want[a] - q[a]) - 2 * z * w * q[v]) * h; q[a] += q[v] * h; }
    }
    it.clock = (it.clock || 0) + dt;
    const wobble = it.bob ? Math.sin(it.clock * 3.1) * .05 : 0;
    it.holder.position.y = q.y - (it.sunk || 0) + wobble + Math.sin((it.hop || 0) * Math.PI) * .6;
    it.model.root.rotation.set(q.p + (it.sag || 0) * .07, 0, q.r - (it.sag || 0) * .11 + (it.bob ? Math.sin(it.clock * 2.4) * .035 : 0), 'ZXY');
    wheels.forEach((w, i) => {                       // wheels move up and down inside their arches
      const body = q.y - w.pivot.position.z * S * Math.sin(q.p) + w.pivot.position.x * S * Math.sin(q.r);
      const travel = clamp((ground[i] - body) / S, -.09, .12);
      // the car model tips as one piece, so undo that tip for the wheel before adding its own travel
      w.pivot.position.y = w.home + travel + w.pivot.position.z * Math.sin(q.p) - w.pivot.position.x * Math.sin(q.r) + (q.y - it.holder.position.y) / S * 0;
      if (it.model.rigid) w.pivot.position.y = w.home;    });
    if (it.model.rigid) seat(it);
  }

  const fx = effects(scene, WATER);
  const wool = TOY ? (() => {
    const N = 70, mesh = new THREE.InstancedMesh(puffGeometry(), smokeMaterials(), N), bits = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), c = new THREE.Color(), at = new THREE.Vector3();
    mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; scene.add(mesh); let next = 0, gone = 0;
    for (let i = 0; i < N; i++) { bits.push({ age: 9, life: 1 }); mesh.setMatrixAt(i, m.makeScale(0, 0, 0)); mesh.setColorAt(i, c.set(0xffffff)); }
    return { clear() { for (const b of bits) b.age = 9; },
      step(dt, it) {
        if (it && it.wasWool) { const d = Math.hypot(it.holder.position.x - it.wasWool.x, it.holder.position.z - it.wasWool.z); if (d < 2) gone += d; }
        if (it) (it.wasWool || (it.wasWool = new THREE.Vector3())).copy(it.holder.position);
        while (gone > .55 && it) { gone -= .55;
          const loose = it.u > TARMAC[it.route], w = it.model.wheels.filter(w => !w.front)[next % 2], b = bits[next % N];
          at.set(w.pivot.position.x * 1.05, .14, w.pivot.position.z - w.r * 1.7); it.holder.localToWorld(at);
          Object.assign(b, { x: at.x + (rnd() - .5) * .3, y: at.y, z: at.z + (rnd() - .5) * .3, age: 0, life: .8 + rnd() * .7, s: (loose ? .34 : .2) + rnd() * .16, r: rnd() * 6, up: .2 + rnd() * .35 });
          mesh.setColorAt(next % N, c.set(loose ? 0xd9bd9a : 0xf4f3ef)); mesh.instanceColor.needsUpdate = true; next++; }
        bits.forEach((b, i) => { b.age += dt; const k = b.age / b.life;
          if (k >= 1) m.makeScale(0, 0, 0);
          else { const grow = Math.min(1, k * 4) * (1 - Math.max(0, k - .55) / .45) * (1 + k * .9), size = b.s * grow; m.compose(at.set(b.x, b.y + b.up * k, b.z), q.setFromEuler(e.set(b.r + k * .7, b.r * 2 + k, 0)), s.setScalar(size)); }
          mesh.setMatrixAt(i, m); });
        mesh.instanceMatrix.needsUpdate = true; } };
  })() : null;
  const R = 700, rainGeo = new THREE.BufferGeometry(), rp = new Float32Array(R * 6);
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const sky = { rain: [0xbfd4ee, .6, 30, .16, 1], snow: [0xffffff, .95, 5, .05, .09], dust: [0xe0a060, .55, 3, 1.3, .06] }[theme.weather];
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: sky[0], transparent: true, opacity: sky[1] })); rain.visible = false; rain.frustumCulled = false; scene.add(rain);
  const drops = Array.from({ length: R }, () => [rnd() * 40 - 20, rnd() * 20, rnd() * 40 - 20]);
  const lamp = new THREE.SpotLight(0xfff0c0, 0, 34, .55, .6, 1); scene.add(lamp, lamp.target);
  const fill = new THREE.PointLight(0x9db8ff, 0, 22, 1.2); scene.add(fill);
  const rope = new THREE.Mesh(new THREE.BufferGeometry(), T.enamel(0xf2c200)); rope.visible = false; rope.frustumCulled = false; scene.add(rope);
  const tie = (a, b) => { const p = a.clone().setY(a.y + .7), q = b.clone().setY(b.y + .7), m = p.clone().lerp(q, .5); m.y -= .35; rope.geometry.dispose(); rope.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p, m, q), 14, .07, 6); rope.visible = true; };

  let storm = 0, night = 0;
  const ORIGIN = new THREE.Vector3(); scene.add(sun.target);
  const DAY = new THREE.Color(0x2a1f17), NIGHT = new THREE.Color(0x070a14), DUSKFOG = new THREE.Color(0x0b1020);
  const wheelSpray = spray(scene, phone ? 500 : 1100), beams = shafts(scene, theme), still = mirror(renderer, scene, water, WATER, phone ? .35 : .5);
  const vP = new THREE.Vector3(), vV = new THREE.Vector3(), proj = new THREE.Vector3(); let speed = 0, chasing = false, lift = 0, hill = 0;
  const ray = new THREE.Ray(), hit = new THREE.Vector3(), from = new THREE.Vector3();
  function blocked(cam, car) {
    from.copy(car); from.y += 1; const d = from.distanceTo(cam); ray.origin.copy(from); ray.direction.copy(cam).sub(from).normalize();
    return solids.some(b => ray.intersectBox(b, hit) && hit.distanceTo(from) < d + 1) || [.3, .55, .8].some(t => height(from.x + (cam.x - from.x) * t, from.z + (cam.z - from.z) * t) > from.y + (cam.y - from.y) * t - .8);
  }
  const shaftStrength = { jungle: 1, coast: .5, mountain: .6, volcano: .45, salt: .3, airfield: .25, city: .15 }[theme.id] ?? .5;
  // dust, mud, water or snow thrown by each of the four wheels
  function throwUp(it, moving, dt) {
    if (TOY || moving < .12) return;                  // the model trails cotton wool instead
    const p = it.holder.position, u = clamp(it.u, 0, 1), loose = u > TARMAC[it.route], h = it.holder.rotation.y, fx_ = Math.sin(h), fz_ = Math.cos(h);
    const snow = theme.snowline && p.y > theme.snowline - 1, wetRoad = theme.weather === 'rain';
    const colour = snow ? 0xf4f8fc : loose ? (theme.id === 'jungle' || theme.id === 'coast' ? (wetRoad ? 0x6e4a30 : 0xb08a60) : new THREE.Color(theme.dirt).getHex()) : wetRoad ? 0xc9d6de : theme.id === 'salt' ? 0xf4efe2 : 0x9a968e;
    const rate = moving * dt * (loose || snow ? 70 : wetRoad ? 34 : 12) * (TOY ? .35 : 1);
    for (const w of it.model.wheels) {
      let n = Math.floor(rate) + (rnd() < rate % 1 ? 1 : 0);
      while (n--) {
        it.holder.localToWorld(vP.set(w.pivot.position.x * 1.04, .12, w.pivot.position.z - w.r * .9));
        const back = 1.2 + rnd() * 2.2 * moving, side = Math.sign(w.pivot.position.x) * (.2 + rnd() * .9);
        vV.set(-fx_ * back + fz_ * side, .5 + rnd() * 1.4, -fz_ * back - fx_ * side);
        if (loose && rnd() < .16) wheelSpray.emit(vP, vV.multiplyScalar(1.5), colour, .09 + rnd() * .08, .7, 11);
        else wheelSpray.emit(vP, vV, colour, (.2 + rnd() * .24) * (TOY ? .45 : 1), .55 + rnd() * .6, wetRoad && !loose ? 2.5 : -.2);
      }
    }
  }
  const look = new THREE.Vector3(0, 0, 0), want = new THREE.Vector3();
  camera.position.set(0, 100, 118);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(ratio()); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas);
  // get the drive's shaders ready while the brief is being read, so setting off doesn't stall
  setTimeout(() => { if (!renderer.compileAsync) return; const spare = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); renderer.setRenderTarget(spare); renderer.compileAsync(scene, camera).catch(() => {}); renderer.setRenderTarget(null); }, 300);

  const shift = { x: 0, y: 0, tx: 0, ty: 0 };
  // [angle from the car's nose, distance, height, lens, aim height, aim ahead, drift per second]
  const SHOTS = window.__toy
    ? { open: [2.35, 44, 28, 18, .5, 2.2, .012], dolly: [1.42, 32, 16, 18, .7, 1.2, .022], three: [.62, 33, 19, 18, .7, 1.0, -.016], wheel: [1.12, 25, 11.5, 18, .7, .8, .016],
        river: [.52, 32, 17, 18, .6, .8, .018], climb: [2.55, 33, 18, 18, .8, .8, -.018], track: [-1.5, 36, 21, 18, .7, 1.0, -.022], wide: [-.75, 48, 31, 18, .7, 2.0, .012], hero: [.55, 27, 13, 18, .8, .6, .022], stop: [1.0, 25, 12.5, 18, .7, .6, .014] }
    : {};
  let headAtCut = 0, azFix = 0, shotNow = null, shotAge = 0, lensFov = 27; const wasAt = new THREE.Vector3(), pull = new THREE.Vector3(), tmp = new THREE.Vector3();
  return {
    curves, spawn, place, scene, fx, tie, rope, crossing,
    bend: (curve, u) => Math.abs(bend(curve, u, .5, 5)),
    // everything solid and where it is, so it can be checked that nothing stands in the road
    survey: () => ({ fixed: fixed.children.map(o => { const b = new THREE.Box3().setFromObject(o); return [b.min.x, b.min.z, b.max.x, b.max.z]; }), traffic: traffic.map(t => [t.position.x, t.position.z]), WATER }),
    // slide the picture so the subject sits clear of on-screen panels (fractions of the view)
    offset(x, y) { shift.tx = x; shift.ty = y; },
    // a close-up of one car, for its collector card
    portrait(it) {
      const p = it.holder.position, h = it.holder.rotation.y - (it.spin || 0), keep = camera.position.clone(), fov = camera.fov;
      const hide = cars.filter(c => c !== it); hide.forEach(c => c.holder.visible = false);
      const labels = []; it.holder.traverse(o => { if (o.isSprite && o.visible) { o.visible = false; labels.push(o); } });
      const w = canvas.width, hh = canvas.height, aspect = w / hh, W = 640, H = 520;
      camera.clearViewOffset(); camera.fov = aspect < W / H ? 2 * Math.atan(Math.tan(15 * Math.PI / 180) * (W / H) / aspect) * 180 / Math.PI : 30; camera.updateProjectionMatrix();
      const dressing = scene.children.filter(o => o.visible && (o.isInstancedMesh || o.isSprite || (o.userData.set)));
      dressing.forEach(o => o.visible = false);
      let a = h + .75;
      camera.position.set(p.x + Math.sin(a) * 9.5, p.y + 4.2, p.z + Math.cos(a) * 9.5);
      camera.position.y = Math.max(camera.position.y, height(camera.position.x, camera.position.z) + 2.5);
      camera.lookAt(p.x, p.y + .8, p.z);
      renderer.shadowMap.needsUpdate = true;
      lens(scene, camera, { focus: .5, band: .22, exposure: Math.max(exposure, .95) });
      const out = document.createElement('canvas'); out.width = W; out.height = H;
      const cw = Math.min(w, hh * W / H), ch = cw * H / W;
      out.getContext('2d').drawImage(canvas, (w - cw) / 2, (hh - ch) / 2, cw, ch, 0, 0, W, H);
      camera.fov = fov; camera.updateProjectionMatrix(); camera.position.copy(keep);
      hide.forEach(c => c.holder.visible = true); labels.forEach(l => l.visible = true); dressing.forEach(o => o.visible = true);
      return out;
    },
    weather(s, n) { storm = s; night = window.__toy ? n * .45 : n; },
    remove(it) { fx.recover(it); scene.remove(it.holder); cars.splice(cars.indexOf(it), 1); },
    clear() { wool && wool.clear(); fx.reset(); for (const c of [...cars]) this.remove(c); rope.visible = false; this.weather(0, 0); },
    // focus = a car to follow, or null for the whole table; close = push in for a breakdown
    frame(dt, time, focus, close = false) {
      const k = 1 - Math.exp(-dt * 2.4), tall = camera.aspect < 1;
      let band = .1, fy = .5;
      if (focus) {
        const p = focus.holder.position, h = focus.holder.rotation.y - (focus.spin || 0);
        // a chase car just behind, drifting from one rear quarter to the other
        const a = h + (close ? .95 : Math.PI - .42 + Math.sin(time * .17) * .55), dist = (close ? 10.5 : 11.5) * (tall ? 1.5 : 1);
        want.set(p.x + Math.sin(a) * dist, p.y + (close ? 4.6 : 4.3) * (tall ? 1.35 : 1), p.z + Math.cos(a) * dist);
        const ahead = close ? 0 : 3.2;
        if (!TOY) { let up = 0; const probe = new THREE.Vector3(); while (up < 9 && blocked(probe.set(want.x, want.y + up, want.z), p)) up += 1.5; lift += (up - lift) * Math.min(1, dt * (up > lift ? 6 : 1.2)); want.y += lift; }
        if (!TOY) look.lerp(new THREE.Vector3(p.x + Math.sin(h) * ahead, p.y + (close ? 1.2 : 1.1), p.z + Math.cos(h) * ahead), 1 - Math.exp(-dt * 7));
        band = close ? .26 : .24; fy = .42;
      } else {
        const far = tall ? 1.55 : .92;
        want.set(Math.sin(time * .08) * 14, 92 * far, 118 * far); look.lerp(new THREE.Vector3(0, -6, 6), k); band = .12; fy = .52;
      }
      let cut = false;
      if (TOY && focus) {
        // a shot list, chosen by where the car is on the route, so it plays the same on every device
        const p = focus.holder.position, h = focus.holder.rotation.y - (focus.spin || 0), u = focus.u, x = crossing[focus.route];
        const S = close ? SHOTS.stop : u < .085 ? SHOTS.open : u < .19 ? SHOTS.dolly : u < x - .085 ? SHOTS.three : u < x - .035 ? SHOTS.wheel
          : u < x + .045 ? SHOTS.river : u < x + .12 ? SHOTS.climb : u < x + .2 ? SHOTS.track : u < .9 ? SHOTS.wide : SHOTS.hero;
        cut = S !== shotNow; shotNow = S; shotAge = cut ? 0 : shotAge + dt;
        if (cut) headAtCut = h;                       // the rig holds its bearing while the car steers
        if (!cut) { const moved = tmp.copy(p).sub(wasAt); if (moved.lengthSq() < 9) { camera.position.add(moved); look.add(moved); pull.add(moved); } }   // the rig travels with the model
        wasAt.copy(p);
        const [az, d, rise, fov, aim, ahead, dolly] = S, zoom = clamp(1.35 / camera.aspect, .82, 1.75), far = d * zoom, up = rise * zoom;
        if (cut) {
          // score each candidate angle by what stands between the lens and the model, over the whole shot
          const eye = new THREE.Vector3(), line = new THREE.Vector3(), c = new THREE.Vector3();
          const clutter = o => [-.14, 0, .14].reduce((sum, w) => {
            const b = headAtCut + az + o + w; eye.set(p.x + Math.sin(b) * far, p.y + up, p.z + Math.cos(b) * far); line.copy(p).sub(eye); const len = line.length(); line.divideScalar(len);
            for (const box of solids) { box.getCenter(c).sub(eye); const t = c.dot(line); if (t > 1 && t < len - 1.5 && c.addScaledVector(line, -t).length() < 1.2 + t * .2) sum += 1.5 - t / len; }
            return sum + (blocked(eye, p) ? 4 : 0);
          }, Math.abs(o) * .5);
          azFix = [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6].map(o => [clutter(o), o]).sort((a, b) => a[0] - b[0])[0][1];
        }
        const a = headAtCut + az + azFix + (shotAge - 2) * dolly;
        if (cut) {                                    // keep the sight line open for the whole length of this shot
          const curve = curves[focus.route], ends = [.085, .19, x - .085, x - .035, x + .045, x + .12, x + .2, .9, 1];
          const end = ends.find(v => v > u + .01) || 1, off = new THREE.Vector3(Math.sin(a) * far, up, Math.cos(a) * far);
          for (let i = 0; i < 6; i++) { const at = i ? curve.getPointAt(Math.min(1, u + (end - u) * i / 5)) : p, c = clearView.cars.value[i].set(at.x, (i ? height(at.x, at.z) : p.y) + .8, at.z); clearView.eyes.value[i].copy(c).add(off); }
          clearView.on.value = 1;
        }
        want.set(p.x + Math.sin(a) * far, p.y + up, p.z + Math.cos(a) * far);
        { let extra = 0; const probe = new THREE.Vector3(); while (extra < 14 && blocked(probe.set(want.x, want.y + extra, want.z), p)) extra += 1; lift = cut ? extra : lift + (extra - lift) * Math.min(1, dt * (extra > lift ? 5 : .8)); want.y += lift; }
        const to = new THREE.Vector3(p.x + Math.sin(h) * ahead, p.y + aim, p.z + Math.cos(h) * ahead);
        if (cut) { look.copy(to); pull.copy(to); } else look.lerp(to, 1 - Math.exp(-dt * 8));
        lensFov = fov;
      }
      if (!focus) clearView.on.value = 0;
      const chase = !!focus;
      if (chase !== chasing || chase && camera.position.distanceTo(want) > (TOY ? 70 : 24)) { camera.position.copy(want); if (chase) look.copy(focus.holder.position); chasing = chase; }
      if (cut) camera.position.copy(want); else camera.position.lerp(want, chase ? 1 - Math.exp(-dt * 4.5) : k);
      const fov = chase ? (TOY ? lensFov : 42) : 32, near = chase ? (TOY ? 1 : 5.6 * Math.min(1, camera.position.distanceTo(focus.holder.position) / 11)) : .5; if (camera.fov !== fov || Math.abs(camera.near - near) > .05) { camera.fov = fov; camera.near = near; camera.updateProjectionMatrix(); }
      const minY = height(camera.position.x, camera.position.z) + (TOY ? 1.1 : 2.6); if (focus && camera.position.y < minY) camera.position.y = minY;
      if (TOY && focus) {                        // never let a bank or a cone stand between the lens and the car
        const p = focus.holder.position, c = camera.position; let need = 0;
        for (let i = 1; i < 20; i++) { const f = i / 21, over = height(c.x + (p.x - c.x) * f, c.z + (p.z - c.z) * f) + .5 - (c.y + (p.y + .8 - c.y) * f); if (over > 0) need = Math.max(need, over / (1 - f)); }
        need = Math.min(need, 30); hill += (need - hill) * (need > hill || Math.abs(need - hill) > 8 ? Math.min(1, dt * 6) : Math.min(1, dt)); c.y += hill;
      }
      camera.lookAt(look);
      shift.x += (shift.tx - shift.x) * k; shift.y += (shift.ty - shift.y) * k;
      const vw = canvas.clientWidth || 1, vh = canvas.clientHeight || 1;
      camera.setViewOffset(vw, vh, shift.x * vw, shift.y * vh, vw, vh);
      fy += shift.y;
      for (const c of cars) {
        if (c.hop > 0) { c.hop = Math.max(0, c.hop - dt * 2.2); place(c); }
        if (c.whirl > 0) { c.whirl = Math.max(0, c.whirl - dt * .45); c.spin = (1 - c.whirl) * Math.PI * 4 * (c.whirl > 0 ? 1 : 0); place(c); if (rnd() < .9) fx.mark(c, .24, .7, 0x4a2010); if (rnd() < .7) fx.puff(c.holder.position, 0x8a3f1e, 4, { up: 4, out: 4, size: .15, life: .8, gravity: 13, solid: true }); if (c.whirl === 0) c.spin = -.5; place(c); }
        suspend(c, dt);
      }
      water.uniforms.time.value = time;
      { let moving = 0;
        if (focus && focus.lastPos) moving = Math.min(1, focus.lastPos.distanceTo(focus.holder.position) / Math.max(dt, .001) / 7);
        speed += (moving - speed) * Math.min(1, dt * 4);
        if (focus && !(Math.abs(focus.holder.position.x - riverX(focus.holder.position.z)) < 3.4 && focus.holder.position.y < WATER - .1)) throwUp(focus, speed, dt);
        wheelSpray.step(dt); wheelSpray.mat.uniforms.px.value = renderer.domElement.height * .9; }
      let slot = 0;
      for (const c of cars) {                                   // foam and spray for anything in the river
        const p = c.holder.position, wet = Math.abs(p.x - riverX(p.z)) < 3.4 && p.y < WATER - .1;
        if (!wet || slot > 3) { c.wet = false; continue; }
        const moving = c.lastPos ? Math.min(1, c.lastPos.distanceTo(p) / Math.max(dt, .001) / 5) : 0;
        water.uniforms.boats.value[slot++].set(p.x, p.z, c.holder.rotation.y, .45 + moving * .55);
        fx.wade(c, moving, dt, !c.wet); c.wet = true;
      }
      for (let i = slot; i < 4; i++) water.uniforms.boats.value[i].w = 0;
      for (const c of cars) (c.lastPos || (c.lastPos = new THREE.Vector3())).copy(c.holder.position);
      for (const t of traffic) { const d = t.userData; d.u = (d.u - dt * .0052 + LOOP) % LOOP; const u = d.u, c = curves.ridge, p = c.getPointAt(u), tn = c.getTangentAt(u); t.position.set(p.x + tn.z * 1.5 * drive, yAt('ridge', u) + .03, p.z - tn.x * 1.5 * drive); t.rotation.y = Math.atan2(-tn.x, -tn.z); t.scale.setScalar(.82 * clamp(Math.min(u, LOOP - u) / .006, 0, 1)); }
      for (const l of living) { l.o.position.y = l.y + Math.sin(time * 1.3 + l.phase) * l.sway; l.o.rotation.y = l.ry + Math.sin(time * .35 + l.phase) * .25; }
      for (const c of clouds) c.b.position.x = c.x + Math.sin(time * .05 + c.x) * 5;
      for (const t of traffic) t.visible = !(TOY && focus);
      for (const o of bench) o.visible = !(TOY && focus);
      for (const c of clouds) c.b.visible = (!focus && camera.position.distanceTo(c.b.position) > 60) || storm > .5;
      for (const s of signs) s.visible = !focus;
      if (TOY) for (const o of fixed.children) { let hide = false; if (focus && o.userData.mid) { const [mx, mz] = o.userData.mid; const p = focus.holder.position, lx = p.x - camera.position.x, lz = p.z - camera.position.z, len = Math.hypot(lx, lz), tx = mx - camera.position.x, tz = mz - camera.position.z, ahead = len - (tx * lx + tz * lz) / len, off = Math.abs(tx * lz - tz * lx) / len; hide = ahead > 1.5 && (o.userData.tall ? ahead < 24 && off < 5 : ahead < 6 && off < 2.6); } o.visible = !hide; }
      fx.step(dt); if (wool) wool.step(dt, focus && !(Math.abs(focus.holder.position.x - riverX(focus.holder.position.z)) < 3.6 && focus.holder.position.y < WATER) ? focus : null);
      { const want_ = focus ? (TOY ? 38 : 17) : 85, cam = sun.shadow.camera;
        if (cam.right !== want_) { Object.assign(cam, { left: -want_, right: want_, top: want_ * (focus ? 1 : .77), bottom: -want_ * (focus ? 1 : .77) }); cam.updateProjectionMatrix(); sun.shadow.normalBias = focus ? (TOY ? .015 : .04) : .4; sun.shadow.bias = focus ? -.0002 : -.0006; if (TOY) sun.shadow.radius = 2.5; }
        const c = focus ? focus.holder.position : ORIGIN; sun.position.set(c.x - 50, c.y + 70, c.z + 35); sun.target.position.copy(c); }
      water.uniforms.dim.value = 1 - Math.max(night * .78, storm * .3);
      rain.visible = storm > .05 && !!focus && !TOY;
      if (rain.visible) { const p = focus.holder.position; drops.forEach((d, i) => { d[1] -= dt * sky[2]; if (d[1] < 0) d[1] += 20; if (theme.weather === 'dust') { d[0] += dt * 14; if (d[0] > 20) d[0] -= 40; } rp.set([p.x + d[0], p.y + d[1], p.z + d[2], p.x + d[0] + sky[3], p.y + d[1] + sky[4], p.z + d[2]], i * 6); }); rainGeo.attributes.position.needsUpdate = true; }
      const dim = Math.max(night, storm * .45);
      sun.intensity += (((TOY ? 3.3 : 2.3) - dim * (TOY ? 1.6 : 2.12)) - sun.intensity) * k; hemi.intensity += (((TOY ? .75 : .7) - night * (TOY ? .4 : .52)) - hemi.intensity) * k;
      moon += (night - moon) * k;
      exposure += ((.86 - night * .26) - exposure) * k;
      // on the table it sits in a room; down among it, there's a sky and the distance goes hazy
      heaven.dome.visible = !!focus; heaven.uniforms.time.value = time; heaven.uniforms.night.value = moon; heaven.dome.position.copy(camera.position);
      table.visible = !focus;
      scene.background.lerp(night > .5 ? NIGHT : DAY, k);
      if (focus) { scene.fog.color.copy(heaven.horizon).lerp(DUSKFOG, moon).multiplyScalar(1 - storm * .25); scene.fog.near = 34 - storm * 16; scene.fog.far = (theme.flat ? 190 : 120) - storm * 40; }
      else { scene.fog.color.copy(scene.background); scene.fog.near = 300; scene.fog.far = 620; }
      if (TOY) { if (focus) { scene.fog.color.set(0xb4c9dc).lerp(DUSKFOG, moon).multiplyScalar(1 - storm * .25); scene.fog.near = 62; scene.fog.far = 360; }
        backdrop.visible = beyond.visible = !!focus; backdrop.position.copy(camera.position); backdrop.material.color.setScalar(1.12 * (1 - moon * .85) * (1 - storm * .35)); }   // a little air between the layers of the set
      beams.update(focus ? focus.holder.position : ORIGIN, camera, focus && !TOY ? shaftStrength * (1 - moon) * (1 - storm * .7) : 0, time);
      lamp.intensity += ((night > .5 && focus ? 150 : 0) - lamp.intensity) * k;
      fill.intensity += ((night > .5 && focus ? 60 : 0) - fill.intensity) * k;
      if (focus) { const p = focus.holder.position, ang = focus.holder.rotation.y; lamp.position.set(p.x + Math.sin(ang) * 2, p.y + 1.6, p.z + Math.cos(ang) * 2); lamp.target.position.set(p.x + Math.sin(ang) * 11, p.y - .5, p.z + Math.cos(ang) * 11); fill.position.set(p.x + 3, p.y + 6, p.z + 3); }
      tick++;
      const draw = !window.__noRender && (!!focus || tick % 2 === 0 || tick < 4);
      // stop-motion: the model is posed twelve times a second; the camera and the picture stay smooth
      if (TOY && focus && draw) { renderer.shadowMap.needsUpdate = true; pull.lerp(tmp.copy(focus.holder.position).setY(focus.holder.position.y + .7), 1 - Math.exp(-dt * 9)); }
      if (draw) {
        const now = performance.now(), gap = now - stamp; stamp = now;
        if (focus && gap < 250) {                       // only judge speed while driving
          slow += (gap - slow) * .04;
          if (++settled > 90 && slow > 24 && step < STEPS.length - 1) { step++; settled = 0; slow = 16; size(); }
        }
        if (!(TOY && focus) && (focus || tick % 8 === 0 || tick < 8)) renderer.shadowMap.needsUpdate = tick % 2 === 0 || !focus;
        let cx = .5, cy = .5;
        if (focus) { proj.copy(focus.holder.position).project(camera); cx = proj.x * .5 + .5; cy = proj.y * .5 + .5; }
        const near = !!focus && !noRiver && Math.abs(focus.holder.position.x - riverX(focus.holder.position.z)) < 26;
        still.render(camera, near && !TOY);
        const [, , , , tint, lift, sat] = worldLook(theme);
        if (TOY && focus) macro(scene, camera, { focus: pull, range: shotNow === SHOTS.wheel ? .9 : 2.1, aperture: shotNow === SHOTS.wide ? .8 : 1.05, exposure: 1.0 - moon * .25 });
        else lens(scene, camera, { focus: fy, band, exposure: focus ? exposure * .98 : exposure, night: moon, speed: focus && !TOY ? speed : 0, centre: [cx, cy], tint, lift, sat });
      }
    }
  };
}
