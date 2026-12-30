// Handmade model-making materials: painted cotton wool, folded painted paper rocks with felt moss,
// moulded plastic toy ferns, real-looking silty grit, and the little figures and fences of a diorama.
import * as THREE from '/vendor/three.module.js';

let seed = 9173; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), c = h * h * (3 - 2 * h), L = THREE.MathUtils.lerp;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), a), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), a), b), L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), a), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), a), b), c);
}
const GLSL_NOISE = `
float ch(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
float cn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x), mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x), f.y), mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x), mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x), f.y), f.z); }`;
// world position and world normal for the handmade shaders (instancing included)
function worldVaryings(sh) {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKw; varying vec3 vKn; varying vec3 vKo;').replace('#include <project_vertex>', `#include <project_vertex>
    vec4 kw = vec4(transformed, 1.0); vec3 kn = objectNormal; vKo = transformed;
    #ifdef USE_INSTANCING
      kw = instanceMatrix * kw; kn = mat3(instanceMatrix) * kn;
    #endif
    vKw = (modelMatrix * kw).xyz; vKn = normalize(mat3(modelMatrix) * kn);`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKw; varying vec3 vKn; varying vec3 vKo;' + GLSL_NOISE);
}
// a bumpy surface normal from any height field, without a texture
const BUMP = h => `#include <normal_fragment_maps>
  { float h = ${h}; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
    vec3 gr = sign(det) * (dFdx(h)*r1 + dFdy(h)*r2); normal = normalize(abs(det)*normal - gr); }`;

export class Mesh {                    // a tiny indexed-geometry builder
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.i = []; }
  vert(p, n, u, v, c) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.uv.push(u, v); if (typeof c === 'number') this.c.push(c, c, c); else this.c.push(c.r, c.g, c.b); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  add(geo, matrix, colour) {           // bake another geometry in, painted one colour
    const g = geo.index ? geo : geo, P = g.attributes.position, N = g.attributes.normal, base = this.p.length / 3, nm = new THREE.Matrix3().getNormalMatrix(matrix), p = V(), n = V();
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(matrix); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.vert(p, n, 0, 0, colour); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(base + i);
    return this;
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}

// ---------- cotton wool ----------
// loose fibres round the edge of a tuft: a card of fine curly strands
let wisp_;
function wispTexture() {
  if (wisp_) return wisp_;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.lineCap = 'round';
  for (let i = 0; i < 230; i++) {
    const a = rnd() * 6.283, d = Math.pow(rnd(), 1.4) * 92; let x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, h = a + (rnd() - .5) * 2.2;
    g.strokeStyle = `rgba(255,255,255,${.35 + rnd() * .55})`; g.lineWidth = .7 + rnd() * 1.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { h += (rnd() - .5) * 2.4; const nx = x + Math.cos(h) * 11, ny = y + Math.sin(h) * 11; g.quadraticCurveTo(x + (rnd() - .5) * 14, y + (rnd() - .5) * 14, nx, ny); x = nx; y = ny; }
    g.stroke();
  }
  wisp_ = new THREE.CanvasTexture(c); wisp_.anisotropy = 4; return wisp_;
}
// one pulled tuft, radius about 1: lumpy and uneven, never a ball. `tone(y)` gives the painted colour
function blob(body, fuzz, centre, sx, sy, sz, paint, wisps = 34, fine = 20) {
  const geo = new THREE.SphereGeometry(1, fine, Math.round(fine * .7)), P = geo.attributes.position, off = rnd() * 90, v = V(), pts = [];
  const spin = new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - .5) * .9, rnd() * 6.283, (rnd() - .5) * .9));
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).normalize();
    const r = .62 + noise3(v.x * 1.7 + off, v.y * 1.7, v.z * 1.7) * .62 + noise3(v.x * 4.3, v.y * 4.3 + off, v.z * 4.3) * .3 + noise3(v.x * 11, v.y * 11, v.z * 11 + off) * .1;
    v.multiplyScalar(r); v.applyQuaternion(spin); pts.push(v.clone()); P.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
  geo.computeVertexNormals();
  const N = geo.attributes.normal, base = body.p.length / 3, p = V(), n = V();
  for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); if (n.lengthSq() < .5) n.copy(p).normalize();
    n.lerp(v.copy(p).normalize(), .45).normalize(); body.vert(p.clone().add(centre), n, 0, 0, paint(pts[i].y, pts[i])); }
  for (let i = 0; i < geo.index.count; i++) body.i.push(base + geo.index.getX(i));
  for (let w = 0; w < wisps; w++) {                        // stray fibres, standing just proud of the surface
    const i = rnd() * P.count | 0; p.fromBufferAttribute(P, i); n.copy(p).normalize(); p.addScaledVector(n, .04).add(centre);
    const a = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), b = a.clone().cross(n).normalize(), t = n.clone().cross(b).lerp(a, .5).normalize(), h = (.2 + rnd() * .2) * (sx + sz) / 2;
    const col = paint(pts[i].y + .15, pts[i]), ids = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => fuzz.vert(p.clone().addScaledVector(b, x * h).addScaledVector(t, y * h), n, (x + 1) / 2, (y + 1) / 2, col));
    fuzz.tri(ids[0], ids[1], ids[2]); fuzz.tri(ids[0], ids[2], ids[3]);
  }
}
const SNOW = { value: 0 };
export function cottonMaterial(fibre = true) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .55, ...(fibre ? { map: wispTexture(), alphaTest: .3, side: THREE.DoubleSide } : {}) });
  m.onBeforeCompile = sh => {
    worldVaryings(sh); sh.uniforms.pwSnow = SNOW; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float pwSnow;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float a = cn(vKw*vec3(23.0,9.0,23.0) + cn(vKw*5.0)*4.0), b = cn(vKw*vec3(9.0,31.0,14.0)), c = cn(vKw*62.0);
          diffuseColor.rgb *= 0.74 + 0.3*a + 0.14*b + 0.16*c;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62,0.66,0.42), smoothstep(0.78, 0.95, cn(vKw*3.3+11.0))*0.22);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86,0.89,0.95), pwSnow * smoothstep(0.05, 0.6, vKn.y + (cn(vKw*7.0)-0.5)*0.8)); }`)        // where the brush missed
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.07;')   // light gets into wool
      .replace('#include <normal_fragment_maps>', BUMP('(cn(vKw*vec3(17.0,11.0,17.0))*0.7 + cn(vKw*44.0)*0.45)*0.075'));
    if (fibre) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  m.customProgramCacheKey = () => 'pw-cotton' + fibre;
  return m;
}
const greenPaint = (base) => { const c = new THREE.Color(base), dark = c.clone().multiplyScalar(.45), light = c.clone().lerp(new THREE.Color(0xaabd4a), .34);
  return (y, p) => { const t = clamp(y * .75 + .5 + (noise3(p.x * 3, p.y * 3, p.z * 3) - .5) * .7, 0, 1); return t < .55 ? dark.clone().lerp(c, t / .55) : c.clone().lerp(light, (t - .55) / .45); }; };

