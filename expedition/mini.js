// Model-railway materials for the tabletop: modelling soil, static grass, ballast, plaster rocks,
// foam flocking, and tinted casting resin for the river. Everything is generated here.
import * as THREE from '/vendor/three.module.js';
import { craftKit, gritGeometry, GRIT, figure, fence, hayBale, logPile, marker, cottonMaterial } from './craft.js';

let seed = 91; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

// tileable value noise, so no texture shows a seam
function tile(period) { const g = Array.from({ length: period * period }, rnd); return (u, v) => { const x = u * period, y = v * period, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, a = f * f * (3 - 2 * f), b = k * k * (3 - 2 * k), at = (p, q) => g[((q % period + period) % period) * period + (p % period + period) % period]; return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b); }; }
// grain: speckled albedo plus the matching normal map
export function grain(size, grit, strength) {
  const n1 = tile(6), n2 = tile(23), n3 = tile(71), h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = x / size, v = y / size; h[y * size + x] = n1(u, v) * .35 + n2(u, v) * .35 + n3(u, v) * .3; }
  for (let i = 0; i < grit; i++) { const x = rnd() * size | 0, y = rnd() * size | 0, r = 1 + rnd() * rnd() * 4, up = .2 + rnd() * .5; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const d = Math.hypot(a, b) / r; if (d < 1) { const k = ((y + b + size) % size | 0) * size + ((x + a + size) % size | 0); h[k] += up * (1 - d * d); } } }
  const col = document.createElement('canvas'), nor = document.createElement('canvas'); col.width = col.height = nor.width = nor.height = size;
  const c = col.getContext('2d').createImageData(size, size), n = nor.getContext('2d').createImageData(size, size);
  const at = (x, y) => h[((y + size) % size) * size + (x + size) % size];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = (y * size + x) * 4, v = clamp(150 + (at(x, y) - .55) * 190, 70, 255);
    c.data[o] = c.data[o + 1] = c.data[o + 2] = v; c.data[o + 3] = 255;
    const dx = (at(x - 1, y) - at(x + 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1);
    n.data[o] = (dx / l * .5 + .5) * 255; n.data[o + 1] = (dy / l * .5 + .5) * 255; n.data[o + 2] = (1 / l * .5 + .5) * 255; n.data[o + 3] = 255;
  }
  col.getContext('2d').putImageData(c, 0, 0); nor.getContext('2d').putImageData(n, 0, 0);
  const tex = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: tex(col, true), normalMap: tex(nor, false) };
}

