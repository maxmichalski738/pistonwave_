// Model-railway materials for the tabletop: modelling soil, static grass, ballast, plaster rocks,
// foam flocking, and tinted casting resin for the river. Everything is generated here.
import * as THREE from '/vendor/three.module.js';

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
  return weathered(new THREE.MeshStandardMaterial({ vertexColors: true, map, normalMap, normalScale: new THREE.Vector2(1.3, 1.3), roughness: .96, envMapIntensity: .5 }));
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
function clearable(mat) {
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (sh, r) => {
    before.call(mat, sh, r); Object.assign(sh.uniforms, { cvEye: clearView.eyes, cvCar: clearView.cars, cvOn: clearView.on });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 cvEye[6], cvCar[6]; uniform float cvOn;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      if (cvOn > .5) { vec3 o = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        for (int i = 0; i < 6; i++) { vec3 l = cvCar[i] - cvEye[i]; float len = length(l); l /= len; float t = dot(o - cvEye[i], l);
          if (t > 0.0 && t < len - 1.2 && length(o - cvEye[i] - l * t) < 2.9 + t * .18) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); break; } } }`);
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

export function scenery({ scene, theme, height, near, samples, free, riverX, noRiver, lake, WATER, bumps, curves, yAt, halfWidth, solids }) {
  const phone = Math.min(window.innerWidth, window.innerHeight) < 620, Q = phone ? .5 : 1;
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .45, ...o });
  const grassM = std({ side: THREE.DoubleSide, roughness: .85 }), leafM = std({ side: THREE.DoubleSide, roughness: .8 }), rockM = weathered(std({ envMapIntensity: .6 }), [1.12, 1.08, 1.0]), grit = std({ roughness: .9 });
  const hue = (hex, dh = .03, ds = .08, dl = .07) => new THREE.Color(hex).offsetHSL((rnd() - .5) * dh, (rnd() - .5) * ds, (rnd() - .5) * dl);
  const tuftsN = tile(32), bare = tile(17);
  const roadside = (lo, hi) => { const s = samples[rnd() * samples.length | 0], a = rnd() * 6.283, d = lo + rnd() * (hi - lo); return [s.x + Math.cos(a) * d, s.z + Math.sin(a) * d]; };
  const ground = (x, z, gap) => { if (near(x, z)[0] < gap) return null; const y = height(x, z); if (y < WATER + .25 && (!noRiver && Math.abs(x - riverX(z)) < 4.5 || lake(x, z) < 13)) return null; return y; };
  const grassCols = [0x6f7d2c, 0x87902f, 0x55692a, 0x9a8a3a, 0x7b8a35];

  // static grass, in patches with bare soil between
  const lush = theme.bare || theme.lava || theme.grid ? .2 : theme.flat && !theme.runway ? .06 : 1;
  const tufts = [[], [], []];
  for (let i = 0, n = 0; i < 400000 && n < 34000 * Q * lush; i++) {
    const [x, z] = roadside(2.55, 15); const patch = tuftsN((x + 200) / 40, (z + 200) / 40) * .65 + bare((x + 200) / 13, (z + 200) / 13) * .35;
    if (patch < .46 && rnd() > .05) continue; const d = near(x, z)[0]; const y = ground(x, z, 2.5); if (y === null) continue;
    const kind = patch > .66 && d > 3.4 && rnd() < .2 ? 2 : rnd() < .5 ? 0 : 1;
    tufts[kind].push({ x, y: y - .02, z, s: (.65 + rnd() * .65) * clamp((d - 2.2) / 2, .45, 1), colour: hue(grassCols[(patch * 23 | 0) % grassCols.length]) }); n++;
  }
  instances(scene, tuft(30, .17, .17, .007), grassM, tufts[0], false); instances(scene, tuft(22, .25, .15, .008), grassM, tufts[1], false); instances(scene, tuft(16, .55, .13, .012), grassM, tufts[2]);

  // ballast and grit: banked up along the verges, a little kicked onto the road
  const gravel = [], stoneCols = [0x8d8172, 0xa59580, 0x6e645a, 0xb5a288, 0x7a5c45];
  for (const k of ['ridge', 'lake']) { const c = curves[k], len = c.getLength();
    for (let i = 0; i < 7000 * Q; i++) {
      const u = rnd(), p = c.getPointAt(u), t = c.getTangentAt(u), side = rnd() > .5 ? 1 : -1, hw = halfWidth(k, u), onRoad = rnd() < .3, lat = side * (onRoad ? rnd() * hw : hw + (rnd() - .35) * rnd() * 1.3), x = p.x - t.z * lat, z = p.z + t.x * lat;
      if (!noRiver && Math.abs(x - riverX(z)) < 3.7) continue;
      const y = Math.abs(lat) < hw + .2 ? yAt(k, u) + bumps[k].bump(u, lat) : height(x, z), s = .016 + rnd() * rnd() * rnd() * (onRoad ? .045 : .11);
      gravel.push({ x, y: y + s * .35, z, rx: rnd() * 3, rz: rnd() * 3, sx: s, sy: s * .7, sz: s * (.7 + rnd()), colour: hue(stoneCols[rnd() * 5 | 0]) });
    } }
  instances(scene, rockGeometry(0, 5), grit, gravel);

  // plaster-cast rocks, in little families
  const rocks = [], small = [];
  for (let i = 0, n = 0; i < 4000 && n < 150; i++) {
    const [x, z] = roadside(3.3, 12); const y = ground(x, z, 3.2); if (y === null) continue; n++;
    const r = .16 + rnd() * rnd() * .75, col = hue([0x91857a, 0x7e7368, 0xa1937f][n % 3]);
    rocks.push({ x, y: y + r * .2, z, rx: (rnd() - .5) * .6, rz: (rnd() - .5) * .6, sx: r * (1 + rnd() * .5), sy: r * (.55 + rnd() * .45), sz: r, colour: col });
    for (let j = 0; j < 5; j++) { const rr = r * (.14 + rnd() * .25), a = rnd() * 6.3, x2 = x + Math.cos(a) * r * 1.5, z2 = z + Math.sin(a) * r * 1.5; if (near(x2, z2)[0] > 2.3) small.push({ x: x2, y: height(x2, z2) + rr * .3, z: z2, rx: rnd() * 3, sx: rr, sy: rr * .7, sz: rr, colour: col }); }
  }
  instances(scene, rockGeometry(4, 16), rockM, rocks); instances(scene, rockGeometry(2, 9), rockM, small);
  if (!noRiver) {                                              // the riverbed, seen through the resin
    const bed = [];
    for (let i = 0; i < 2600 * Q; i++) { const z = -44 + rnd() * 89, x = riverX(z) + (rnd() - .5) * 8.6, s = .06 + rnd() * rnd() * .3, y = height(x, z); if (near(x, z)[0] < 2 && s > .14) continue; bed.push({ x, y: y + s * .3, z, rx: rnd(), sx: s, sy: s * .55, sz: s * 1.2, colour: hue([0x8a7a5e, 0xa8966f, 0x5d5446, 0x9b7f5a][i % 4]) }); }
    instances(scene, rockGeometry(1, 7), rockM, bed, false);
  }

  // foam foliage: undergrowth, bushes, then trees built clump by clump
  const clumps = [clump(700 * (phone ? .6 : 1) | 0, .062), clump(520 * (phone ? .6 : 1) | 0, .08)];
  const leaves = [0x3d5c24, 0x52702a, 0x2f4d22, 0x66782c, 0x47652b];
  const bush = [[], []], weeds = [[], []];
  for (let i = 0, n = 0; i < 8000 && n < 520 * Q * (lush < .5 ? .25 : 1); i++) {
    const [x, z] = roadside(3.2, 14); const y = ground(x, z, 3.15); if (y === null) continue; n++;
    const s = .16 + rnd() * .3, c = leaves[rnd() * 5 | 0];
    for (let j = 0; j < 3; j++) { const x2 = x + (rnd() - .5) * s * 2.6, z2 = z + (rnd() - .5) * s * 2.6, r = s * (.55 + rnd() * .6); if (near(x2, z2)[0] < 3) continue; bush[j % 2].push({ x: x2, y: height(x2, z2) + r * .45, z: z2, sx: r, sy: r * .78, sz: r, colour: hue(c) }); }
  }
  for (let i = 0, n = 0; i < 20000 && n < 2600 * Q * lush; i++) { const [x, z] = roadside(2.6, 8); const y = ground(x, z, 2.55); if (y === null) continue; n++; const s = .05 + rnd() * .09; weeds[n % 2].push({ x, y: y + s * .4, z, s, colour: hue(leaves[rnd() * 5 | 0], .08, .2, .2) }); }
  instances(scene, clumps[0], leafM, bush[0]); instances(scene, clumps[1], leafM, bush[1]);
  instances(scene, clump(110, .15), leafM, weeds[0], false); instances(scene, clump(80, .17), leafM, weeds[1], false);

  const crown = [[], []], trunks = [], limbs = [];
  const tree = (x, z, s, col) => {
    const y = height(x, z), h = (2.4 + rnd() * 1.6) * s, lean = (rnd() - .5) * .16;
    trunks.push({ x, y: y + h * .42, z, rz: lean, sx: s, sy: h * .9, sz: s, colour: hue(0x5a4330) });
    for (let j = 0, n = 5 + (rnd() * 4 | 0); j < n; j++) {
      const a = rnd() * 6.283, d = (j ? .35 + rnd() * .85 : 0) * s, cy = y + h * (j ? .72 + rnd() * .4 : 1.12), cx = x - lean * h * .6 + Math.cos(a) * d, cz = z + Math.sin(a) * d, r = (.42 + rnd() * .45) * s;
      crown[j % 2].push({ x: cx, y: cy, z: cz, sx: r, sy: r * (.68 + rnd() * .2), sz: r, colour: hue(col, .05, .1, .1) });
      if (j && d > .4) limbs.push({ x: (x + cx) / 2, y: (y + h * .7 + cy) / 2, z: (z + cz) / 2, ry: -a, rz: -Math.atan2(d, cy - y - h * .68), sx: s * .4, sy: Math.hypot(d, cy - y - h * .68), sz: s * .4, colour: hue(0x5a4330) });
    }
    if (!window.__toy) solids.push(new THREE.Box3(new THREE.Vector3(x - 1.3 * s, y, z - 1.3 * s), new THREE.Vector3(x + 1.3 * s, y + h * 1.5, z + 1.3 * s)));
  };
  for (const [n, x0, x1, z0, z1, , leaf] of theme.forests) for (let i = 0, c = 0; c < n * .8 && i < n * 8; i++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (!free(x, z, 7.6)) continue; c++;
    tree(x, z, .65 + rnd() * .65, new THREE.Color(leaf).lerp(new THREE.Color(leaves[c % 5]), .55));
  }
  const wood = new THREE.CylinderGeometry(.07, .16, 1, 9, 5), wp = wood.attributes.position, wc = [];
  for (let i = 0; i < wp.count; i++) { const y = wp.getY(i), a = Math.atan2(wp.getZ(i), wp.getX(i)), k = 1 + Math.sin(a * 5 + y * 9) * .16 + (y < -.4 ? (-.4 - y) * 4 : 0); wp.setX(i, wp.getX(i) * k + Math.sin(y * 7) * .025); wp.setZ(i, wp.getZ(i) * k); const t = .75 + Math.sin(a * 11) * .2; wc.push(t, t, t); }
  wood.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3)); wood.computeVertexNormals();
  const bark = clearable(std({})), canopy = leafM.clone(); canopy.onBeforeCompile = leafM.onBeforeCompile; canopy.customProgramCacheKey = leafM.customProgramCacheKey; clearable(canopy);
  instances(scene, wood, bark, trunks); instances(scene, wood, bark, limbs);
  instances(scene, clumps[0], canopy, crown[0]); instances(scene, clumps[1], canopy, crown[1]);
}

// ---------- tinted casting resin ----------
export function resinMaterial(envMap) {
  const u = { time: { value: 0 }, dim: { value: 1 }, deep: { value: new THREE.Color(0x14372f) }, shallow: { value: new THREE.Color(0x8a8350) }, mirrorMap: { value: null }, mirrorMatrix: { value: new THREE.Matrix4() }, mirrorOn: { value: 0 }, boats: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) } };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .045, metalness: 0, transparent: true, depthWrite: false, envMap, envMapIntensity: .8, ior: 1.5 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float depth; varying float vDepth; varying vec3 vWr;').replace('#include <project_vertex>', '#include <project_vertex>\nvDepth = depth; vWr = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDepth; varying vec3 vWr; uniform float time, dim; uniform vec3 deep, shallow; uniform vec4 boats[4];' + NOISE + `
      float ripple(vec2 p){ float h = mn(p*1.7 + vec2(0.0,-time*0.9))*0.55 + mn(p*4.3 + vec2(time*0.35,-time*1.5))*0.3 + mn(p*11.0 - vec2(time*0.6,time))*0.15;
        for (int i = 0; i < 4; i++) { vec4 b = boats[i]; if (b.w <= 0.0) continue; vec2 q = p - b.xy, f = vec2(sin(b.z), cos(b.z)); float along = dot(q,f), side = dot(q, vec2(-f.y,f.x));
          float r = length(vec2(side/0.95, along/2.0)); h += b.w * sin(r*13.0 - time*9.0) * exp(-abs(r-1.1)*2.2) * 0.55; }
        return h; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float d = clamp(vDepth / 1.15, 0.0, 1.0);
        vec3 body = mix(shallow, deep, smoothstep(0.05, 0.9, d));
        float froth = 0.0;
        for (int i = 0; i < 4; i++) { vec4 b = boats[i]; if (b.w <= 0.0) continue; vec2 q = vWr.xz - b.xy, f = vec2(sin(b.z), cos(b.z)); float along = dot(q,f), side = dot(q, vec2(-f.y,f.x));
          float r = length(vec2(side/1.0, along/2.0)); froth += b.w * smoothstep(0.3, 0.0, abs(r - 1.02)) * smoothstep(0.45, 0.85, mn(vWr.xz*7.0 - time*3.0)); }
        froth += smoothstep(0.11, 0.0, vDepth) * smoothstep(0.55, 0.85, mn(vWr.xz*5.0 + time*0.4)) * 0.7;
        diffuseColor.rgb = mix(body, vec3(0.82,0.84,0.8), clamp(froth,0.0,0.85)) * dim;
        float clear = mix(0.12, 0.84, smoothstep(0.0, 0.8, d));
        diffuseColor.a = clamp(clear + froth, 0.0, 0.95) * smoothstep(0.0, 0.07, vDepth);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e = 0.06; vec2 p = vWr.xz; float a = ripple(p), dx = ripple(p+vec2(e,0.0))-a, dz = ripple(p+vec2(0.0,e))-a;
          normal = normalize(normal + (viewMatrix * vec4(-dx*0.32, 0.0, -dz*0.32, 0.0)).xyz); }`)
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