// a twisted-wire trunk wrapped in brown tape
function limb(B, pts, r0, r1, sides = 6, col = 1) {
  const curve = new THREE.CatmullRomCurve3(pts), steps = Math.max(4, pts.length * 3), frames = curve.computeFrenetFrames(steps, false), rows = [];
  for (let s = 0; s <= steps; s++) {
    const t = s / steps, p = curve.getPointAt(t), r = THREE.MathUtils.lerp(r0, r1, t), row = [];
    for (let k = 0; k <= sides; k++) { const a = k / sides * 6.283, n = frames.normals[s].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[s], Math.sin(a)); const twist = 1 + Math.sin(a * 2 + t * 26) * .24; row.push(B.vert(p.clone().addScaledVector(n, r * twist), n, k / sides, t * curve.getLength() * .7, col)); }
    rows.push(row);
  }
  for (let s = 0; s < steps; s++) for (let k = 0; k < sides; k++) { B.tri(rows[s][k], rows[s][k + 1], rows[s + 1][k + 1]); B.tri(rows[s][k], rows[s + 1][k + 1], rows[s + 1][k]); }
}
function cottonTree(kind, base, phone) {
  const wood = new Mesh(), body = new Mesh(), fuzz = new Mesh(), paint = greenPaint(base);
  const H = kind === 'tall' ? 4.2 : kind === 'spread' ? 3.2 : 3.5, lean = V((rnd() - .5) * .6, 0, (rnd() - .5) * .6), top = V(lean.x, H * .52, lean.z), pads = [];
  limb(wood, [V(0, -.15, 0), V(lean.x * .2 + (rnd() - .5) * .25, H * .22, lean.z * .2 + (rnd() - .5) * .25), top], .17, .1, 8);
  for (let r = 0; r < 3; r++) { const a = r / 3 * 6.283 + rnd(); limb(wood, [V(0, .25, 0), V(Math.cos(a) * .24, .05, Math.sin(a) * .24), V(Math.cos(a) * .42, -.1, Math.sin(a) * .42)], .08, .015, 5); }
  const boughs = kind === 'tall' ? 4 : 5;
  for (let i = 0; i < boughs; i++) {
    const a = i / boughs * 6.283 + rnd() * .9, out = (kind === 'spread' ? 1.45 : kind === 'tall' ? .7 : 1.1) * (.7 + rnd() * .5), up = kind === 'tall' ? .5 + i * .42 : .45 + rnd() * .9;
    const from = top.clone().multiplyScalar(.75 + rnd() * .25), end = from.clone().add(V(Math.cos(a) * out, up, Math.sin(a) * out)), elbow = from.clone().lerp(end, .5).add(V((rnd() - .5) * .3, -.14, (rnd() - .5) * .3));
    limb(wood, [from, elbow, end], .07, .022, 5); pads.push([end, .5 + rnd() * .26]);
  }
  const tip = top.clone().add(V((rnd() - .5) * .5, H * .42, (rnd() - .5) * .5)); limb(wood, [top, top.clone().lerp(tip, .5).add(V(.12, 0, -.1)), tip], .065, .02, 5);
  pads.push([tip, .68 + rnd() * .2], [top.clone().lerp(tip, .5).add(V((rnd() - .5) * .7, 0, (rnd() - .5) * .7)), .6]);
  for (const [p, r] of pads) blob(body, fuzz, p, r * 1.12, r * (.74 + rnd() * .2), r * 1.05, paint, phone ? 28 : 58, phone ? 14 : 20);
  return { wood: wood.geometry(), leaves: join(body, fuzz) };
}
// solid tuft and loose fibres in one geometry: group 0 is the body, group 1 the fibres
function join(body, fuzz) {
  const n = body.p.length / 3, g = new THREE.BufferGeometry(), f = (a, b, k) => new THREE.Float32BufferAttribute(a.concat(b), k);
  const uv = body.uv.map(() => .5);                       // the body samples the thick middle of the fibre card
  g.setAttribute('position', f(body.p, fuzz.p, 3)); g.setAttribute('normal', f(body.n, fuzz.n, 3)); g.setAttribute('uv', f(uv, fuzz.uv, 2)); g.setAttribute('color', f(body.c, fuzz.c, 3));
  g.setIndex(body.i.concat(fuzz.i.map(i => i + n))); g.addGroup(0, body.i.length, 0); g.addGroup(body.i.length, fuzz.i.length, 1); return g;
}
function cottonShrub(base, phone) {
  const body = new Mesh(), fuzz = new Mesh(), paint = greenPaint(base);
  for (let i = 0; i < 4; i++) { const a = rnd() * 6.283, d = i ? .28 + rnd() * .3 : 0, r = .26 + rnd() * .18; blob(body, fuzz, V(Math.cos(a) * d, r * .62, Math.sin(a) * d), r * 1.15, r * .85, r, paint, phone ? 12 : 22, 14); }
  return join(body, fuzz);
}
// a pull of white wool for smoke, dust and spray
export function puffGeometry() {
  const body = new Mesh(), fuzz = new Mesh(), up = V(0, 1, 0);
  const card = (p, h, shade) => { const a = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), b = a.clone().cross(V(rnd() - .5, rnd() - .5, rnd() - .5)).normalize(), t = a.clone().cross(b).normalize();
    const ids = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => fuzz.vert(p.clone().addScaledVector(b, x * h).addScaledVector(t, y * h * .7), up, (x + 1) / 2, (y + 1) / 2, shade));
    fuzz.tri(ids[0], ids[1], ids[2]); fuzz.tri(ids[0], ids[2], ids[3]); };
  for (let i = 0; i < 44; i++) { const a = rnd() * 6.283, d = Math.pow(rnd(), .8); card(V(Math.cos(a) * d * .85, (rnd() - .45) * .6 * (1 - d * .5), Math.sin(a) * d * .7), .32 + rnd() * .3, .9 + rnd() * .1); }
  for (const [at, r] of [[V(), .5], [V(.42, .08, .1), .32], [V(-.38, -.04, -.18), .34], [V(.05, .16, -.34), .27]]) {
    const geo = new THREE.SphereGeometry(r, 14, 10), P = geo.attributes.position, base = body.p.length / 3, off = rnd() * 40;
    for (let i = 0; i < P.count; i++) { const v = V().fromBufferAttribute(P, i), n = v.clone().normalize(), k = .7 + noise3(n.x * 2.4 + off, n.y * 2.4, n.z * 2.4) * .7; v.multiplyScalar(k); body.vert(v.add(at), n, .5, .5, .9 + .1 * Math.max(0, n.y)); }
    for (let i = 0; i < geo.index.count; i++) body.i.push(base + geo.index.getX(i));
  }
  return join(body, fuzz);
}
export function smokeMaterials() {
  const o = { vertexColors: true, transparent: true, depthWrite: false, roughness: 1, envMapIntensity: .5, emissive: 0xffffff, emissiveIntensity: .14 };
  const heart = new THREE.MeshStandardMaterial({ ...o, opacity: .78 });
  const fibres = new THREE.MeshStandardMaterial({ ...o, map: wispTexture(), opacity: .95, side: THREE.DoubleSide });
  return [heart, fibres];
}