const NOISE = `
float mh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float mn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mh(i),mh(i+vec2(1,0)),f.x), mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x), f.y); }`;
// break up any surface in world space: blotches of damp and dry, so no tiling shows
export function weathered(mat, dry = [1.18, 1.05, .82]) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWm;').replace('#include <project_vertex>', '#include <project_vertex>\nvWm = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWm;' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
      float mb = mn(vWm.xz*0.31)*0.55 + mn(vWm.xz*1.13+7.0)*0.3 + mn(vWm.xz*4.7)*0.15;
      diffuseColor.rgb *= 0.62 + 0.78*mb;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(${dry.map(v => v.toFixed(2))}), smoothstep(0.52, 0.72, mn(vWm.xz*0.62+31.0)));
      diffuseColor.rgb *= 0.86 + 0.28*mn(vWm.xz*19.0);`);
  };
  mat.customProgramCacheKey = () => 'pw-weathered' + dry.join();
  return mat;
}

let soil_;
export function groundMaterialMini() {
  soil_ = soil_ || grain(512, 5200, 5);
  const map = soil_.map.clone(), normalMap = soil_.normalMap.clone(); map.repeat.set(2.2, 2.2); normalMap.repeat.set(2.2, 2.2);
  return weathered(new THREE.MeshStandardMaterial({ vertexColors: true, map, normalMap, normalScale: new THREE.Vector2(.42, .42), roughness: .96, envMapIntensity: .5 }));
}

function rockGeometry(detail, lumps) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, col = [];
  const k = Array.from({ length: lumps }, () => [new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(), .55 + rnd() * .3]);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let r = 1; for (const [d, cut] of k) { const t = v.dot(d); if (t > cut) r = Math.min(r, cut / t); }      // flat broken faces
    const wob = Math.sin(v.x * 9 + v.z * 4) * Math.cos(v.y * 8 - v.x * 3) * .06 + Math.sin(v.x * 21) * Math.sin(v.y * 19) * Math.sin(v.z * 23) * .05;
    r += wob; p.setXYZ(i, v.x * r, v.y * r, v.z * r);
    const shade = clamp(.72 + wob * 3.2 + v.y * .24, .35, 1.15); col.push(shade, shade * .97, shade * .93);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
// one tuft of static grass: a few dozen hair-fine fibres standing on end
function tuft(fibres, h, spread, w) {
  const p = [], col = [];
  for (let i = 0; i < fibres; i++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * spread, x = Math.cos(a) * d, z = Math.sin(a) * d, hh = h * (.45 + rnd() * .75), lx = (rnd() - .5) * hh * .8 + x * .5, lz = (rnd() - .5) * hh * .8 + z * .5, b = rnd() * 6.283, sx = Math.cos(b) * w, sz = Math.sin(b) * w, tone = .8 + rnd() * .45;
    p.push(x - sx, 0, z - sz, x + sx, 0, z + sz, x + lx, hh, z + lz);
    col.push(tone * .5, tone * .5, tone * .45, tone * .5, tone * .5, tone * .45, tone * 1.25, tone * 1.2, tone * .9);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const n = []; for (let i = 0; i < p.length / 3; i++) n.push(0, 1, 0); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
}
// a clump of scenic foam: a shaggy ball of tiny flakes round a dark heart
function clump(flakes, size) {
  const p = [], n = [], col = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i < flakes; i++) {
    v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); if (v.lengthSq() > 1) { i--; continue; } v.normalize().multiplyScalar(.55 + Math.pow(rnd(), .5) * .5);
    a.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(size * (.6 + rnd())); b.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(size * (.6 + rnd()));
    p.push(v.x + a.x, v.y + a.y, v.z + a.z, v.x + b.x, v.y + b.y, v.z + b.z, v.x - a.x * .6, v.y - a.y * .6, v.z - a.z * .6);
    nn.copy(v).normalize(); const tone = clamp(.55 + nn.y * .4 + (v.length() - .8) * .9 + (rnd() - .5) * .35, .22, 1.35);
    for (let k = 0; k < 3; k++) { n.push(nn.x, nn.y * .8 + .2, nn.z); col.push(tone, tone, tone * .9); }
  }
  const core = new THREE.IcosahedronGeometry(.62, 2), cp = core.attributes.position;
  for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); p.push(v.x, v.y, v.z); v.normalize(); n.push(v.x, v.y, v.z); col.push(.28, .3, .24); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

// as a model photographer would, lift out any tree standing between the lens and the car
export const clearView = { eyes: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, cars: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, on: { value: 0 } };
function clearable(mat, reach = { value: 11 }) {
  if (Array.isArray(mat)) { mat.forEach(m => clearable(m, reach)); return mat; }
  if (mat.userData.cleared) return mat; mat.userData.cleared = true;
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (sh, r) => {
    before.call(mat, sh, r); Object.assign(sh.uniforms, { cvEye: clearView.eyes, cvCar: clearView.cars, cvOn: clearView.on, cvReach: reach });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 cvEye[6], cvCar[6]; uniform float cvOn, cvReach;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      if (cvOn > .5) { vec3 o = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        for (int i = 0; i < 6; i++) { vec2 l = cvCar[i].xz - cvEye[i].xz; float len = length(l); l /= len; float t = dot(o.xz - cvEye[i].xz, l);
          float ahead = len - t, wide = cvReach > 20.0 ? 5.0 + ahead * .32 : 3.0;
          if (ahead > (cvReach > 20.0 ? -1.0 : 1.6) && ahead < cvReach && length(o.xz - cvEye[i].xz - l * t) < wide) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); break; } } }`);
  };
  mat.customProgramCacheKey = () => key + '-clear';
  return mat;
}
function instances(scene, geo, mat, list, cast = true) {
  if (!list.length) return;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  // split into map tiles so the camera only draws what it can see
  const cells = new Map(); for (const it of list) { const k = Math.floor(it.x / 14) + ',' + Math.floor(it.z / 14); (cells.get(k) || cells.set(k, []).get(k)).push(it); }
  for (const part of cells.values()) {
    const mesh = new THREE.InstancedMesh(geo.clone(), mat, part.length);
    part.forEach((it, i) => { mesh.setMatrixAt(i, m.compose(p.set(it.x, it.y, it.z), q.setFromEuler(e.set(it.rx || 0, it.ry ?? rnd() * 6.283, it.rz || 0)), s.set(it.sx || it.s, it.sy || it.s, it.sz || it.s))); mesh.setColorAt(i, c.set(it.colour)); });
    mesh.computeBoundingSphere(); mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh);
  }
}

// what grows, lies and drifts on each table. 1 = as much as the jungle
const STYLE = {
  jungle:   { grass: 1,   shrubs: 1,   ferns: 1, trees: 1,   scrub: 1,   rocks: 1,  weeds: 1 },
  coast:    { grass: 1,   shrubs: .6,  ferns: .3, trees: .6, scrub: .6,  rocks: 1,  weeds: .6 },
  mountain: { grass: .12, shrubs: .12, ferns: 0, trees: 1,   scrub: .08, rocks: 1.4, weeds: 0, snow: .85, grassCols: [0x9a9468, 0x857f5c, 0xb2ab86], stones: [0x8d8c90, 0xa3a2a6, 0x77767c], grit: [0xc9ccd2, 0xaeb1b8, 0x8a8a90, 0xe4e7ee] },
  salt:     { grass: 0,   shrubs: 0,   ferns: 0, trees: 0,   scrub: 0,   rocks: .25, weeds: 0, stones: [0xe8e2d4, 0xd6cfbe, 0xf2eee4], grit: [0xf4f0e6, 0xe2dccd, 0xcfc7b4, 0xffffff] },
  city:     { grass: .04, shrubs: .08, ferns: 0, trees: .35, scrub: 0,   rocks: 0,  weeds: .03, grit: [0x77767a, 0x8d8b88, 0x605f63, 0x9c9992] },
  airfield: { grass: .8,  shrubs: .08, ferns: 0, trees: .5,  scrub: .06, rocks: .05, weeds: .1, short: true, grit: [0x8a867c, 0x6f6c66, 0xa29d90, 0x57544f] },
  volcano:  { grass: .05, shrubs: 0,   ferns: 0, trees: .5,  scrub: 0,   rocks: 1.6, weeds: 0, dead: true, grassCols: [0x6a5a3a, 0x4a4030], stones: [0x3c3436, 0x52464a, 0x2a2426], grit: [0x2e2826, 0x453a36, 0x1c1819, 0x5a3a2c] }
};