// ---------- folded paper rocks with felt moss ----------
function paperRock(flatten = 1) {
  const src = new THREE.IcosahedronGeometry(1, 1), P = src.attributes.position, seen = new Map(), pos = [], bary = [], col = [], tone = [];
  const at = i => { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(3)).join(); if (!seen.has(k)) { const v = V(P.getX(i), P.getY(i), P.getZ(i)).normalize(); v.multiplyScalar(.68 + rnd() * .62); v.x += (rnd() - .5) * .22; v.z += (rnd() - .5) * .22; v.y = Math.max(-.55, v.y * flatten); seen.set(k, v); } return seen.get(k); };
  const cols = [];
  for (let i = 0; i < P.count; i += 3) {
    const t = .72 + rnd() * .5, warm = rnd();
    [0, 1, 2].forEach(j => { const v = at(i + j); pos.push(v.x, v.y, v.z); bary.push(j === 0 ? 1 : 0, j === 1 ? 1 : 0, j === 2 ? 1 : 0); cols.push(t * (1 + warm * .07), t, t * (1 - warm * .08)); });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setAttribute('bary', new THREE.Float32BufferAttribute(bary, 3)); g.computeVertexNormals(); return g;
}
function paperMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, envMapIntensity: .3, flatShading: true });
  m.onBeforeCompile = sh => {
    worldVaryings(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bary; varying vec3 vBary;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBary = bary;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBary;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float brush = cn(vec3(vKo.x*4.0, vKo.y*19.0, vKo.z*4.0) + cn(vKo*6.0)*2.0), mottle = cn(vKo*3.2 + 7.0), paper = cn(vKo*55.0);
          diffuseColor.rgb *= 0.72 + 0.36*mottle + 0.2*brush + 0.12*paper;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.25,0.98,0.7), smoothstep(0.56,0.8,cn(vKo*2.1+19.0)));     // a brown wash
          float edge = min(min(vBary.x, vBary.y), vBary.z);
          float dry = (1.0 - smoothstep(0.015, 0.11, edge)) * smoothstep(0.3, 0.75, cn(vKo*13.0));                                  // dry-brushed creases
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72,0.69,0.6), dry*0.75); }`)
      .replace('#include <normal_fragment_maps>', BUMP('(cn(vKw*11.0)*0.5 + cn(vKw*48.0)*0.25)*0.03'));
  };
  m.customProgramCacheKey = () => 'pw-paper';
  return m;
}
// a scrap of green felt glued over the top: cut with scissors, so it has a crisp ragged edge and a little thickness
function feltCap(rock) {
  const P = rock.attributes.position, pos = [], nor = [], a = V(), b = V(), c = V(), n = V(), mid = V(), off = rnd() * 20;
  const cut = (p, q, r, fn, depth) => {
    if (depth) { const pq = p.clone().lerp(q, .5), qr = q.clone().lerp(r, .5), rp = r.clone().lerp(p, .5); cut(p, pq, rp, fn, depth - 1); cut(pq, q, qr, fn, depth - 1); cut(rp, qr, r, fn, depth - 1); cut(pq, qr, rp, fn, depth - 1); return; }
    mid.copy(p).add(q).add(r).divideScalar(3);
    if (mid.y + (noise3(mid.x * 3.6 + off, mid.y * 3.6, mid.z * 3.6) - .5) * .85 < .5) return;
    for (const v of [p, q, r]) { const lift = .045 + noise3(v.x * 9, v.y * 9, v.z * 9) * .035; pos.push(v.x + fn.x * lift, v.y + fn.y * lift, v.z + fn.z * lift); nor.push(fn.x, fn.y, fn.z); }
  };
  for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); n.copy(b).sub(a).cross(mid.copy(c).sub(a)).normalize(); if (n.y > .2) cut(a.clone(), b.clone(), c.clone(), n.clone(), 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
function feltMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0x5c7a1e, roughness: 1, envMapIntensity: .4, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    worldVaryings(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { float a = cn(vKw*37.0), b = cn(vKw*88.0), c = cn(vKw*4.0); diffuseColor.rgb *= 0.55 + 0.5*a + 0.35*b + 0.3*c; }`)
      .replace('#include <normal_fragment_maps>', BUMP('(cn(vKw*30.0) + cn(vKw*75.0))*0.02'));
  };
  m.customProgramCacheKey = () => 'pw-felt';
  return m;
}