export function scenery({ scene, theme, height, near, samples, free, riverX, noRiver, lake, WATER, bumps, curves, yAt, halfWidth, solids }) {
  const phone = Math.min(window.innerWidth, window.innerHeight) < 620, Q = phone ? .5 : 1;
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .45, ...o });
  const grassM = std({ side: THREE.DoubleSide, roughness: .85 }), leafM = std({ side: THREE.DoubleSide, roughness: .8 }), rockM = weathered(std({ envMapIntensity: .6 }), [1.12, 1.08, 1.0]), grit = std({ roughness: .92, vertexColors: false });
  const hue = (hex, dh = .03, ds = .08, dl = .07) => new THREE.Color(hex).offsetHSL((rnd() - .5) * dh, (rnd() - .5) * ds, (rnd() - .5) * dl);
  const tuftsN = tile(32), bare = tile(17);
  const roadside = (lo, hi) => { const s = samples[rnd() * samples.length | 0], a = rnd() * 6.283, d = lo + rnd() * (hi - lo); return [s.x + Math.cos(a) * d, s.z + Math.sin(a) * d]; };
  const ground = (x, z, gap) => { if (near(x, z)[0] < gap) return null; const y = height(x, z); if (y < WATER + .25 && (!noRiver && Math.abs(x - riverX(z)) < 4.5 || lake(x, z) < 13)) return null; return y; };
  const st = STYLE[theme.id] || STYLE.jungle;
  const grassCols = st.grassCols || [0x86a32e, 0xa6b23a, 0x6d9130, 0xc2ab50, 0x94ab3c];
  const kit = craftKit(phone, { snow: st.snow || 0 });

  // static grass, in patches with bare soil between
  const lush = st.grass;
  const tufts = [[], [], []];
  for (let i = 0, n = 0; i < 400000 && n < 34000 * Q * lush; i++) {
    const [x, z] = roadside(2.55, 15); const patch = tuftsN((x + 200) / 40, (z + 200) / 40) * .65 + bare((x + 200) / 13, (z + 200) / 13) * .35;
    if (patch < .46 && rnd() > .05) continue; const d = near(x, z)[0]; const y = ground(x, z, 2.5); if (y === null) continue;
    const kind = !st.short && patch > .66 && d > 3.4 && rnd() < .2 ? 2 : rnd() < .5 ? 0 : 1;
    tufts[kind].push({ x, y: y - .02, z, s: (.65 + rnd() * .65) * clamp((d - 2.2) / 2, .45, 1), colour: hue(grassCols[(patch * 23 | 0) % grassCols.length]) }); n++;
  }
  instances(scene, tuft(46, .2, .19, .008), grassM, tufts[0], false); instances(scene, tuft(34, .31, .17, .009), grassM, tufts[1], false); instances(scene, tuft(24, .62, .15, .013), grassM, tufts[2]);

  // silty gravel: thousands of little broken stones, spilling over the road edges and thick along the verges
  const grits = [[], [], []];
  for (const k of ['ridge', 'lake']) { const c = curves[k], len = c.getLength();
    for (let i = 0; i < 17000 * Q; i++) {
      const u = rnd(), p = c.getPointAt(u), t = c.getTangentAt(u), side = rnd() > .5 ? 1 : -1, hw = halfWidth(k, u), onRoad = rnd() < .12, lat = side * (onRoad ? rnd() * hw : hw + (rnd() - .38) * (.3 + rnd() * 1.3)), x = p.x - t.z * lat, z = p.z + t.x * lat;
      if (!noRiver && Math.abs(x - riverX(z)) < 3.4) continue;
      if (near(x, z)[0] < Math.abs(lat) - .6) continue;                       // never into the other road
      if (!onRoad && near(x, z)[0] < hw - .1) continue;                  // nor verge gravel out on a junction's tarmac
      const y = Math.abs(lat) < hw + .1 ? yAt(k, u) + bumps[k].bump(u, lat) + .02 : Math.max(height(x, z), yAt(k, u) - (Math.abs(lat) - hw) * .35);
      const s = (.018 + rnd() * rnd() * .05 + (rnd() < .025 ? .06 : 0)) * (onRoad ? .55 : 1);
      grits[i % 3].push({ x, y: y + s * .3, z, rx: rnd() * 3, rz: rnd() * 3, sx: s * (1 + rnd() * .5), sy: s * .75, sz: s, colour: hue((st.grit || GRIT)[rnd() * (st.grit || GRIT).length | 0]) });
    } }
  grits.forEach(list => instances(scene, gritGeometry(), grit, list, false));

  // plaster-cast rocks with moss on their shoulders, in little families
  const rocks = [[], [], []], small = [[], []];
  const stoneTones = st.stones || [0xb6a791, 0x9b8f80, 0xc4ab86, 0x8f877c];
  for (let i = 0, n = 0; i < 9000 && n < 300 * Q * st.rocks; i++) {
    const [x, z] = roadside(3.3, 15); const y = ground(x, z, 3.2); if (y === null) continue; n++;
    const d = near(x, z)[0], r = .18 + rnd() * rnd() * (d > 6 ? .9 : .55), col = hue(stoneTones[n % stoneTones.length]);
    rocks[n % 3].push({ x, y: y + r * .22, z, rx: (rnd() - .5) * .5, rz: (rnd() - .5) * .5, sx: r * (1 + rnd() * .5), sy: r * (.6 + rnd() * .5), sz: r, colour: col });
    for (let j = 0; j < 4; j++) { const rr = r * (.12 + rnd() * .22), a = rnd() * 6.3, x2 = x + Math.cos(a) * r * 1.4, z2 = z + Math.sin(a) * r * 1.4; if (near(x2, z2)[0] > 2.4) small[j % 2].push({ x: x2, y: height(x2, z2) + rr * .3, z: z2, rx: rnd() * 3, sx: rr, sy: rr * .75, sz: rr, colour: col }); }
  }
  const felt = list => st.dead || theme.id === 'salt' || theme.id === 'city' ? [] : list.map(o => ({ ...o, colour: st.snow ? new THREE.Color(0xffffff) : hue(0xffffff, .02, 0, .15) }));
  rocks.forEach((list, i) => { instances(scene, kit.rocks[i], kit.rockMat, list); instances(scene, kit.caps[i], kit.feltMat, felt(list)); });
  small.forEach((list, i) => { instances(scene, kit.pebbles[i], kit.rockMat, list); instances(scene, kit.pebbleCaps[i], kit.feltMat, felt(list.filter((o, j) => j % 3 === 0))); });
  if (!noRiver) {                                              // the riverbed, seen through the resin
    const bed = [[], []];
    for (let i = 0; i < 5200 * Q; i++) { const z = -44 + rnd() * 89, x = riverX(z) + (rnd() - .5) * 8.6, s = .07 + rnd() * rnd() * .34, y = height(x, z); if (near(x, z)[0] < 2 && s > .14) continue; bed[i % 2].push({ x, y: y + s * .3, z, rx: rnd(), sx: s, sy: s * .55, sz: s * 1.2, colour: hue([0xc2a878, 0xd8c39a, 0x8a7a62, 0xb98a5c, 0x9c9a8c][i % 5]) }); }
    bed.forEach((list, i) => instances(scene, rockGeometry(1, 7), rockM, list, false));
    // larger wet boulders along the shore
    const shore = [];
    for (let i = 0; i < 90 * Q; i++) { const z = -40 + rnd() * 80, x = riverX(z) + (rnd() > .5 ? 1 : -1) * (3.2 + rnd() * 1.3); if (near(x, z)[0] < 3.2) continue; const r = .18 + rnd() * rnd() * .8; shore.push({ x, y: height(x, z) + r * .2, z, rx: (rnd() - .5) * .4, sx: r * 1.2, sy: r * .7, sz: r, colour: hue(stoneTones[i % 4]) }); }
    instances(scene, kit.rocks[1], kit.rockMat, shore); instances(scene, kit.caps[1], kit.feltMat, felt(shore));
  }

  // wet stones heaped either side of each ford
  if (!noRiver) { const ford = [];
    for (const s of samples) { if (Math.abs(s.x - riverX(s.z)) > 4.6) continue;
      for (let j = 0; j < 3; j++) { const a = rnd() * 6.283, d = 2.7 + rnd(), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (near(x, z)[0] < 2.65) continue; const r = .1 + rnd() * rnd() * .42; ford.push({ x, y: Math.max(height(x, z) + r * .3, Math.min(s.y, WATER) - r * .25), z, rx: (rnd() - .5) * .6, sx: r * 1.15, sy: r * .72, sz: r, colour: hue([0xa89c8c, 0x948a80, 0xb7a58c][j]) }); } }
    instances(scene, kit.pebbles[0], kit.rockMat, ford); }

  // ---- planting: ferns and leafy shrubs low down, wire-armature trees behind
  const plant = (lists, i, x, z, s, sy, colour, lift = 0) => lists[i % lists.length].push({ x, y: height(x, z) + lift, z, sx: s, sy: s * sy, sz: s, colour });
  const tint = () => new THREE.Color().setHSL(.1 + rnd() * .2, .3 + rnd() * .3, .74 + rnd() * .22);
  const bush = [[], [], []], ferns = [[], [], []], weeds = [[], []];
  
  for (let i = 0, n = 0; i < 9000 && n < 620 * Q * st.shrubs; i++) {
    const [x, z] = roadside(3.5, 15); if (ground(x, z, 3.45) === null) continue; n++;
    const d = near(x, z)[0]; plant(bush, n, x, z, (.45 + rnd() * .75) * clamp((d - 2.6) / 3, .5, 1.2), .85 + rnd() * .3, tint(), -.05);
  }
  for (let i = 0, n = 0; i < 9000 && n < 340 * Q * st.ferns; i++) {
    const [x, z] = roadside(3.0, 6.5); if (ground(x, z, 2.85) === null) continue; if (bare((x + 90) / 11, (z + 40) / 11) < .42) continue; n++;
    plant(ferns, n, x, z, .48 + rnd() * .42, 1, hue(0xffffff, .02, 0, .2), -.02);
  }
  const leaves = [0x6f9234, 0x86a83c, 0x58803a, 0x9aa844, 0x7a9a40];
  for (let i = 0, n = 0; i < 20000 && n < 1800 * Q * st.weeds; i++) { const [x, z] = roadside(2.6, 8); const y = ground(x, z, 2.55); if (y === null) continue; n++; const s = .05 + rnd() * .09; weeds[n % 2].push({ x, y: y + s * .4, z, s, colour: hue(leaves[rnd() * 5 | 0], .08, .2, .2) }); }
  bush.forEach((list, i) => instances(scene, kit.shrubs[i].geo, kit.shrubs[i].mat, list));
  ferns.forEach((list, i) => instances(scene, kit.ferns[i], kit.fernMat, list));
  instances(scene, clump(70, .16), leafM, weeds[0], false); instances(scene, clump(55, .18), leafM, weeds[1], false);

  const stands = kit.trees.map(() => []);
  const tree = (x, z, s) => {
    const y = height(x, z);
    stands[rnd() * stands.length | 0].push({ x, y: y - .05, z, s, colour: tint() });
    if (!window.__toy) solids.push(new THREE.Box3(new THREE.Vector3(x - 1.3 * s, y, z - 1.3 * s), new THREE.Vector3(x + 1.3 * s, y + 5 * s, z + 1.3 * s)));
  };
  for (const [n, x0, x1, z0, z1] of theme.forests) for (let i = 0, c = 0; c < n * st.trees && i < n * 8; i++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (!free(x, z, 7)) continue; c++;
    tree(x, z, .85 + rnd() * .75);
  }
  // copses dotted along the route so there is always something behind the car
  for (let i = 0, c = 0; c < 230 * st.trees && i < 6000; i++) {
    const [x, z] = roadside(7, 22); if (!free(x, z, 6.8) || ground(x, z, 6.8) === null) continue;
    for (let j = 0, k = 1 + (rnd() * 3 | 0); j < k; j++) { const x2 = x + (rnd() - .5) * 4, z2 = z + (rnd() - .5) * 4; if (free(x2, z2, 6.5)) { tree(x2, z2, .7 + rnd() * .8); c++; } }
  }
  // low scrub over the banks and hillsides, so no slope is left as bare baseboard
  { const scrub = kit.shrubs.map(() => []); let got = 0;
    for (let i = 0; got < 700 * Q * st.scrub && i < 5000; i++) { const [x, z] = roadside(5.5, 30); if (!free(x, z, 5.2) || ground(x, z, 5.2) === null) continue; got++; scrub[got % scrub.length].push({ x, y: height(x, z) - .08, z, s: .4 + rnd() * .7, colour: tint() }); }
    const mat = [cottonMaterial(false), cottonMaterial(true)]; clearable(mat, { value: 7 });      // low enough to stay, even in the foreground
    scrub.forEach((list, i) => instances(scene, kit.shrubs[i].geo, mat, list)); }
  const seen = new Set();
  clearable(kit.bark, { value: 90 }); clearable(kit.rockMat); clearable(kit.feltMat); kit.shrubs.forEach(b => clearable(b.mat, { value: 26 }));
  kit.trees.forEach((t, i) => { if (!seen.has(t.mat)) { seen.add(t.mat); clearable(t.mat, { value: 90 }); } instances(scene, t.wood, kit.bark, stands[i]); if (!st.dead) instances(scene, t.leaves, t.mat, stands[i]); });
  return kit;
}