// ---------- moulded plastic ferns, out of a dinosaur set ----------
function toyFern() {
  const B = new Mesh(), fronds = 7 + (rnd() * 3 | 0), white = 1;
  for (let f = 0; f < fronds; f++) {
    const a = f / fronds * 6.283 + rnd() * .4, len = .8 + rnd() * .45, lift = .6 + rnd() * .55, dir = V(Math.cos(a), 0, Math.sin(a)), side = V(-dir.z, 0, dir.x);
    const at = t => dir.clone().multiplyScalar(len * t).setY(lift * t * 1.7 - t * t * (lift * 1.15) + .04);
    limb(B, [at(0), at(.35), at(.7), at(1)], .032, .008, 4, .78);
    for (let s = 1; s <= 9; s++) {                          // separate, blunt, flat leaflets either side of the stem
      const t = s / 10, p = at(t), q = at(Math.min(1, t + .09)), along = q.clone().sub(p).normalize(), L = .25 * Math.sin(Math.PI * (t * .82 + .12)) + .03, W = .048 * (1 - t * .4);
      for (const k of [-1, 1]) {
        const out = side.clone().multiplyScalar(k).addScaledVector(along, .55).add(V(0, -.14, 0)).normalize(), across = along.clone();
        const n = across.clone().cross(out).normalize(); if (n.y < 0) n.negate();
        const pts = [[0, -.55], [.35, -1], [.75, -.75], [1, 0], [.75, .75], [.35, 1], [0, .55]].map(([u, v]) => B.vert(p.clone().addScaledVector(out, u * L).addScaledVector(across, v * W), n, 0, 0, white - (u < .2 ? .18 : 0)));
        const spine = B.vert(p.clone().addScaledVector(out, L * .45).addScaledVector(n, .016), n, 0, 0, 1.18);      // the raised rib left by the mould
        for (let i = 0; i < pts.length - 1; i++) B.tri(pts[i], pts[i + 1], spine);
        B.tri(pts[pts.length - 1], pts[0], spine);
      }
    }
  }
  B.add(new THREE.CylinderGeometry(.17, .2, .06, 14), new THREE.Matrix4().makeTranslation(0, .02, 0), new THREE.Color(.62, .62, .62));
  return B.geometry();
}