// ---------- tinted casting resin ----------
export function resinMaterial(envMap) {
  const clear = Math.min(window.innerWidth, window.innerHeight) >= 620;   // real refraction where there is power to spare
  const u = { time: { value: 0 }, dim: { value: 1 }, deep: { value: new THREE.Color(0x0a5848) }, shallow: { value: new THREE.Color(clear ? 0xd6ecd6 : 0x8a9a70) }, mirrorMap: { value: null }, mirrorMatrix: { value: new THREE.Matrix4() }, mirrorOn: { value: 0 }, boats: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) } };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .07, metalness: 0, envMap, envMapIntensity: .2, ...(clear ? { transmission: 1, thickness: .22, ior: 1.33 } : { transparent: true, depthWrite: false, ior: 1.5 }) });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float depth; varying float vDepth; varying vec3 vWr;').replace('#include <project_vertex>', '#include <project_vertex>\nvDepth = depth; vWr = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDepth; varying vec3 vWr; float pwClear = 1.0; uniform float time, dim; uniform vec3 deep, shallow; uniform vec4 boats[4];' + NOISE + `
      float ripple(vec2 p){ float h = mn(p*1.7 + vec2(0.0,-time*0.9))*0.55 + mn(p*4.3 + vec2(time*0.35,-time*1.5))*0.3 + mn(p*11.0 - vec2(time*0.6,time))*0.15;
        for (int i = 0; i < 4; i++) { vec4 b = boats[i]; if (b.w <= 0.0) continue; vec2 q = p - b.xy, f = vec2(sin(b.z), cos(b.z)); float along = dot(q,f), side = dot(q, vec2(-f.y,f.x));
          float r = length(vec2(side/0.95, along/2.0)); h += b.w * sin(r*13.0 - time*9.0) * exp(-abs(r-1.1)*2.2) * 0.55; }
        return h; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float d = clamp(vDepth / 1.5, 0.0, 1.0);
        vec3 body = mix(shallow, deep, smoothstep(0.05, 0.9, d));
        float froth = 0.0;
        for (int i = 0; i < 4; i++) { vec4 b = boats[i]; if (b.w <= 0.0) continue; vec2 q = vWr.xz - b.xy, f = vec2(sin(b.z), cos(b.z)); float along = dot(q,f), side = dot(q, vec2(-f.y,f.x));
          float r = length(vec2(side/1.0, along/2.0)); froth += b.w * smoothstep(0.3, 0.0, abs(r - 1.02)) * smoothstep(0.45, 0.85, mn(vWr.xz*7.0 - time*3.0)); }
        froth += smoothstep(0.11, 0.0, vDepth) * smoothstep(0.55, 0.85, mn(vWr.xz*5.0 + time*0.4)) * 0.7;
        diffuseColor.rgb = mix(body, vec3(0.82,0.84,0.8), clamp(froth,0.0,0.85)) * dim;
        pwClear = (1.0 - 0.7*smoothstep(0.12, 0.8, d)) * (1.0 - clamp(froth,0.0,0.85));
        float clear = mix(0.12, 0.84, smoothstep(0.0, 0.8, d));
        diffuseColor.a = clamp(clear + froth, 0.0, 0.95) * smoothstep(0.0, 0.07, vDepth);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e = 0.06; vec2 p = vWr.xz; float a = ripple(p), dx = ripple(p+vec2(e,0.0))-a, dz = ripple(p+vec2(0.0,e))-a;
          normal = normalize(normal + (viewMatrix * vec4(-dx*0.48, 0.0, -dz*0.48, 0.0)).xyz); }`)
      .replace('#include <transmission_fragment>', THREE.ShaderChunk.transmission_fragment.replace('material.transmission = transmission;', 'material.transmission = transmission * pwClear;'))
      .replace('#include <opaque_fragment>', `
        float fres = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
        diffuseColor.a = max(diffuseColor.a, (0.06 + fres*0.9) * smoothstep(0.0, 0.07, vDepth));
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'pw-resin';
  m.uniforms = u;
  return m;
}
export function addDepth(mesh, height) {
  mesh.updateMatrixWorld(true);
  const p = mesh.geometry.attributes.position, v = new THREE.Vector3(), d = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld); d[i] = v.y - height(v.x, v.z); }
  mesh.geometry.setAttribute('depth', new THREE.BufferAttribute(d, 1));
}