// ---------- grit: little broken stones, the sort picked up off a drive ----------
export function gritGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 0), P = g.attributes.position, seen = new Map();
  for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(2)).join(); if (!seen.has(k)) seen.set(k, .55 + rnd() * .8); const r = seen.get(k); P.setXYZ(i, P.getX(i) * r, P.getY(i) * r * .75, P.getZ(i) * r); }
  g.computeVertexNormals(); return g;
}
export const GRIT = [0x7d6a55, 0x8f7a60, 0x5c4c3d, 0xa08b6e, 0x6a5b4c, 0x86684a, 0x4a3d31, 0x968064];
// the same grit painted flat, for the body of a road: colour and height from thousands of angular stones over silt
export function gravelMaps(base, { size = 1024, w = 512, stones = 5200, big = 7, contrast = 1 } = {}) {
  const col = document.createElement('canvas'), hgt = document.createElement('canvas'); col.width = hgt.width = w; col.height = hgt.height = size;
  const g = col.getContext('2d'), h = hgt.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, w, size); h.fillStyle = '#404040'; h.fillRect(0, 0, w, size);
  for (let i = 0; i < 26000; i++) { const x = rnd() * w, y = rnd() * size, v = rnd(); g.fillStyle = v > .5 ? `rgba(255,236,205,${(v - .5) * .5})` : `rgba(40,24,12,${(.5 - v) * .6})`; g.fillRect(x, y, 1.6, 1.6); const k = 40 + rnd() * 60 | 0; h.fillStyle = `rgb(${k},${k},${k})`; h.fillRect(x, y, 2, 2); }
  const tones = ['#8f7b62', '#7a6752', '#a48f72', '#5f5042', '#96795a', '#7d7064', '#ab9a80', '#4d4136'];
  const stone = (ctx, x, y, pts, fill) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a, y + b)); ctx.closePath(); ctx.fill(); };
  for (let i = 0; i < stones; i++) {
    const x = rnd() * w, y = rnd() * size, r = 1.6 + Math.pow(rnd(), 3.2) * big, n = 5 + (rnd() * 3 | 0), a0 = rnd() * 6.3;
    const pts = Array.from({ length: n }, (_, k) => { const a = a0 + k / n * 6.283, rr = r * (.65 + rnd() * .65); return [Math.cos(a) * rr, Math.sin(a) * rr]; });
    for (const oy of [0, -size, size]) {
      g.globalAlpha = .45 * contrast; stone(g, x + r * .45, y + oy + r * .55, pts, '#1e130a'); g.globalAlpha = (.4 + .42 * rnd()) * (.45 + .55 * contrast); stone(g, x, y + oy, pts, tones[rnd() * tones.length | 0]);
      g.globalAlpha = .35 * contrast; stone(g, x - r * .15, y + oy - r * .2, pts.map(([a, b]) => [a * .55, b * .55]), '#fff1d8'); g.globalAlpha = 1;
      const k = 120 + r * 11 | 0; stone(h, x, y + oy, pts, `rgb(${k},${k},${k})`); stone(h, x - r * .1, y + oy - r * .1, pts.map(([a, b]) => [a * .5, b * .5]), `rgb(${k + 45},${k + 45},${k + 45})`);
    }
  }
  const src = h.getImageData(0, 0, w, size).data, out = g.createImageData(w, size), at = (x, y) => src[(((y + size) % size) * w + (x + w) % w) * 4];
  for (let y = 0; y < size; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, dx = (at(x - 1, y) - at(x + 1, y)) / 90, dy = (at(x, y + 1) - at(x, y - 1)) / 90, l = Math.hypot(dx, dy, 1); out.data[o] = (dx / l * .5 + .5) * 255; out.data[o + 1] = (dy / l * .5 + .5) * 255; out.data[o + 2] = (1 / l * .5 + .5) * 255; out.data[o + 3] = 255; }
  const nor = document.createElement('canvas'); nor.width = w; nor.height = size; nor.getContext('2d').putImageData(out, 0, 0);
  const tex = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { colour: col, map: tex(col, true), normalMap: tex(nor, false) };
}

// ---------- everything scenic, made once ----------
export function craftKit(phone, { snow = 0 } = {}) {
  SNOW.value = snow;
  const greens = [0x52702a, 0x3a5a2a, 0x687a2c, 0x304c2a];
  const bark = new THREE.MeshStandardMaterial({ color: 0x6b4a2c, vertexColors: true, roughness: .8, envMapIntensity: .5 });
  bark.onBeforeCompile = sh => { worldVaryings(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.6 + 0.8*cn(vec3(vKw.x*21.0, vKw.y*5.0, vKw.z*21.0));'); };
  bark.customProgramCacheKey = () => 'pw-wire';
  const wool = [cottonMaterial(false), cottonMaterial(true)];
  const kinds = [['round', 0], ['round', 1], ['spread', 2], ['spread', 0], ['tall', 3], ['tall', 1]];
  const trees = kinds.map(([k, g]) => ({ ...cottonTree(k, greens[g], phone), mat: wool }));
  const low = [cottonMaterial(false), cottonMaterial(true)];
  const shrubs = [0, 1, 2].map(g => ({ geo: cottonShrub(greens[g], phone), mat: low }));
  const rocks = [paperRock(), paperRock(.8), paperRock()], pebbles = [paperRock(.75), paperRock(.75)];
  const fernMat = new THREE.MeshPhysicalMaterial({ color: 0x2f7a12, vertexColors: true, roughness: .42, clearcoat: .3, clearcoatRoughness: .3, side: THREE.DoubleSide, envMapIntensity: .35 });
  return { bark, trees, shrubs, ferns: [toyFern(), toyFern(), toyFern()], fernMat, rocks, pebbles, caps: rocks.map(feltCap), pebbleCaps: pebbles.map(feltCap), rockMat: paperMaterial(), feltMat: feltMaterial(), cards: [wool[0]] };
}

// ---------- the little people and things that make it a diorama ----------
const paint = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .42, envMapIntensity: .8, ...o });
const put = (g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const stick = (g, mat, a, b, r0, r1 = r0) => { const d = V(...b).sub(V(...a)), L = d.length(); const m = put(g, new THREE.CylinderGeometry(r1, r0, L, 8), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); put(g, new THREE.SphereGeometry(r1, 8, 6), mat, ...b); return m; };
// a hand-painted 1:43 spectator, about 1.3 units tall: coat, trousers, boots, hair, and something to do
export function figure(i) {
  const g = new THREE.Group(), coats = [0xc4271c, 0x1f4fa8, 0xe0a017, 0x2e7d46, 0x6b3f8f, 0xe7e1d2, 0x23252b], legs = [0x2b3550, 0x4a4038, 0x1d1e22, 0x6d6651], hair = [0x2a1a10, 0x6b4520, 0xc79a4a, 0x141416];
  const coat = paint(coats[i % coats.length]), leg = paint(legs[i % legs.length]), skin = paint([0xd9a074, 0xb97c55, 0x8a5638][i % 3], { roughness: .55 }), boot = paint(0x1a1512), mane = paint(hair[i % hair.length], { roughness: .65 });
  const pose = i % 4, w = .02 * (i % 3);
  for (const s of [-1, 1]) { stick(g, leg, [s * .09, .08, s * w * 3], [s * .075, .55, 0], .055, .072); put(g, new THREE.BoxGeometry(.11, .08, .19), boot, s * .09, .05, s * w * 3 + .03); }
  put(g, new THREE.CapsuleGeometry(.15, .3, 4, 12), coat, 0, .76, 0).scale.set(1.08, 1, .74);
  stick(g, skin, [0, .95, 0], [0, 1.04, 0], .04);
  put(g, new THREE.SphereGeometry(.1, 16, 12), skin, 0, 1.12, .005).scale.set(.95, 1.1, .95);
  if (i % 5 === 2) { put(g, new THREE.CylinderGeometry(.13, .13, .025, 16), coat, 0, 1.18, 0); put(g, new THREE.SphereGeometry(.09, 14, 8, 0, 6.3, 0, 1.57), coat, 0, 1.18, 0); }
  else put(g, new THREE.SphereGeometry(.108, 16, 10, 0, 6.3, 0, 1.75), mane, 0, 1.14, -.012, -.2);
  const arm = (s, el, hand) => { stick(g, coat, [s * .19, .9, 0], el, .056, .047); stick(g, coat, el, hand, .044, .034); put(g, new THREE.SphereGeometry(.035, 8, 6), skin, ...hand); };
  if (pose === 0) { arm(-1, [-.25, .7, .03], [-.24, .5, .06]); arm(1, [.3, 1.05, .04], [.3, 1.34, .06]); }                                          // waving
  else if (pose === 1) { for (const s of [-1, 1]) arm(s, [s * .24, .74, .14], [s * .07, 1.02, .22]); put(g, new THREE.BoxGeometry(.17, .11, .1), paint(0x17181c), 0, 1.06, .2); put(g, new THREE.CylinderGeometry(.04, .045, .12, 12), paint(0x0d0d10, { roughness: .25 }), 0, 1.06, .3, Math.PI / 2); }   // taking a photo
  else if (pose === 2) { for (const s of [-1, 1]) arm(s, [s * .33, 1.02, .02], [s * .42, 1.28, .05]); }                                             // cheering
  else for (const s of [-1, 1]) arm(s, [s * .25, .7, 0], [s * .2, .52, .08]);
  put(g, new THREE.CylinderGeometry(.24, .26, .035, 20), paint(0x5d6b2a, { roughness: .9 }), 0, .012, 0);                                         // the base it was glued on by
  return g;
}
// a rally fence: split stakes with orange mesh, or two strands of wire
export function fence(length, orange) {
  const g = new THREE.Group(), wood = paint(0x8a6238, { roughness: .9 }), n = Math.max(2, Math.round(length / 1.0));
  let net;
  if (orange) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#ff6a0c'; x.lineWidth = 9; x.strokeRect(0, 0, 64, 64); x.beginPath(); x.moveTo(32, 0); x.lineTo(32, 64); x.stroke();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(length * 5, 3); t.colorSpace = THREE.SRGBColorSpace; net = new THREE.MeshStandardMaterial({ map: t, alphaTest: .4, side: THREE.DoubleSide, roughness: .5 }); }
  return { group: g, posts: n + 1, build(yAt) {             // yAt(distance along) gives the ground height
    const ys = Array.from({ length: n + 1 }, (_, i) => yAt(i / n * length));
    ys.forEach((y, i) => stick(g, wood, [(rnd() - .5) * .04, y - .1, i / n * length], [(rnd() - .5) * .08, y + .72 + rnd() * .08, i / n * length + (rnd() - .5) * .08], .045, .034));
    for (let i = 0; i < n; i++) { const a = i / n * length, b = (i + 1) / n * length;
      if (orange) { const P = [0, ys[i] + .18, a, 0, ys[i + 1] + .18, b, 0, ys[i + 1] + .66, b, 0, ys[i] + .66, a], geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([a / length, 0, b / length, 0, b / length, 1, a / length, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals(); put(g, geo, net, 0, 0, 0).castShadow = false; }
      else for (const h of [.3, .56]) stick(g, paint(0x5b5a56, { metalness: .7 }), [0, ys[i] + h, a], [0, ys[i + 1] + h, b], .009); }
    return g;
  } };
}
export function hayBale() {
  const g = new THREE.Group(), straw = paint(0xd4ab45, { roughness: 1 }), twine = paint(0x6b4a1c);
  straw.onBeforeCompile = sh => { worldVaryings(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.55 + 0.9*cn(vKw*vec3(9.0,60.0,13.0));').replace('#include <normal_fragment_maps>', BUMP('cn(vKw*vec3(14.0,55.0,20.0))*0.05')); };
  straw.customProgramCacheKey = () => 'pw-straw';
  put(g, new THREE.BoxGeometry(.78, .4, .44, 3, 2, 2), straw, 0, .2, 0);
  for (const x of [-.2, .2]) put(g, new THREE.BoxGeometry(.035, .42, .46), twine, x, .2, 0);
  return g;
}
export function logPile() {
  const g = new THREE.Group(), bark = paint(0x5d4028, { roughness: .95 }), end = paint(0xc99d63, { roughness: .9 });
  [[-.34, .17], [0, .17], [.34, .17], [-.17, .46], [.17, .46], [0, .75]].forEach(([x, y]) => { const L = 1.25 + rnd() * .2; put(g, new THREE.CylinderGeometry(.165, .17, L, 14), bark, x, y, (rnd() - .5) * .12, Math.PI / 2); for (const s of [-1, 1]) put(g, new THREE.CircleGeometry(.14, 14), end, x, y, s * L / 2 * 1.005 + 0, 0, s < 0 ? Math.PI : 0); });
  return g;
}
export function marker(i) {
  const g = new THREE.Group(), white = paint(0xf1eee4), red = paint(0xcc2318);
  if (i % 2) { put(g, new THREE.ConeGeometry(.13, .42, 16), paint(0xff6a0c), 0, .23, 0); put(g, new THREE.CylinderGeometry(.062, .082, .09, 16), white, 0, .25, 0); put(g, new THREE.BoxGeometry(.3, .035, .3), paint(0x1b1b1d), 0, .02, 0); }
  else { put(g, new THREE.CylinderGeometry(.035, .045, .85, 8), white, 0, .42, 0); put(g, new THREE.BoxGeometry(.56, .3, .045), red, 0, .9, 0);
    for (const x of [-.13, .08]) { put(g, new THREE.BoxGeometry(.17, .05, .05), white, x, .945, .003, 0, 0, -.6); put(g, new THREE.BoxGeometry(.17, .05, .05), white, x, .855, .003, 0, 0, .6); } }
  return g;
}

// ---------- the buildings: painted card and balsa, the sort that comes with a model railway ----------
const sheets = new Map();
function sheet(kind, colour) {           // brick courses, roof tiles: drawn once per colour
  const key = kind + colour; if (sheets.has(key)) return sheets.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), base = new THREE.Color(colour);
  g.fillStyle = '#' + base.getHexString(); g.fillRect(0, 0, 256, 256);
  const rows = kind === 'tile' ? 10 : 16, step = 256 / rows;
  for (let y = 0; y < rows; y++) for (let x = -1; x < 9; x++) {
    const bw = 32, bx = x * bw + (y % 2) * bw / 2; g.fillStyle = base.clone().multiplyScalar(.82 + rnd() * .36).getStyle(); g.fillRect(bx + 1, y * step + 1, bw - 2, step - 2);
    g.fillStyle = 'rgba(30,18,10,.34)'; g.fillRect(bx, y * step + step - (kind === 'tile' ? 4 : 2), bw, kind === 'tile' ? 4 : 2);
  }
  for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > .5 ? 'rgba(255,245,225,.16)' : 'rgba(45,28,16,.16)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  sheets.set(key, t); return t;
}
export function modelHouse(wall, roof, w, h, d, shop) {
  const g = new THREE.Group(), brick = sheet('brick', wall).clone(); brick.repeat.set(1.4, h * .7); brick.needsUpdate = true;
  const walls = new THREE.MeshStandardMaterial({ map: brick, roughness: .82, envMapIntensity: .5 });
  const tiles = new THREE.MeshStandardMaterial({ map: sheet('tile', roof), roughness: .6, envMapIntensity: .6, side: THREE.DoubleSide });
  const cream = paint(0xece3cc, { roughness: .6 }), pane = paint(0x26323c, { roughness: .08, metalness: .5, envMapIntensity: 1.3 }), wood = paint(0x5a3a24, { roughness: .7 }), cork = paint(0x8b7658, { roughness: .95 });
  put(g, new THREE.BoxGeometry(w + .7, .09, d + .7), cork, 0, .045, 0);
  put(g, new THREE.BoxGeometry(w, h, d), walls, 0, h / 2 + .07, 0);
  // gable roof: two tiled slopes with an overhang, the gable ends filled in, a ridge and a chimney
  const rise = .5 + w * .13, run = Math.hypot(w / 2 + .18, rise), tilt = Math.atan2(rise, w / 2 + .18), top = h + .07;
  for (const s of [-1, 1]) put(g, new THREE.BoxGeometry(run, .07, d + .34), tiles, s * (w / 2 + .18) / 2, top + rise / 2, 0, 0, 0, -s * tilt);
  const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rise * .93); tri.closePath();
  for (const s of [-1, 1]) put(g, new THREE.ExtrudeGeometry(tri, { depth: .06, bevelEnabled: false }), cream, 0, top, s * (d / 2 - .03) - .03);
  put(g, new THREE.CylinderGeometry(.055, .055, d + .36, 8), wood, 0, top + rise + .02, 0, Math.PI / 2);
  put(g, new THREE.BoxGeometry(.28, .62, .28), walls, w * .22, top + rise * .72, -d * .22); put(g, new THREE.BoxGeometry(.36, .08, .36), cream, w * .22, top + rise * .72 + .33, -d * .22);
  // windows with frames, glazing bars and sills on all four sides
  const win = (x, y, z, ry) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry; g.add(q);
    put(q, new THREE.BoxGeometry(.5, .56, .05), cream, 0, 0, .01); put(q, new THREE.BoxGeometry(.4, .46, .05), pane, 0, 0, .025);
    put(q, new THREE.BoxGeometry(.035, .46, .03), cream, 0, 0, .055); put(q, new THREE.BoxGeometry(.4, .035, .03), cream, 0, .02, .055); put(q, new THREE.BoxGeometry(.58, .06, .14), cream, 0, -.31, .05); };
  const floors = Math.max(1, Math.floor(h / 1.15));
  for (let f = 0; f < floors; f++) { const y = .72 + f * 1.12; if (y + .35 > top) break;
    for (const s of [-1, 1]) { for (const z of [-d / 4, d / 4]) win(s * w / 2, y, z, s * Math.PI / 2); if (f > 0 || !shop) win(s * w * .28, y, d / 2 * (s > 0 ? 1 : 1), 0); win(s * w * .28, y, -d / 2, Math.PI); } }
  put(g, new THREE.BoxGeometry(.46, .86, .08), cream, 0, .5, d / 2 + .01); put(g, new THREE.BoxGeometry(.36, .78, .08), wood, 0, .46, d / 2 + .03); put(g, new THREE.SphereGeometry(.028, 8, 6), paint(0xd8b25a, { metalness: .9, roughness: .25 }), .11, .46, d / 2 + .09);
  if (shop) {                             // shopfront: big window, signboard and a striped scalloped awning
    for (const s of [-1, 1]) { put(g, new THREE.BoxGeometry(w * .32, .6, .05), cream, s * w * .3, .58, d / 2 + .01); put(g, new THREE.BoxGeometry(w * .28, .52, .05), pane, s * w * .3, .58, d / 2 + .03); }
    put(g, new THREE.BoxGeometry(w * .8, .24, .06), paint(shop), 0, 1.36, d / 2 + .04);
    const n = 9, sw = (w + .1) / n;
    for (let i = 0; i < n; i++) { const m = paint(i % 2 ? shop : 0xf3eedd, { roughness: .8, side: THREE.DoubleSide }), x = -(w + .1) / 2 + sw * (i + .5);
      put(g, new THREE.BoxGeometry(sw, .025, .6), m, x, 1.12, d / 2 + .29, .38); put(g, new THREE.CircleGeometry(sw / 2, 10, Math.PI, Math.PI), m, x, 1.01, d / 2 + .57); }
  }
  return g;
}
